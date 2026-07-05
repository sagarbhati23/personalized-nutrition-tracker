import React, { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, Trash2, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import AddFoodDialog from "@/components/AddFoodDialog";

const emptyServing = { label: "", grams: "" };
const emptyForm = {
  name: "",
  category: "Custom",
  servingType: "Weight",
  servings: [{ label: "1 serving", grams: 100 }],
  per100: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, calcium: 0, iron: 0, magnesium: 0, potassium: 0, sodium: 0, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, zinc: 0 },
};

const SERVING_TYPES = ["Weight", "Volume", "Units/Pieces", "Tablespoon", "Teaspoon", "Cup", "Glass", "Bowl"];

const FoodsDatabase = () => {
  const { allFoods, state, dispatch } = useApp();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all"); // all | recent | favorites | custom
  const [customOpen, setCustomOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [logOpen, setLogOpen] = useState(false);
  const [preselected, setPreselected] = useState(null);

  const results = useMemo(() => {
    let list = allFoods;
    if (tab === "recent") list = state.recent.map(id => allFoods.find(f => f.id === id)).filter(Boolean);
    if (tab === "favorites") list = state.favorites.map(id => allFoods.find(f => f.id === id)).filter(Boolean);
    if (tab === "custom") list = state.foodsCustom;
    const query = q.trim().toLowerCase();
    if (query) list = list.filter(f => f.name.toLowerCase().includes(query) || (f.category || "").toLowerCase().includes(query));
    return list.slice(0, 120);
  }, [allFoods, state.recent, state.favorites, state.foodsCustom, q, tab]);

  const saveCustom = () => {
    if (!form.name.trim()) { toast.error("Name required"); return; }
    const per100 = Object.fromEntries(Object.entries(form.per100).map(([k, v]) => [k, Number(v) || 0]));
    const food = {
      id: `custom-${Date.now()}`,
      name: form.name.trim(),
      category: form.category || "Custom",
      per100,
      servings: form.servings.map(s => ({ label: s.label || "1 serving", grams: Number(s.grams) || 100 })),
      custom: true,
    };
    dispatch({ type: "ADD_CUSTOM_FOOD", food });
    toast.success("Custom food saved");
    setCustomOpen(false);
    setForm(emptyForm);
  };

  return (
    <div className="space-y-6" data-testid="foods-database-page">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Library</div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">Foods database</h1>
        </div>
        <Button className="rounded-full bg-primary hover:bg-primary/90" data-testid="add-custom-food-button" onClick={() => setCustomOpen(true)}><Plus className="w-4 h-4 mr-1" /> Custom food</Button>
      </div>

      <Card className="p-4 rounded-3xl border-border card-soft">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input data-testid="db-search-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search e.g. milk, rice, chicken…" className="pl-10 h-11 rounded-full" />
        </div>
        <div className="flex gap-2 mt-3">
          {[["all", "All"], ["recent", "Recent"], ["favorites", "Favorites"], ["custom", "Custom"]].map(([k, label]) => (
            <button key={k} data-testid={`db-tab-${k}`} onClick={() => setTab(k)} className={"px-3 py-1 text-xs rounded-full border transition-colors " + (tab === k ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:bg-muted")}>{label}</button>
          ))}
        </div>
      </Card>

      <Card className="rounded-3xl border-border card-soft overflow-hidden">
        {results.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">No foods found.</div>}
        <div className="divide-y divide-border/60">
          {results.map(f => (
            <div key={f.id} className="px-6 py-3 flex items-center justify-between gap-3 hover:bg-accent/50 transition-colors" data-testid={`db-row-${f.id}`}>
              <div className="min-w-0">
                <div className="font-medium truncate">{f.name}</div>
                <div className="text-xs text-muted-foreground">{f.category} · {Math.round(f.per100.calories)} kcal · P {f.per100.protein}g · C {f.per100.carbs}g · F {f.per100.fat}g / 100 g</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button data-testid={`fav-${f.id}`} onClick={() => dispatch({ type: "TOGGLE_FAVORITE", id: f.id })} className="p-2 rounded-full hover:bg-muted"><Star className={"w-4 h-4 " + (state.favorites.includes(f.id) ? "fill-primary text-primary" : "text-muted-foreground")} /></button>
                <Button size="sm" variant="outline" className="rounded-full" data-testid={`db-log-${f.id}`} onClick={() => { setPreselected(f.id); setLogOpen(true); }}>Log</Button>
                {f.custom && (
                  <button data-testid={`del-custom-${f.id}`} onClick={() => dispatch({ type: "DELETE_CUSTOM_FOOD", id: f.id })} className="p-2 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <AddFoodDialog open={logOpen} onOpenChange={(v) => { setLogOpen(v); if (!v) setPreselected(null); }} />

      <Dialog open={customOpen} onOpenChange={setCustomOpen}>
        <DialogContent className="max-w-2xl rounded-3xl max-h-[90vh] overflow-y-auto" data-testid="custom-food-dialog">
          <DialogHeader><DialogTitle className="font-display text-2xl">New custom food</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Name</label>
                <Input data-testid="custom-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl" placeholder="e.g. Homemade protein bar" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Serving type</label>
                <Select value={form.servingType} onValueChange={(v) => setForm({ ...form, servingType: v })}>
                  <SelectTrigger data-testid="custom-serving-type" className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>{SERVING_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Servings (label + grams-equivalent)</label>
              {form.servings.map((s, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <Input data-testid={`serving-label-${i}`} value={s.label} onChange={(e) => { const arr = [...form.servings]; arr[i] = { ...arr[i], label: e.target.value }; setForm({ ...form, servings: arr }); }} placeholder="e.g. 1 bar" className="rounded-xl flex-1" />
                  <Input data-testid={`serving-grams-${i}`} type="number" value={s.grams} onChange={(e) => { const arr = [...form.servings]; arr[i] = { ...arr[i], grams: e.target.value }; setForm({ ...form, servings: arr }); }} placeholder="grams" className="rounded-xl w-32" />
                  {form.servings.length > 1 && <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setForm({ ...form, servings: form.servings.filter((_, k) => k !== i) })}><Trash2 className="w-4 h-4" /></Button>}
                </div>
              ))}
              <Button variant="outline" size="sm" className="rounded-full" data-testid="add-serving" onClick={() => setForm({ ...form, servings: [...form.servings, emptyServing] })}><Plus className="w-3.5 h-3.5 mr-1" /> Add serving</Button>
            </div>

            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Per 100 g / 100 ml nutrition</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Object.keys(form.per100).map(k => (
                  <div key={k}>
                    <label className="text-xs text-muted-foreground mb-1 block capitalize">{k}</label>
                    <Input data-testid={`per100-${k}`} type="number" step="0.1" value={form.per100[k]} onChange={(e) => setForm({ ...form, per100: { ...form.per100, [k]: e.target.value } })} className="rounded-xl" />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="rounded-full flex-1" onClick={() => setCustomOpen(false)}>Cancel</Button>
              <Button className="rounded-full flex-1 bg-primary hover:bg-primary/90" data-testid="save-custom-food" onClick={saveCustom}>Save food</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FoodsDatabase;
