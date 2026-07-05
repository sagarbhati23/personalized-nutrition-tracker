import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Play, BookMarked } from "lucide-react";
import { todayKey } from "@/lib/storage";
import { scaleNutrition, MEAL_TYPES } from "@/lib/nutrition";
import { toast } from "sonner";

const Meals = () => {
  const { state, dispatch, foodById, logMeal } = useApp();

  return (
    <div className="space-y-6" data-testid="meals-page">
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground">Templates</div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">Saved meals</h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-lg">Save any meal from your food log and log it again with one tap. Great for repeating breakfasts, post-workout shakes, or lunches.</p>
      </div>

      {state.meals.length === 0 && (
        <Card className="p-10 rounded-3xl border-border card-soft text-center" data-testid="empty-meals">
          <BookMarked className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
          <div className="font-display text-lg font-semibold">No saved meals yet</div>
          <div className="text-sm text-muted-foreground mt-1">Go to Food Log → tap "Save as meal" under any meal section.</div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.meals.map(m => {
          const totalCal = m.items.reduce((acc, it) => {
            const f = foodById[it.foodId];
            if (!f) return acc;
            return acc + scaleNutrition(f, it.servingIndex, it.multiplier).calories;
          }, 0);
          return (
            <Card key={m.id} className="p-6 rounded-3xl border-border card-soft" data-testid={`meal-${m.id}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">{m.category}</div>
                  <div className="font-display text-xl font-semibold truncate">{m.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{m.items.length} items · {Math.round(totalCal)} kcal</div>
                </div>
                <button data-testid={`delete-meal-${m.id}`} onClick={() => dispatch({ type: "DELETE_MEAL", id: m.id })} className="p-2 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
              </div>
              <ul className="space-y-1 text-sm mb-4">
                {m.items.map((it, i) => {
                  const f = foodById[it.foodId];
                  if (!f) return <li key={i} className="text-muted-foreground text-xs">(missing food)</li>;
                  return <li key={i} className="text-muted-foreground truncate">• {f.name} — {f.servings[it.servingIndex]?.label} × {it.multiplier}</li>;
                })}
              </ul>
              <Button className="w-full rounded-full bg-primary hover:bg-primary/90" data-testid={`log-meal-${m.id}`} onClick={() => { logMeal(m, todayKey()); toast.success(`Logged ${m.name}`); }}>
                <Play className="w-4 h-4 mr-1" /> Log now
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Meals;
