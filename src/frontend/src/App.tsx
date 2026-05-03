import { Layout } from "@/components/Layout";
import { DayDurationCalculator } from "@/pages/DayDurationCalculator";
import { DaysCalculator } from "@/pages/DaysCalculator";
import { DurationCalculator } from "@/pages/DurationCalculator";
import { useEffect, useState } from "react";

export type Tab = "duration" | "days" | "combined";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab === "days" || tab === "combined") return tab;
    return "duration";
  });

  // Register service worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        /* non-fatal */
      });
    }
  }, []);

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === "duration" && <DurationCalculator />}
      {activeTab === "days" && <DaysCalculator />}
      {activeTab === "combined" && <DayDurationCalculator />}
    </Layout>
  );
}
