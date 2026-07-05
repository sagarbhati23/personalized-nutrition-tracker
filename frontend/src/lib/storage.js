// LocalStorage wrapper for the Nutrition Tracker
const KEY = "kale.nutrition.v1";

const defaultState = () => ({
  foodsCustom: [],
  favorites: [], // food ids
  recent: [], // food ids most-recent first
  log: {}, // { "YYYY-MM-DD": [ { id, foodId, meal, servingIndex, multiplier, name, nutrition, ts } ] }
  water: {}, // { "YYYY-MM-DD": glasses }
  weights: [], // [{ date: "YYYY-MM-DD", weight, notes }]
  meals: [], // [{ id, name, category, items: [{foodId, servingIndex, multiplier}] }]
  goals: {
    currentWeight: 75,
    targetWeight: 72,
    height: 175,
    age: 28,
    sex: "male",
    goalType: "maintain", // lose | maintain | gain
    activityLevel: "moderate", // sedentary|light|moderate|active|very_active
    workoutDays: 4,
    proteinPerKg: 1.8,
    fatPercent: 25,
    carbPercent: 45,
    calorieOverride: null,
    micros: {
      fiber: 30, calcium: 1000, iron: 18, magnesium: 400,
      potassium: 3500, sodium: 2300, vitA: 900, vitC: 90,
      vitD: 20, vitB12: 2.4, zinc: 11,
    },
  },
  settings: {
    units: "metric",
    theme: "light",
    waterGoal: 8,
  },
});

export const loadState = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    // shallow-merge to keep new fields
    return { ...defaultState(), ...parsed, goals: { ...defaultState().goals, ...(parsed.goals || {}) }, settings: { ...defaultState().settings, ...(parsed.settings || {}) } };
  } catch {
    return defaultState();
  }
};

export const saveState = (state) => {
  localStorage.setItem(KEY, JSON.stringify(state));
};

export const clearState = () => {
  localStorage.removeItem(KEY);
};

export const exportJSON = (state) => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kale-nutrition-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const importJSON = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      resolve(parsed);
    } catch (err) { reject(err); }
  };
  reader.onerror = reject;
  reader.readAsText(file);
});

export const todayKey = (d = new Date()) => {
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const dy = String(d.getDate()).padStart(2, "0");
  return `${yr}-${mo}-${dy}`;
};
