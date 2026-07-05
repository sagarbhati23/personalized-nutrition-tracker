import React, { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { computeBMI, bmiCategory } from "@/lib/nutrition";
import { todayKey } from "@/lib/storage";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

const filterByRange = (weights, range) => {
  const now = new Date();
  const cutoff = new Date(now);
  if (range === "week") cutoff.setDate(now.getDate() - 7);
  if (range === "month") cutoff.setMonth(now.getMonth() - 1);
  if (range === "year") cutoff.setFullYear(now.getFullYear() - 1);
  return weights.filter(w => new Date(w.date) >= cutoff);
};

const WeightTracker = () => {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState({ date: todayKey(), weight: state.goals.currentWeight, notes: "" });
  const [range, setRange] = useState("month");

  const series = useMemo(() => filterByRange(state.weights, range).map(w => ({ date: w.date.slice(5), weight: Number(w.weight) })), [state.weights, range]);
  const latest = state.weights[state.weights.length - 1];
  const first = state.weights[0];
  const delta = latest && first ? +(latest.weight - first.weight).toFixed(1) : 0;
  const bmi = latest ? computeBMI(latest.weight, state.goals.height) : null;

  const addWeight = () => {
    if (!form.weight) { toast.error("Enter a weight"); return; }
    dispatch({ type: "ADD_WEIGHT", entry: { date: form.date, weight: Number(form.weight), notes: form.notes } });
    dispatch({ type: "UPDATE_GOALS", goals: { currentWeight: Number(form.weight) } });
    setForm({ ...form, notes: "" });
    toast.success("Weight logged");
  };

  return (
    <div className="space-y-6" data-testid="weight-tracker-page">
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground">Body</div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">Weight tracker</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 rounded-3xl border-border card-soft" data-testid="weight-summary">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Latest</div>
          <div className="font-display text-3xl font-bold mt-1">{latest ? latest.weight : "—"} <span className="text-sm text-muted-foreground font-normal">kg</span></div>
          <div className="text-xs text-muted-foreground mt-1">Goal: {state.goals.targetWeight} kg</div>
        </Card>
        <Card className="p-6 rounded-3xl border-border card-soft" data-testid="weight-delta">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Change</div>
          <div className={"font-display text-3xl font-bold mt-1 " + (delta < 0 ? "text-primary" : delta > 0 ? "text-[hsl(var(--chart-2))]" : "")}>{delta > 0 ? "+" : ""}{delta} <span className="text-sm text-muted-foreground font-normal">kg</span></div>
          <div className="text-xs text-muted-foreground mt-1">Since first log</div>
        </Card>
        <Card className="p-6 rounded-3xl border-border card-soft" data-testid="bmi-card">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">BMI</div>
          <div className="font-display text-3xl font-bold mt-1">{bmi ?? "—"}</div>
          <div className="text-xs text-muted-foreground mt-1">{bmiCategory(bmi)}</div>
        </Card>
      </div>

      <Card className="p-6 rounded-3xl border-border card-soft" data-testid="weight-chart-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Trend</div>
            <div className="font-display text-lg font-semibold">Progress</div>
          </div>
          <div className="flex gap-1">
            {[["week", "1W"], ["month", "1M"], ["year", "1Y"]].map(([k, l]) => (
              <button key={k} data-testid={`range-${k}`} onClick={() => setRange(k)} className={"px-3 py-1 text-xs rounded-full border " + (range === k ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground")}>{l}</button>
            ))}
          </div>
        </div>
        {series.length < 2 ? (
          <div className="text-sm text-muted-foreground py-8 text-center">Log at least two weights to see the chart.</div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={series}>
              <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <YAxis domain={["dataMin - 1", "dataMax + 1"]} tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
              <ReferenceLine y={Number(state.goals.targetWeight)} stroke="hsl(var(--chart-2))" strokeDasharray="4 4" />
              <Line type="monotone" dataKey="weight" stroke="hsl(var(--chart-1))" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>

      <Card className="p-6 rounded-3xl border-border card-soft" data-testid="log-weight-card">
        <div className="font-display text-lg font-semibold mb-4">Log a weight</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Date</label>
            <Input data-testid="weight-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="rounded-xl" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Weight (kg)</label>
            <Input data-testid="weight-value" type="number" step="0.1" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className="rounded-xl" />
          </div>
          <div className="flex items-end">
            <Button className="w-full rounded-full bg-primary hover:bg-primary/90" data-testid="save-weight" onClick={addWeight}>Save</Button>
          </div>
        </div>
        <div className="mt-3">
          <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">Notes (optional)</label>
          <Textarea data-testid="weight-notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="rounded-xl" rows={2} />
        </div>
      </Card>

      {state.weights.length > 0 && (
        <Card className="rounded-3xl border-border card-soft overflow-hidden" data-testid="weight-history">
          <div className="p-4 font-display font-semibold border-b border-border">History</div>
          <div className="divide-y divide-border/60">
            {[...state.weights].reverse().map(w => (
              <div key={w.date} className="px-6 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{w.weight} kg</div>
                  <div className="text-xs text-muted-foreground">{new Date(w.date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} {w.notes ? "· " + w.notes : ""}</div>
                </div>
                <button data-testid={`delete-weight-${w.date}`} onClick={() => dispatch({ type: "DELETE_WEIGHT", date: w.date })} className="p-2 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default WeightTracker;
