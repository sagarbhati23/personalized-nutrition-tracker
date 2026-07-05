// Nutrition & goal calculations

// Compute Mifflin-St Jeor BMR then TDEE
export const computeMaintenance = ({ currentWeight, height, age, sex, activityLevel }) => {
  const w = Number(currentWeight) || 70;
  const h = Number(height) || 170;
  const a = Number(age) || 28;
  const bmr = sex === "female"
    ? 10 * w + 6.25 * h - 5 * a - 161
    : 10 * w + 6.25 * h - 5 * a + 5;
  const activityMap = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };
  return Math.round(bmr * (activityMap[activityLevel] || 1.55));
};

export const computeTargetCalories = (goals) => {
  if (goals.calorieOverride) return Number(goals.calorieOverride);
  const maint = computeMaintenance(goals);
  if (goals.goalType === "lose") return maint - 500;
  if (goals.goalType === "gain") return maint + 300;
  return maint;
};

export const computeMacros = (goals) => {
  const cal = computeTargetCalories(goals);
  const proteinG = Math.round(Number(goals.proteinPerKg || 1.8) * Number(goals.currentWeight || 70));
  const proteinCal = proteinG * 4;
  const remaining = Math.max(cal - proteinCal, 0);
  // ratio of fat vs carbs from remaining
  const fatPct = Number(goals.fatPercent || 25);
  const carbPct = Number(goals.carbPercent || 45);
  const totalPct = fatPct + carbPct || 1;
  const fatCal = remaining * (fatPct / totalPct);
  const carbCal = remaining * (carbPct / totalPct);
  return {
    calories: cal,
    protein: proteinG,
    fat: Math.round(fatCal / 9),
    carbs: Math.round(carbCal / 4),
  };
};

// Scale a food's per-100g nutrition to a serving with a multiplier
export const scaleNutrition = (food, servingIndex, multiplier) => {
  const s = food.servings[servingIndex] || food.servings[0];
  const grams = s.grams * (Number(multiplier) || 1);
  const factor = grams / 100;
  const result = {};
  Object.entries(food.per100).forEach(([k, v]) => {
    result[k] = +(v * factor).toFixed(2);
  });
  result.grams = +grams.toFixed(1);
  return result;
};

export const sumNutrition = (entries) => {
  const total = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, calcium: 0, iron: 0, magnesium: 0, potassium: 0, sodium: 0, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, zinc: 0, grams: 0 };
  entries.forEach((e) => {
    Object.keys(total).forEach((k) => {
      total[k] += Number(e.nutrition?.[k] || 0);
    });
  });
  Object.keys(total).forEach((k) => (total[k] = +total[k].toFixed(1)));
  return total;
};

export const computeBMI = (weightKg, heightCm) => {
  if (!weightKg || !heightCm) return null;
  const h = Number(heightCm) / 100;
  return +(Number(weightKg) / (h * h)).toFixed(1);
};

export const bmiCategory = (bmi) => {
  if (bmi == null) return "";
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
};

export const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack", "Pre Workout", "Post Workout"];
