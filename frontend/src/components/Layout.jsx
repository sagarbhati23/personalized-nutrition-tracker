import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, UtensilsCrossed, Database, BookMarked, Scale, Target, Settings as SettingsIcon, Leaf, Moon, Sun } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, testid: "nav-dashboard" },
  { to: "/log", label: "Food Log", icon: UtensilsCrossed, testid: "nav-food-log" },
  { to: "/foods", label: "Foods Database", icon: Database, testid: "nav-foods-database" },
  { to: "/meals", label: "Meals", icon: BookMarked, testid: "nav-meals" },
  { to: "/weight", label: "Weight Tracker", icon: Scale, testid: "nav-weight" },
  { to: "/goals", label: "Goals", icon: Target, testid: "nav-goals" },
  { to: "/settings", label: "Settings", icon: SettingsIcon, testid: "nav-settings" },
];

const Layout = ({ children }) => {
  const { state, dispatch } = useApp();
  const isDark = state.settings.theme === "dark";

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 border-r border-border bg-card/50 flex-col p-6 sticky top-0 h-screen" data-testid="sidebar">
        <div className="flex items-center gap-2 mb-10">
          <div className="w-9 h-9 rounded-2xl bg-primary text-primary-foreground grid place-items-center">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-lg leading-none">Kale</div>
            <div className="text-xs text-muted-foreground mt-0.5">Nutrition tracker</div>
          </div>
        </div>
        <nav className="flex flex-col gap-1">
          {nav.map(({ to, label, icon: Icon, testid }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              data-testid={testid}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-full text-sm transition-colors",
                isActive ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto pt-6 border-t border-border">
          <button
            data-testid="theme-toggle"
            onClick={() => dispatch({ type: "UPDATE_SETTINGS", settings: { theme: isDark ? "light" : "dark" } })}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {isDark ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-primary text-primary-foreground grid place-items-center">
            <Leaf className="w-4 h-4" />
          </div>
          <span className="font-display font-bold">Kale</span>
        </div>
        <button
          data-testid="theme-toggle-mobile"
          onClick={() => dispatch({ type: "UPDATE_SETTINGS", settings: { theme: isDark ? "light" : "dark" } })}
          className="p-2 rounded-full hover:bg-muted"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile bottom tab bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border grid grid-cols-7 px-1">
        {nav.map(({ to, icon: Icon, testid, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            data-testid={`${testid}-mobile`}
            className={({ isActive }) => cn(
              "flex flex-col items-center justify-center py-2 text-[10px] gap-1",
              isActive ? "text-primary" : "text-muted-foreground"
            )}
            title={label}
          >
            <Icon className="w-4 h-4" />
          </NavLink>
        ))}
      </div>

      <main className="flex-1 min-w-0 pt-16 md:pt-0 pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto p-6 md:p-10">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
