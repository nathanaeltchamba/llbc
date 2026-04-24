"use client";

import Schedule from "../components/Schedule";
import { useTranslation } from "../components/LanguageProvider";

export default function SchedulePage() {
  const { t } = useTranslation();

  return (
    <main className="min-h-screen">
      <div
        className="border-b px-10 py-12"
        style={{
          background: "var(--bg-secondary)",
          borderColor: "var(--border-color)",
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-[#e8b84b] text-xs font-semibold tracking-[3px] uppercase mb-3">
            {t("yearSeason")}
          </div>
          <h1
            className="text-5xl font-black uppercase tracking-widest"
            style={{ color: "var(--text-primary)" }}
          >
            {t("scheduleScores")}
          </h1>
        </div>
      </div>

      <Schedule />
    </main>
  );
}
