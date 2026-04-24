"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useTranslation } from "./LanguageProvider";

export default function Hero() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({ teams: 0, completed: 0, upcoming: 0 });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const [teamsRes, completedRes, upcomingRes] = await Promise.all([
      supabase.from("teams").select("id", { count: "exact", head: true }),
      supabase
        .from("games")
        .select("id", { count: "exact", head: true })
        .eq("status", "completed"),
      supabase
        .from("games")
        .select("id", { count: "exact", head: true })
        .eq("status", "upcoming"),
    ]);

    setStats({
      teams: teamsRes.count || 0,
      completed: completedRes.count || 0,
      upcoming: upcomingRes.count || 0,
    });
  };

  return (
    <section
      className="relative overflow-hidden min-h-[440px] flex items-center"
      style={{
        background:
          "linear-gradient(135deg, var(--hero-bg-from) 0%, var(--hero-bg-to) 100%)",
      }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(128,128,128,0.05) 40px, rgba(128,128,128,0.05) 41px),
          repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(128,128,128,0.05) 40px, rgba(128,128,128,0.05) 41px)`,
        }}
      />

      <div
        className="absolute right-[8%] top-1/2 -translate-y-1/2 rotate-45 w-[340px] h-[340px] opacity-10"
        style={{ border: "2px solid var(--gold)" }}
      />

      <div className="relative z-10 px-10 py-20 max-w-2xl">
        <div
          className="inline-block text-[#e8b84b] text-xs font-semibold tracking-[3px] uppercase px-3 py-1 mb-6"
          style={{ border: "1px solid rgba(232,184,75,0.4)" }}
        >
          {t("seasonBadge")}
        </div>

        <h1
          className="text-6xl md:text-7xl font-black uppercase leading-none tracking-wide mb-4"
          style={{ color: "var(--text-primary)" }}
        >
          {t("heroTitle1")} <br />
          <span className="text-[#e8b84b]">{t("heroTitle2")}</span> <br />
          {t("heroTitle3")}
        </h1>

        <p
          className="text-lg leading-relaxed mb-8"
          style={{ color: "var(--text-secondary)" }}
        >
          {t("heroSubtitle")}
        </p>

        <div className="flex gap-10">
          {[
            { num: stats.teams, label: t("teamsLabel") },
            { num: stats.completed, label: t("gamesPlayed") },
            { num: stats.upcoming, label: t("upcoming") },
          ].map(({ num, label }) => (
            <div key={label}>
              <div className="text-[#e8b84b] text-4xl font-black leading-none">
                {num}
              </div>
              <div
                className="text-xs font-semibold tracking-widest uppercase mt-1"
                style={{ color: "var(--text-muted)" }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
