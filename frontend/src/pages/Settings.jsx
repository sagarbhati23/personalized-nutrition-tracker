import React, { useRef } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { exportJSON, importJSON } from "@/lib/storage";
import { toast } from "sonner";
import { Download, Upload, RotateCcw } from "lucide-react";

const Settings = () => {
  const { state, dispatch } = useApp();
  const fileRef = useRef(null);

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await importJSON(file);
      dispatch({ type: "SET_STATE", payload: parsed });
      toast.success("Data imported");
    } catch {
      toast.error("Invalid JSON file");
    }
  };

  const handleReset = () => {
    if (!confirm("This will erase all your data. Are you sure?")) return;
    localStorage.removeItem("kale.nutrition.v1");
    dispatch({ type: "RESET_ALL" });
    toast.success("All data reset");
  };

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground">App</div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">Settings</h1>
      </div>

      <Card className="p-6 rounded-3xl border-border card-soft space-y-5" data-testid="settings-general">
        <div className="font-display text-lg font-semibold">General</div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Units</div>
            <div className="text-xs text-muted-foreground">Metric (kg, g, ml) or Imperial</div>
          </div>
          <Select value={state.settings.units} onValueChange={(v) => dispatch({ type: "UPDATE_SETTINGS", settings: { units: v } })}>
            <SelectTrigger data-testid="units-select" className="w-40 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="metric">Metric</SelectItem><SelectItem value="imperial">Imperial</SelectItem></SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Dark mode</div>
            <div className="text-xs text-muted-foreground">Reduce eye strain in low light</div>
          </div>
          <Switch data-testid="dark-mode-switch" checked={state.settings.theme === "dark"} onCheckedChange={(v) => dispatch({ type: "UPDATE_SETTINGS", settings: { theme: v ? "dark" : "light" } })} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Water goal (glasses)</div>
            <div className="text-xs text-muted-foreground">Daily hydration target</div>
          </div>
          <Input data-testid="water-goal-input" type="number" min="1" max="20" value={state.settings.waterGoal} onChange={(e) => dispatch({ type: "UPDATE_SETTINGS", settings: { waterGoal: Number(e.target.value) || 8 } })} className="w-24 rounded-xl" />
        </div>
      </Card>

      <Card className="p-6 rounded-3xl border-border card-soft space-y-4" data-testid="settings-data">
        <div className="font-display text-lg font-semibold">Data</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Button variant="outline" className="rounded-full" data-testid="export-btn" onClick={() => exportJSON(state)}><Download className="w-4 h-4 mr-1" /> Export JSON</Button>
          <Button variant="outline" className="rounded-full" data-testid="import-btn" onClick={() => fileRef.current?.click()}><Upload className="w-4 h-4 mr-1" /> Import JSON</Button>
          <Button variant="outline" className="rounded-full text-destructive hover:text-destructive" data-testid="reset-btn" onClick={handleReset}><RotateCcw className="w-4 h-4 mr-1" /> Reset all data</Button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" data-testid="import-file-input" />
        </div>
        <div className="text-xs text-muted-foreground">All data lives locally in your browser. Nothing is uploaded to a server.</div>
      </Card>
    </div>
  );
};

export default Settings;
