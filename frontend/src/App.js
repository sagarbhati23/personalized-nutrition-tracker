import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { AppProvider } from "@/context/AppContext";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import FoodLog from "@/pages/FoodLog";
import FoodsDatabase from "@/pages/FoodsDatabase";
import Meals from "@/pages/Meals";
import WeightTracker from "@/pages/WeightTracker";
import Goals from "@/pages/Goals";
import Settings from "@/pages/Settings";

function App() {
  return (
    <div className="App">
      <AppProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/log" element={<FoodLog />} />
              <Route path="/foods" element={<FoodsDatabase />} />
              <Route path="/meals" element={<Meals />} />
              <Route path="/weight" element={<WeightTracker />} />
              <Route path="/goals" element={<Goals />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </AppProvider>
    </div>
  );
}

export default App;
