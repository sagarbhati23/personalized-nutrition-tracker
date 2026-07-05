import React, { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, Clock, Search, Plus, Minus } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { scaleNutrition, MEAL_TYPES } from "@/lib/nutrition";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const AddFoodDialog = ({ open, onOpenChange, defaultMeal = "Breakfast", date, onLogged }) => {
  const { allFoods, foodById, state, dispatch, logFood } = useApp();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all"); // all | recent | favorites
  const [selected, setSelected] = useState(null); // foodId
  const [servingIndex, setServingIndex] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [meal, setMeal] = useState(defaultMeal);

  React.useEffect(() => { setMeal(defaultMeal); }, [defaultMeal]);

  const results = useMemo(() => {
    let list = allFoods;
    if (tab === "recent") list = state.recent.map(id => foodById[id]).filter(Boolean);
    if (tab === "favorites") list = state.favorites.map(id => foodById[id]).filter(Boolean);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter(f => f.name.toLowerCase().includes(q) || (f.category || "").toLowerCase().includes(q));
    // Rank recent first when searching in "all"
    if (tab === "all" && q) {
      const recentSet = new Set(state.recent);
      list = [...list].sort((a, b) => Number(recentSet.has(b.id)) - Number(recentSet.has(a.id)));
    }
    return list.slice(0, 60);
  }, [allFoods, foodById, state.recent, state.favorites, query, tab]);

  const food = selected ? foodById[selected] : null;
  const preview = useMemo(() => food ? scaleNutrition(food, servingIndex, multiplier) : null, [food, servingIndex, multiplier]);

  const handleClose = (v) => {
    if (!v) { setSelected(null); setQuery(""); setMultiplier(1); setServingIndex(0); }
    onOpenChange(v);
  };

  const handleAdd = () => {
    if (!food) return;
    logFood({ foodId: food.id, meal, servingIndex, multiplier: Number(multiplier) || 1, date });
    toast.success(`Added ${food.name} to ${meal}`);
    onLogged?.();
    handleClose(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl p-0 gap-0 rounded-3xl overflow-hidden" data-testid="add-food-dialog">
        <DialogHeader className="p-6 pb-3 border-b border-border">
          <DialogTitle className="font-display text-2xl">Log food</DialogTitle>
        </DialogHeader>

        {!food ? (
          <div>
            <div className="p-4 border-b border-border relative">
              <Search className="w-4 h-4 absolute left-8 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                autoFocus
                data-testid="food-search-input"
                placeholder="Search foods e.g. egg, milk, rice…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 h-11 rounded-full border-border"
              />
              <div className="flex gap-2 mt-3">
                {[["all", "All"], ["recent", "Recent"], ["favorites", "Favorites"]].map(([k, label]) => (
                  <button
                    key={k}
                    data-testid={`tab-${k}`}
                    onClick={() => setTab(k)}
                    className={cn(
                      "px-3 py-1 text-xs rounded-full border transition-colors",
                      tab === k ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:bg-muted"
                    )}
                  >{label}</button>
                ))}
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto" data-testid="food-results">
              {results.length === 0 && (
                <div className="p-8 text-center text-muted-foreground text-sm">No foods match "{query}"</div>
              )}
              {results.map(f => (
                <button
                  key={f.id}
                  data-testid={`food-result-${f.id}`}
                  onClick={() => setSelected(f.id)}
                  className="w-full flex items-center justify-between px-6 py-3 hover:bg-accent text-left border-b border-border/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-medium truncate">{f.name}</div>
                    <div className="text-xs text-muted-foreground">{f.category} · {Math.round(f.per100.calories)} kcal / 100 g</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {state.favorites.includes(f.id) && <Star className="w-4 h-4 fill-current text-primary" />}
                    {state.recent.includes(f.id) && <Clock className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5" data-testid="food-detail">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{food.category}</div>
                <h3 className="font-display text-xl font-semibold truncate">{food.name}</h3>
              </div>
              <button
                data-testid="favorite-toggle"
                onClick={() => dispatch({ type: "TOGGLE_FAVORITE", id: food.id })}
                className="p-2 rounded-full hover:bg-muted"
                title="Favorite"
              >
                <Star className={cn("w-5 h-5", state.favorites.includes(food.id) ? "fill-primary text-primary" : "text-muted-foreground")} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Meal</label>
                <Select value={meal} onValueChange={setMeal}>
                  <SelectTrigger data-testid="meal-select" className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MEAL_TYPES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Serving</label>
                <Select value={String(servingIndex)} onValueChange={(v) => setServingIndex(Number(v))}>
                  <SelectTrigger data-testid="serving-select" className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {food.servings.map((s, i) => <SelectItem key={i} value={String(i)}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Multiplier ({food.servings[servingIndex].label} × {multiplier})</label>
              <div className="flex items-center gap-3">
                <button data-testid="mult-decrease" onClick={() => setMultiplier(Math.max(0.25, +(Number(multiplier) - 0.25).toFixed(2)))} className="w-10 h-10 rounded-full border border-border grid place-items-center hover:bg-muted"><Minus className="w-4 h-4" /></button>
                <Input
                  data-testid="mult-input"
                  type="number"
                  step="0.25"
                  min="0.25"
                  value={multiplier}
                  onChange={(e) => setMultiplier(e.target.value)}
                  className="w-24 text-center rounded-full"
                />
                <button data-testid="mult-increase" onClick={() => setMultiplier(+(Number(multiplier) + 0.25).toFixed(2))} className="w-10 h-10 rounded-full border border-border grid place-items-center hover:bg-muted"><Plus className="w-4 h-4" /></button>
                <span className="text-sm text-muted-foreground ml-2">= {preview?.grams} g</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 pt-2 border-t border-border">
              {[["Cal", Math.round(preview.calories)], ["P", Math.round(preview.protein) + "g"], ["C", Math.round(preview.carbs) + "g"], ["F", Math.round(preview.fat) + "g"]].map(([k, v]) => (
                <div key={k} className="text-center">
                  <div className="text-xs text-muted-foreground">{k}</div>
                  <div className="font-display font-semibold text-lg">{v}</div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setSelected(null)} data-testid="back-to-search" className="rounded-full flex-1">Back</Button>
              <Button onClick={handleAdd} data-testid="add-food-confirm" className="rounded-full flex-1 bg-primary hover:bg-primary/90">Add to log</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AddFoodDialog;
