import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { computeMaintenance, computeTargetCalories, computeMacros } from "@/lib/nutrition";
import { toast } from "sonner";

const Field = ({ label, children }) => (
  <div>
    <label className="text-xs uppercase tracking-widest text-muted-foreground mb-1 block">{label}</label>
    {children}
  </div>
);

const Goals = () => {
  const { state, dispatch } = useApp();
  const [g, setG] = useState(state.goals);

  useEffect(() => { setG(state.goals); }, [state.goals]);

  const maintenance = computeMaintenance(g);
  const target = computeTargetCalories(g);
  const macros = computeMacros(g);

  const save = () => {
    dispatch({ type: "UPDATE_GOALS", goals: {
      ...g,
      currentWeight: Number(g.currentWeight),
      targetWeight: Number(g.targetWeight),
      height: Number(g.height),
      age: Number(g.age),
      workoutDays: Number(g.workoutDays),
      proteinPerKg: Number(g.proteinPerKg),
      fatPercent: Number(g.fatPercent),
      carbPercent: Number(g.carbPercent),
      calorieOverride: g.calorieOverride ? Number(g.calorieOverride) : null,
    } });
    toast.success("Goals updated");
  };

  const setMicro = (key, val) => setG({ ...g, micros: { ...g.micros, [key]: Number(val) || 0 } });

  return (
    <div className="space-y-6" data-testid="goals-page">
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground">Plan</div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">Your goals</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-6 rounded-3xl border-border card-soft space-y-4" data-testid="goals-form-body">
          <div className="font-display text-lg font-semibold">Body</div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Current weight (kg)"><Input data-testid="cur-weight" type="number" value={g.currentWeight} onChange={(e) => setG({ ...g, currentWeight: e.target.value })} className="rounded-xl" /></Field>
            <Field label="Target weight (kg)"><Input data-testid="target-weight" type="number" value={g.targetWeight} onChange={(e) => setG({ ...g, targetWeight: e.target.value })} className="rounded-xl" /></Field>
            <Field label="Height (cm)"><Input data-testid="height" type="number" value={g.height} onChange={(e) => setG({ ...g, height: e.target.value })} className="rounded-xl" /></Field>
            <Field label="Age"><Input data-testid="age" type="number" value={g.age} onChange={(e) => setG({ ...g, age: e.target.value })} className="rounded-xl" /></Field>
            <Field label="Sex">
              <Select value={g.sex} onValueChange={(v) => setG({ ...g, sex: v })}><SelectTrigger data-testid="sex-select" className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent>
              </Select>
            </Field>
            <Field label="Workout days / week"><Input data-testid="workout-days" type="number" min="0" max="7" value={g.workoutDays} onChange={(e) => setG({ ...g, workoutDays: e.target.value })} className="rounded-xl" /></Field>
          </div>
        </Card>

        <Card className="p-6 rounded-3xl border-border card-soft space-y-4" data-testid="goals-form-plan">
          <div className="font-display text-lg font-semibold">Plan</div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Goal type">
              <Select value={g.goalType} onValueChange={(v) => setG({ ...g, goalType: v })}>
                <SelectTrigger data-testid="goal-type" className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="lose">Lose weight</SelectItem>
                  <SelectItem value="maintain">Maintain weight</SelectItem>
                  <SelectItem value="gain">Gain weight</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Activity level">
              <Select value={g.activityLevel} onValueChange={(v) => setG({ ...g, activityLevel: v })}>
                <SelectTrigger data-testid="activity-level" className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sedentary">Sedentary</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="very_active">Very active</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Protein / kg"><Input data-testid="protein-per-kg" type="number" step="0.1" value={g.proteinPerKg} onChange={(e) => setG({ ...g, proteinPerKg: e.target.value })} className="rounded-xl" /></Field>
            <Field label="Fat %"><Input data-testid="fat-percent" type="number" value={g.fatPercent} onChange={(e) => setG({ ...g, fatPercent: e.target.value })} className="rounded-xl" /></Field>
            <Field label="Carb %"><Input data-testid="carb-percent" type="number" value={g.carbPercent} onChange={(e) => setG({ ...g, carbPercent: e.target.value })} className="rounded-xl" /></Field>
            <Field label="Calorie override (optional)"><Input data-testid="calorie-override" type="number" placeholder="auto" value={g.calorieOverride ?? ""} onChange={(e) => setG({ ...g, calorieOverride: e.target.value || null })} className="rounded-xl" /></Field>
          </div>
        </Card>
      </div>

      <Card className="p-6 rounded-3xl border-border card-soft grid grid-cols-2 sm:grid-cols-5 gap-6" data-testid="goals-preview">
        {[["Maintenance", maintenance + " kcal"], ["Target", macros.calories + " kcal"], ["Protein", macros.protein + " g"], ["Carbs", macros.carbs + " g"], ["Fat", macros.fat + " g"]].map(([k, v]) => (
          <div key={k}>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">{k}</div>
            <div className="font-display text-2xl font-bold">{v}</div>
          </div>
        ))}
      </Card>

      <Card className="p-6 rounded-3xl border-border card-soft" data-testid="goals-micros">
        <div className="font-display text-lg font-semibold mb-4">Micronutrient targets</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[
            ["fiber", "Fiber (g)"], ["calcium", "Calcium (mg)"], ["iron", "Iron (mg)"], ["magnesium", "Magnesium (mg)"],
            ["potassium", "Potassium (mg)"], ["sodium", "Sodium (mg)"], ["vitA", "Vit A (µg)"], ["vitC", "Vit C (mg)"],
            ["vitD", "Vit D (µg)"], ["vitB12", "Vit B12 (µg)"], ["zinc", "Zinc (mg)"],
          ].map(([k, label]) => (
            <Field key={k} label={label}><Input data-testid={`micro-goal-${k}`} type="number" step="0.1" value={g.micros[k]} onChange={(e) => setMicro(k, e.target.value)} className="rounded-xl" /></Field>
          ))}
        </div>
      </Card>

      <Button className="w-full sm:w-auto rounded-full bg-primary hover:bg-primary/90 px-8" data-testid="save-goals" onClick={save}>Save goals</Button>
    </div>
  );
};

export default Goals;
