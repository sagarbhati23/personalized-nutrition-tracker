import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { loadState, saveState, todayKey } from "@/lib/storage";
import { SEED_FOODS } from "@/data/foodSeed";
import { scaleNutrition, computeMacros } from "@/lib/nutrition";

const AppContext = createContext(null);

const reducer = (state, action) => {
  switch (action.type) {
    case "SET_STATE":
      return { ...state, ...action.payload };
    case "ADD_CUSTOM_FOOD":
      return { ...state, foodsCustom: [...state.foodsCustom, action.food] };
    case "DELETE_CUSTOM_FOOD":
      return { ...state, foodsCustom: state.foodsCustom.filter(f => f.id !== action.id) };
    case "TOGGLE_FAVORITE": {
      const has = state.favorites.includes(action.id);
      return { ...state, favorites: has ? state.favorites.filter(x => x !== action.id) : [...state.favorites, action.id] };
    }
    case "LOG_FOOD": {
      const key = action.date || todayKey();
      const list = state.log[key] || [];
      const recent = [action.entry.foodId, ...state.recent.filter(id => id !== action.entry.foodId)].slice(0, 30);
      return { ...state, log: { ...state.log, [key]: [...list, action.entry] }, recent };
    }
    case "DELETE_LOG_ENTRY": {
      const key = action.date;
      const list = (state.log[key] || []).filter(e => e.id !== action.id);
      return { ...state, log: { ...state.log, [key]: list } };
    }
    case "UPDATE_LOG_ENTRY": {
      const key = action.date;
      const list = (state.log[key] || []).map(e => e.id === action.entry.id ? action.entry : e);
      return { ...state, log: { ...state.log, [key]: list } };
    }
    case "SET_WATER":
      return { ...state, water: { ...state.water, [action.date]: action.value } };
    case "ADD_WEIGHT":
      return { ...state, weights: [...state.weights.filter(w => w.date !== action.entry.date), action.entry].sort((a, b) => a.date.localeCompare(b.date)) };
    case "DELETE_WEIGHT":
      return { ...state, weights: state.weights.filter(w => w.date !== action.date) };
    case "SAVE_MEAL": {
      const exists = state.meals.find(m => m.id === action.meal.id);
      return { ...state, meals: exists ? state.meals.map(m => m.id === action.meal.id ? action.meal : m) : [...state.meals, action.meal] };
    }
    case "DELETE_MEAL":
      return { ...state, meals: state.meals.filter(m => m.id !== action.id) };
    case "UPDATE_GOALS":
      return { ...state, goals: { ...state.goals, ...action.goals } };
    case "UPDATE_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.settings } };
    case "COPY_YESTERDAY": {
      const y = new Date(); y.setDate(y.getDate() - 1);
      const yKey = todayKey(y);
      const today = action.date || todayKey();
      const prev = state.log[yKey] || [];
      const cloned = prev.map(e => ({ ...e, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ts: Date.now() }));
      return { ...state, log: { ...state.log, [today]: [...(state.log[today] || []), ...cloned] } };
    }
    case "RESET_ALL":
      return loadState();
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, null, loadState);

  useEffect(() => { saveState(state); }, [state]);

  // Apply theme
  useEffect(() => {
    const t = state.settings.theme;
    document.documentElement.classList.toggle("dark", t === "dark");
  }, [state.settings.theme]);

  const allFoods = useMemo(() => [...SEED_FOODS, ...state.foodsCustom], [state.foodsCustom]);
  const foodById = useMemo(() => Object.fromEntries(allFoods.map(f => [f.id, f])), [allFoods]);
  const macroGoals = useMemo(() => computeMacros(state.goals), [state.goals]);

  const logFood = ({ foodId, meal, servingIndex, multiplier, date }) => {
    const food = foodById[foodId];
    if (!food) return;
    const nutrition = scaleNutrition(food, servingIndex, multiplier);
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodId,
      name: food.name,
      meal,
      servingIndex,
      multiplier: Number(multiplier),
      servingLabel: food.servings[servingIndex]?.label,
      nutrition,
      ts: Date.now(),
    };
    dispatch({ type: "LOG_FOOD", entry, date });
  };

  const logMeal = (meal, date) => {
    meal.items.forEach(item => {
      logFood({ foodId: item.foodId, meal: meal.category, servingIndex: item.servingIndex, multiplier: item.multiplier, date });
    });
  };

  const value = {
    state,
    dispatch,
    allFoods,
    foodById,
    macroGoals,
    logFood,
    logMeal,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
