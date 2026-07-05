import React, { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { todayKey } from "@/lib/storage";
import { sumNutrition, MEAL_TYPES } from "@/lib/nutrition";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Copy, ChevronLeft, ChevronRight, BookmarkPlus } from "lucide-react";
import AddFoodDialog from "@/components/AddFoodDialog";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const FoodLog = () => {
  const { state, dispatch } = useApp();
  const [date, setDate] = useState(todayKey());
  const [open, setOpen] = useState(false);
  const [defaultMeal, setDefaultMeal] = useState("Breakfast");
  const [saveMealOpen, setSaveMealOpen] = useState(false);
  const [mealForm, setMealForm] = useState({ name: "", category: "Breakfast", meal: "Breakfast" });

  const entries = state.log[date] || [];
  const totals = useMemo(() => sumNutrition(entries), [entries]);

  const grouped = useMemo(() => {
    const g = Object.fromEntries(MEAL_TYPES.map(m => [m, []]));
    entries.forEach(e => { if (g[e.meal]) g[e.meal].push(e); else g["Snack"].push(e); });
    return g;
  }, [entries]);

  const shiftDate = (delta) => {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    setDate(todayKey(d));
  };

  const openLog = (meal) => { setDefaultMeal(meal); setOpen(true); };

  const saveMealFromDay = () => {
    const items = grouped[mealForm.meal].map(e => ({ foodId: e.foodId, servingIndex: e.servingIndex, multiplier: e.multiplier }));
    if (items.length === 0) { toast.error("No items in that meal"); return; }
    dispatch({ type: "SAVE_MEAL", meal: { id: `meal-${Date.now()}`, name: mealForm.name || `My ${mealForm.meal}`, category: mealForm.category, items } });
    toast.success("Meal template saved");
    setSaveMealOpen(false);
    setMealForm({ name: "", category: "Breakfast", meal: "Breakfast" });
  };

  return (
    <div className="space-y-6" data-testid="food-log-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Food log</div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">Meals</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="rounded-full" data-testid="prev-day" onClick={() => shiftDate(-1)}><ChevronLeft className="w-4 h-4" /></Button>
          <div className="px-4 py-2 rounded-full border border-border text-sm font-medium" data-testid="current-date">{new Date(date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</div>
          <Button variant="outline" size="icon" className="rounded-full" data-testid="next-day" onClick={() => shiftDate(1)}><ChevronRight className="w-4 h-4" /></Button>
          <Button variant="outline" className="rounded-full" data-testid="copy-yesterday" onClick={() => { dispatch({ type: "COPY_YESTERDAY", date }); toast.success("Copied yesterday's meals"); }}><Copy className="w-4 h-4 mr-1" /> Copy yesterday</Button>
        </div>
      </div>

      <Card className="p-5 rounded-3xl border-border card-soft grid grid-cols-4 gap-4" data-testid="log-totals">
        {[["Calories", Math.round(totals.calories)], ["Protein", Math.round(totals.protein) + "g"], ["Carbs", Math.round(totals.carbs) + "g"], ["Fat", Math.round(totals.fat) + "g"]].map(([k, v]) => (
          <div key={k}>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">{k}</div>
            <div className="font-display text-2xl font-bold">{v}</div>
          </div>
        ))}
      </Card>

      {MEAL_TYPES.map(meal => (
        <Card key={meal} className="p-5 rounded-3xl border-border card-soft" data-testid={`meal-section-${meal.toLowerCase().replace(/\s+/g, '-')}`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-baseline gap-3">
              <h3 className="font-display text-xl font-semibold">{meal}</h3>
              <span className="text-xs text-muted-foreground">{grouped[meal].length} items · {Math.round(sumNutrition(grouped[meal]).calories)} kcal</span>
            </div>
            <div className="flex gap-1">
              {grouped[meal].length > 0 && (
                <Button variant="ghost" size="sm" className="rounded-full text-xs" data-testid={`save-meal-${meal.toLowerCase().replace(/\s+/g, '-')}`} onClick={() => { setMealForm({ name: `My ${meal}`, category: meal, meal }); setSaveMealOpen(true); }}>
                  <BookmarkPlus className="w-3.5 h-3.5 mr-1" /> Save as meal
                </Button>
              )}
              <Button variant="outline" size="sm" className="rounded-full" data-testid={`add-to-${meal.toLowerCase().replace(/\s+/g, '-')}`} onClick={() => openLog(meal)}><Plus className="w-4 h-4 mr-1" /> Add</Button>
            </div>
          </div>
          {grouped[meal].length === 0 ? (
            <div className="text-sm text-muted-foreground py-3">Nothing logged yet.</div>
          ) : (
            <div className="divide-y divide-border/60">
              {grouped[meal].map(e => (
                <div key={e.id} className="flex items-center justify-between py-3 gap-3" data-testid={`log-entry-${e.id}`}>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{e.name}</div>
                    <div className="text-xs text-muted-foreground">{e.servingLabel} × {e.multiplier} · {e.nutrition.grams} g</div>
                  </div>
                  <div className="text-right shrink-0 flex items-center gap-3">
                    <div>
                      <div className="font-display font-semibold">{Math.round(e.nutrition.calories)} <span className="text-xs text-muted-foreground font-normal">kcal</span></div>
                      <div className="text-xs text-muted-foreground">P {Math.round(e.nutrition.protein)} · C {Math.round(e.nutrition.carbs)} · F {Math.round(e.nutrition.fat)}</div>
                    </div>
                    <button data-testid={`delete-entry-${e.id}`} onClick={() => dispatch({ type: "DELETE_LOG_ENTRY", date, id: e.id })} className="p-2 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      ))}

      <AddFoodDialog open={open} onOpenChange={setOpen} defaultMeal={defaultMeal} date={date} />

      <Dialog open={saveMealOpen} onOpenChange={setSaveMealOpen}>
        <DialogContent className="rounded-3xl" data-testid="save-meal-dialog">
          <DialogHeader><DialogTitle className="font-display text-2xl">Save as meal template</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Name</label>
              <Input data-testid="meal-name-input" value={mealForm.name} onChange={(e) => setMealForm({ ...mealForm, name: e.target.value })} placeholder="e.g. High protein breakfast" className="rounded-xl" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Category</label>
              <Select value={mealForm.category} onValueChange={(v) => setMealForm({ ...mealForm, category: v })}>
                <SelectTrigger data-testid="meal-category-select" className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>{MEAL_TYPES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <Button className="w-full rounded-full bg-primary hover:bg-primary/90" data-testid="confirm-save-meal" onClick={saveMealFromDay}>Save meal</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FoodLog;
