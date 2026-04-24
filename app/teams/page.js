"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Skeleton, SkeletonCircle } from "../components/Skeleton";
import { useTranslation } from "../components/LanguageProvider";

export default function TeamsPage() {
  const { t } = useTranslation();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeLeague, setActiveLeague] = useState("All");
  const [activeSeason, setActiveSeason] = useState("All");

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    setLoading(true);

    const [teamsRes, gamesRes] = await Promise.all([
      supabase.from("teams").select("*").order("name"),
      supabase.from("games").select("*").eq("status", "completed"),
    ]);

    const games = gamesRes.data || [];

    const teamsWithRecords = (teamsRes.data || []).map((team) => {
      let w = 0,
        l = 0;
      games.forEach((game) => {
        const isHome = game.home_team_id === team.id;
        const isAway = game.away_team_id === team.id;
        if (!isHome && !isAway) return;
        const teamScore = isHome ? game.home_score : game.away_score;
        const oppScore = isHome ? game.away_score : game.home_score;
        if (teamScore > oppScore) w++;
        else l++;
      });
      return { ...team, w, l };
    });

    setTeams(teamsWithRecords);
    setLoading(false);
  };

  const filtered = teams.filter((team) => {
    const matchesSearch = team.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesLeague =
      activeLeague === "All" || team.league === activeLeague;
    const matchesSeason =
      activeSeason === "All" || team.season === activeSeason;
    return matchesSearch && matchesLeague && matchesSeason;
  });

  // Season filters with translations
  const seasonFilters = [
    { key: "All", label: t("all") },
    { key: "Summer", label: t("summer") },
    { key: "Fall", label: t("fall") },
  ];

  const leagueFilters = [
    { key: "All", label: t("all") },
    { key: "League 1", label: "League 1" },
    { key: "League 2", label: "League 2" },
    { key: "League 3", label: "League 3" },
  ];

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
            {t("teams")}
          </h1>
          <p className="mt-3 text-lg" style={{ color: "var(--text-muted)" }}>
            {t("browseTeams")}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-10 py-10">
        {/* Search + Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b] transition-colors w-full md:w-72"
            style={{
              background: "var(--card-bg)",
              border: "1px solid var(--border-color)",
              color: "var(--text-primary)",
            }}
          />

          <div
            className="flex gap-0"
            style={{ border: "1px solid var(--border-color)" }}
          >
            {leagueFilters.map((league) => (
              <button
                key={league.key}
                onClick={() => setActiveLeague(league.key)}
                className="cursor-pointer px-4 py-3 text-xs font-semibold tracking-widest uppercase transition-colors"
                style={{
                  background:
                    activeLeague === league.key ? "#e8b84b" : "transparent",
                  color:
                    activeLeague === league.key
                      ? "#0a1628"
                      : "var(--text-muted)",
                }}
              >
                {league.label}
              </button>
            ))}
          </div>

          <div
            className="flex gap-0"
            style={{ border: "1px solid var(--border-color)" }}
          >
            {seasonFilters.map((season) => (
              <button
                key={season.key}
                onClick={() => setActiveSeason(season.key)}
                className="cursor-pointer px-4 py-3 text-xs font-semibold tracking-widest uppercase transition-colors"
                style={{
                  background:
                    activeSeason === season.key ? "#e8b84b" : "transparent",
                  color:
                    activeSeason === season.key
                      ? "#0a1628"
                      : "var(--text-muted)",
                }}
              >
                {season.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className="text-xs tracking-widest uppercase mb-6"
          style={{ color: "var(--text-muted)" }}
        >
          {loading
            ? t("loadingTeams")
            : `${filtered.length} ${filtered.length !== 1 ? t("teamsFound") : t("teamFound")}`}
        </div>

        {/* Teams Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="p-6"
                style={{
                  background: "var(--card-bg)",
                  border: "1px solid var(--card-border)",
                  borderTop: "4px solid var(--border-color)",
                }}
              >
                <div className="flex items-center gap-4 mb-5">
                  <SkeletonCircle size="48px" />
                  <div className="flex-1">
                    <Skeleton
                      style={{
                        width: "80%",
                        height: "16px",
                        marginBottom: "8px",
                      }}
                    />
                    <Skeleton style={{ width: "60%", height: "10px" }} />
                  </div>
                </div>
                <div
                  className="h-px opacity-10 mb-4"
                  style={{ background: "var(--text-primary)" }}
                />
                <div className="flex gap-6">
                  {[...Array(3)].map((_, j) => (
                    <div key={j}>
                      <Skeleton
                        style={{
                          width: "30px",
                          height: "28px",
                          marginBottom: "4px",
                        }}
                      />
                      <Skeleton style={{ width: "40px", height: "10px" }} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((team) => {
              const pct =
                team.w + team.l > 0
                  ? (team.w / (team.w + team.l)).toFixed(3).replace(/^0/, "")
                  : ".000";

              // Translate the season text displayed on card
              const seasonLabel =
                team.season === "Summer" ? t("summer") : t("fall");

              return (
                <Link
                  key={team.id}
                  href={`/teams/${team.id}`}
                  className="p-6 hover:-translate-y-0.5 transition-all group block"
                  style={{
                    background: "var(--card-bg)",
                    border: "1px solid var(--card-border)",
                    borderTop: `4px solid ${team.color}`,
                  }}
                >
                  <div className="flex items-center gap-4 mb-5">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center font-black text-sm text-[#0a1628] flex-shrink-0"
                      style={{ background: team.color }}
                    >
                      {team.abbr}
                    </div>
                    <div>
                      <div
                        className="font-black text-base leading-tight group-hover:text-[#e8b84b] transition-colors"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {team.name}
                      </div>
                      <div
                        className="text-xs tracking-widest uppercase mt-1"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {team.league} · {seasonLabel}
                      </div>
                    </div>
                  </div>

                  <div
                    className="h-px opacity-10 mb-4"
                    style={{ background: "var(--text-primary)" }}
                  />
                  <div className="flex gap-6">
                    <div>
                      <div className="text-[#e8b84b] font-black text-2xl leading-none">
                        {team.w}
                      </div>
                      <div
                        className="text-xs tracking-widest uppercase mt-1"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {t("wins")}
                      </div>
                    </div>
                    <div>
                      <div
                        className="font-black text-2xl leading-none"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {team.l}
                      </div>
                      <div
                        className="text-xs tracking-widest uppercase mt-1"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {t("losses")}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#e8b84b] font-black text-2xl leading-none">
                        {pct}
                      </div>
                      <div
                        className="text-xs tracking-widest uppercase mt-1"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {t("pct")}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 text-[#e8b84b] text-xs font-semibold tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                    {t("viewTeam")}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div
            className="text-center py-16 text-sm tracking-widest uppercase"
            style={{ color: "var(--text-muted)" }}
          >
            {t("noTeamsFilter")}
          </div>
        )}
      </div>
    </main>
  );
}
