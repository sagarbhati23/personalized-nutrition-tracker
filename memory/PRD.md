# Kale — Personal Nutrition & Macro Tracker

## Original problem statement
Build a modern, responsive personal nutrition and macro tracker web app similar to MyFitnessPal but simplified for one personal user only (no auth, no subscriptions, no social). Sidebar nav: Dashboard, Food Log, Foods Database, Meals, Weight Tracker, Goals, Settings. Full macronutrient + essential micronutrient tracking, water intake, weight tracker with charts, goal auto-calculation (Mifflin-St Jeor + TDEE), reusable meal templates, multiplication-based serving picker, custom foods, instant search, dark mode, JSON export/import. Data lives in localStorage.

## Architecture
- **Frontend-only SPA** — React 19 + React Router 7 + Tailwind + Recharts + shadcn/ui + lucide-react + sonner toasts
- **No backend / no auth** — all state persists in `localStorage` under key `kale.nutrition.v1`
- Global state via `AppContext` (useReducer)
- Design: Manrope headings + Figtree body; organic green primary (`hsl(145 37% 27%)`); rounded-3xl cards; soft green-tinted shadows; light + dark themes

## User personas
- Solo home user tracking gym nutrition + macros + weight goals

## Core (static) requirements
- 7-page sidebar SPA
- 4 macro cards + micronutrients on Dashboard
- Instant food search (recent/favorites ranked first)
- Multiplication-based serving system (serving × multiplier)
- Reusable meal templates (log entire meal with one tap)
- Weight tracker with 1W/1M/1Y line chart + BMI
- Goals form with auto-calculated maintenance/target/protein/carbs/fat
- Light + Dark theme
- Export / Import / Reset JSON in Settings

## What's implemented (2026-02)
- Dashboard: today's macros with animated progress bars, water tracker (+/-), body weight card, weekly calories bar chart, macros pie chart, weight trend line, 11 micronutrient progress bars
- Food Log: 6 meal sections (Breakfast/Lunch/Dinner/Snack/Pre Workout/Post Workout), date navigation, copy-yesterday, per-entry delete, save-as-meal-template
- Foods Database: ~90 seeded foods across Eggs/Dairy, Grains, Meat/Fish, Legumes, Vegetables, Fruits, Nuts/Seeds, Oils/Condiments, Beverages, Supplements. Tabs: All/Recent/Favorites/Custom. Custom food creator with full per-100g nutrition + micros + multiple servings.
- Meals: template list with `Log now` one-tap logging
- Weight Tracker: log with date+notes, BMI, delta since first log, filterable chart (1W/1M/1Y), history list
- Goals: full form (Mifflin-St Jeor BMR → TDEE), custom macro % split, micro targets
- Settings: units, dark mode switch, water goal, JSON export/import/reset
- Testing: 32/34 checks passed (frontend-only test)

## P0/P1/P2 remaining backlog
- P1: seed food database to full 150+ (currently ~90 items — expand meat/fish, ethnic dishes, snacks)
- P1: recipe builder (nutrition of a saved recipe derived automatically)
- P2: barcode scanner (Quagga/ZXing)
- P2: workout tracker, supplement tracker, progress photos
- P2: AI meal suggestions (LLM integration)
- P2: cloud sync (optional Firebase backend)
- P2: sugar-goal tracking; more granular imperial-unit UI

## Next tasks
- Await user feedback on styling & flow
- Expand seed food DB toward 150+ items
- Add recipe builder
