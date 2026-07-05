import React, { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { sumNutrition, MEAL_TYPES } from "@/lib/nutrition";
import { todayKey } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Droplet, TrendingUp } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import AddFoodDialog from "@/components/AddFoodDialog";

const MicroBar = ({ label, value, goal, unit }) => {
  const pct = Math.min(100, goal ? (value / goal) * 100 : 0);
  return (
    <div className="space-y-1" data-testid={`micro-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value.toFixed(1)} / {goal} {unit}</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div className="h-full bg-primary rounded-full progress-fill" style={{ "--fill": `${pct}%`, width: `${pct}%` }} />
      </div>
    </div>
  );
};

const MacroCard = ({ label, value, goal, color, unit, testid }) => {
  const pct = Math.min(100, goal ? (value / goal) * 100 : 0);
  const remaining = Math.max(0, goal - value);
  return (
    <Card className="p-6 rounded-3xl border-border card-soft fade-up" data-testid={testid}>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
        <span className="text-xs text-muted-foreground">{Math.round(pct)}%</span>
      </div>
      <div className="flex items-baseline gap-1 mb-1">
        <span className="font-display text-3xl font-bold">{Math.round(value)}</span>
        <span className="text-sm text-muted-foreground">/ {goal} {unit}</span>
      </div>
      <div className="text-xs text-muted-foreground mb-3">{Math.round(remaining)} {unit} remaining</div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full progress-fill" style={{ "--fill": `${pct}%`, width: `${pct}%`, background: color }} />
      </div>
    </Card>
  );
};

const Dashboard = () => {
  const { state, macroGoals, dispatch } = useApp();
  const today = todayKey();
  const entries = state.log[today] || [];
  const totals = useMemo(() => sumNutrition(entries), [entries]);
  const [open, setOpen] = useState(false);

  const macroColors = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"];

  // last 7 days calories
  const last7 = useMemo(() => {
    const arr = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = todayKey(d);
      const t = sumNutrition(state.log[key] || []);
      arr.push({ day: d.toLocaleDateString(undefined, { weekday: "short" }), cal: Math.round(t.calories), key });
    }
    return arr;
  }, [state.log]);

  const macroData = [
    { name: "Protein", value: Math.max(1, Math.round(totals.protein * 4)) },
    { name: "Carbs", value: Math.max(1, Math.round(totals.carbs * 4)) },
    { name: "Fat", value: Math.max(1, Math.round(totals.fat * 9)) },
  ];

  const weightSeries = useMemo(() => state.weights.slice(-30).map(w => ({ date: w.date.slice(5), weight: w.weight })), [state.weights]);

  const water = state.water[today] || 0;
  const waterGoal = state.settings.waterGoal || 8;
  const lastWeight = state.weights[state.weights.length - 1];

  const microDefs = [
    ["Fiber", "fiber", state.goals.micros.fiber, "g"],
    ["Calcium", "calcium", state.goals.micros.calcium, "mg"],
    ["Iron", "iron", state.goals.micros.iron, "mg"],
    ["Magnesium", "magnesium", state.goals.micros.magnesium, "mg"],
    ["Potassium", "potassium", state.goals.micros.potassium, "mg"],
    ["Sodium", "sodium", state.goals.micros.sodium, "mg"],
    ["Vitamin A", "vitA", state.goals.micros.vitA, "µg"],
    ["Vitamin C", "vitC", state.goals.micros.vitC, "mg"],
    ["Vitamin D", "vitD", state.goals.micros.vitD, "µg"],
    ["Vitamin B12", "vitB12", state.goals.micros.vitB12, "µg"],
    ["Zinc", "zinc", state.goals.micros.zinc, "mg"],
  ];

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">Today</h1>
        </div>
        <Button onClick={() => setOpen(true)} data-testid="quick-log-button" className="rounded-full bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-1" /> Log food
        </Button>
      </div>

      {/* Macro cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MacroCard label="Calories" value={totals.calories} goal={macroGoals.calories} color={macroColors[0]} unit="kcal" testid="card-calories" />
        <MacroCard label="Protein" value={totals.protein} goal={macroGoals.protein} color={macroColors[1]} unit="g" testid="card-protein" />
        <MacroCard label="Carbs" value={totals.carbs} goal={macroGoals.carbs} color={macroColors[2]} unit="g" testid="card-carbs" />
        <MacroCard label="Fat" value={totals.fat} goal={macroGoals.fat} color={macroColors[3]} unit="g" testid="card-fat" />
      </div>

      {/* Water + weight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 rounded-3xl border-border card-soft" data-testid="water-card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Water</div>
              <div className="font-display text-2xl font-bold">{water} / {waterGoal} <span className="text-sm text-muted-foreground font-normal">glasses</span></div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="rounded-full" data-testid="water-decrease" onClick={() => dispatch({ type: "SET_WATER", date: today, value: Math.max(0, water - 1) })}>−</Button>
              <Button size="sm" className="rounded-full bg-primary hover:bg-primary/90" data-testid="water-increase" onClick={() => dispatch({ type: "SET_WATER", date: today, value: water + 1 })}><Droplet className="w-3.5 h-3.5 mr-1" /> +1</Button>
            </div>
          </div>
          <div className="flex gap-1.5">
            {Array.from({ length: waterGoal }).map((_, i) => (
              <div key={i} className={"flex-1 h-8 rounded-full transition-colors " + (i < water ? "bg-[hsl(var(--chart-5))]" : "bg-muted")} />
            ))}
          </div>
        </Card>
        <Card className="p-6 rounded-3xl border-border card-soft" data-testid="weight-summary-card">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Body weight</div>
              <div className="font-display text-2xl font-bold mt-1">{lastWeight ? lastWeight.weight : state.goals.currentWeight} <span className="text-sm text-muted-foreground font-normal">kg</span></div>
              <div className="text-xs text-muted-foreground mt-1">Goal: {state.goals.targetWeight} kg</div>
            </div>
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-6 rounded-3xl border-border card-soft lg:col-span-2" data-testid="chart-daily-calories">
          <div className="mb-4">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Weekly calories</div>
            <div className="font-display text-lg font-semibold">Daily intake</div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={last7}>
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
              <Bar dataKey="cal" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6 rounded-3xl border-border card-soft" data-testid="chart-macros-pie">
          <div className="mb-4">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Macros</div>
            <div className="font-display text-lg font-semibold">Today's split</div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={macroData} innerRadius={45} outerRadius={80} paddingAngle={4} dataKey="value">
                {macroData.map((_, i) => <Cell key={i} fill={macroColors[i + 1]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-3 text-xs">
            {macroData.map((m, i) => (
              <div key={m.name} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: macroColors[i + 1] }} />
                <span className="text-muted-foreground">{m.name}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6 rounded-3xl border-border card-soft" data-testid="chart-weight-trend">
        <div className="mb-4">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Trend</div>
          <div className="font-display text-lg font-semibold">Weight over time</div>
        </div>
        {weightSeries.length < 2 ? (
          <div className="text-sm text-muted-foreground py-8 text-center">Log at least two weights to see the trend.</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weightSeries}>
              <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <YAxis domain={["dataMin - 1", "dataMax + 1"]} tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
              <Line type="monotone" dataKey="weight" stroke="hsl(var(--chart-1))" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Micronutrients */}
      <Card className="p-6 rounded-3xl border-border card-soft" data-testid="micronutrients-card">
        <div className="mb-4">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Micronutrients</div>
          <div className="font-display text-lg font-semibold">Essential nutrients</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
          {microDefs.map(([label, key, goal, unit]) => (
            <MicroBar key={key} label={label} value={Number(totals[key] || 0)} goal={goal} unit={unit} />
          ))}
        </div>
      </Card>

      <AddFoodDialog open={open} onOpenChange={setOpen} date={today} />
    </div>
  );
};

export default Dashboard;
