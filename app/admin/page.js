"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ teams: 0, games: 0, upcoming: 0 });

  useEffect(() => {
    loadUser();
    loadStats();
  }, []);

  const loadUser = async () => {
    const { data } = await supabase.auth.getUser();
    setUser(data.user);
  };

  const loadStats = async () => {
    const [teamsRes, gamesRes, upcomingRes] = await Promise.all([
      supabase.from("teams").select("id", { count: "exact", head: true }),
      supabase.from("games").select("id", { count: "exact", head: true }),
      supabase.from("games").select("id", { count: "exact", head: true }).eq("status", "upcoming"),
    ]);

    setStats({
      teams: teamsRes.count || 0,
      games: gamesRes.count || 0,
      upcoming: upcomingRes.count || 0,
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const cards = [
    {
      title: "Manage Teams",
      desc: "Add, edit, or remove teams and rosters",
      href: "/admin/teams",
      icon: "👥",
    },
    {
      title: "Manage Games",
      desc: "Schedule games and enter scores",
      href: "/admin/games",
      icon: "⚾",
    },
    {
      title: "View Site",
      desc: "See the public-facing website",
      href: "/",
      icon: "🌐",
    },
  ];

  return (
    <main className="min-h-screen">
      {/* Header */}
      <div
        className="border-b px-10 py-8"
        style={{
          background: "var(--bg-secondary)",
          borderColor: "var(--border-color)",
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <div className="text-[#e8b84b] text-xs font-semibold tracking-[3px] uppercase mb-2">
              Admin Dashboard
            </div>
            <h1
              className="text-4xl font-black uppercase tracking-widest"
              style={{ color: "var(--text-primary)" }}
            >
              LLBC Control Center
            </h1>
            {user && (
              <p
                className="text-sm mt-2"
                style={{ color: "var(--text-muted)" }}
              >
                Signed in as {user.email}
              </p>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="border px-5 py-2 rounded-full text-xs font-semibold tracking-widest uppercase transition-colors hover:border-[#e8b84b] hover:text-[#e8b84b] cursor-pointer"
            style={{
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
            }}
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-10 py-12">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {[
            { num: stats.teams, label: "Total Teams" },
            { num: stats.games, label: "Total Games" },
            { num: stats.upcoming, label: "Upcoming Games" },
          ].map((s) => (
            <div
              key={s.label}
              className="p-6"
              style={{
                background: "var(--card-bg)",
                border: "1px solid var(--card-border)",
              }}
            >
              <div className="text-[#e8b84b] text-5xl font-black leading-none">
                {s.num}
              </div>
              <div
                className="text-xs font-semibold tracking-widest uppercase mt-3"
                style={{ color: "var(--text-muted)" }}
              >
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="p-6 hover:-translate-y-0.5 transition-all group block"
              style={{
                background: "var(--card-bg)",
                border: "1px solid var(--card-border)",
              }}
            >
              <div className="text-4xl mb-4">{card.icon}</div>
              <div
                className="text-lg font-black uppercase tracking-wide group-hover:text-[#e8b84b] transition-colors"
                style={{ color: "var(--text-primary)" }}
              >
                {card.title}
              </div>
              <div
                className="text-sm mt-2"
                style={{ color: "var(--text-muted)" }}
              >
                {card.desc}
              </div>
              <div className="text-[#e8b84b] text-xs font-semibold tracking-widest uppercase mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                Go →
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}