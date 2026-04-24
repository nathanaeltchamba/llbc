"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Skeleton, SkeletonCircle } from "@/app/components/Skeleton";
import { useTranslation } from "@/app/components/LanguageProvider";

export default function TeamPage({ params }) {
  const { t } = useTranslation();
  const { slug } = use(params);

  const [team, setTeam] = useState(null);
  const [players, setPlayers] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    const [teamRes, playersRes, gamesRes] = await Promise.all([
      supabase.from("teams").select("*").eq("id", slug).single(),
      supabase
        .from("players")
        .select("*")
        .eq("team_id", slug)
        .order("jersey_number", { ascending: true, nullsFirst: false }),
      supabase
        .from("games")
        .select(
          "*, home_team:home_team_id(name, abbr), away_team:away_team_id(name, abbr)",
        )
        .or(`home_team_id.eq.${slug},away_team_id.eq.${slug}`)
        .order("game_date", { ascending: false }),
    ]);

    setTeam(teamRes.data);
    setPlayers(playersRes.data || []);
    setGames(gamesRes.data || []);
    setLoading(false);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const getRecord = () => {
    let w = 0,
      l = 0;
    games
      .filter((g) => g.status === "completed")
      .forEach((game) => {
        const isHome = game.home_team_id === team.id;
        const teamScore = isHome ? game.home_score : game.away_score;
        const oppScore = isHome ? game.away_score : game.home_score;
        if (teamScore > oppScore) w++;
        else l++;
      });
    return { w, l };
  };

  if (loading) {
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
            <Skeleton
              style={{ width: "120px", height: "12px", marginBottom: "24px" }}
            />
            <div className="flex items-center gap-6 mt-2">
              <SkeletonCircle size="80px" />
              <div className="flex-1">
                <Skeleton
                  style={{
                    width: "160px",
                    height: "12px",
                    marginBottom: "12px",
                  }}
                />
                <Skeleton style={{ width: "300px", height: "36px" }} />
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-10 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 flex flex-col gap-6">
            <div
              className="p-6"
              style={{
                background: "var(--card-bg)",
                border: "1px solid var(--card-border)",
              }}
            >
              <Skeleton
                style={{ width: "100px", height: "12px", marginBottom: "24px" }}
              />
              <div className="flex gap-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i}>
                    <Skeleton
                      style={{
                        width: "40px",
                        height: "36px",
                        marginBottom: "8px",
                      }}
                    />
                    <Skeleton style={{ width: "50px", height: "10px" }} />
                  </div>
                ))}
              </div>
            </div>

            <div
              className="p-6"
              style={{
                background: "var(--card-bg)",
                border: "1px solid var(--card-border)",
              }}
            >
              <Skeleton
                style={{ width: "80px", height: "12px", marginBottom: "24px" }}
              />
              <div className="space-y-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton style={{ width: "20px", height: "14px" }} />
                    <Skeleton style={{ width: "60%", height: "14px" }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div
              className="p-6"
              style={{
                background: "var(--card-bg)",
                border: "1px solid var(--card-border)",
              }}
            >
              <Skeleton
                style={{ width: "120px", height: "12px", marginBottom: "24px" }}
              />
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between pb-3"
                    style={{ borderBottom: "1px solid var(--border-color)" }}
                  >
                    <div className="flex items-center gap-4">
                      <Skeleton style={{ width: "50px", height: "12px" }} />
                      <Skeleton style={{ width: "160px", height: "14px" }} />
                    </div>
                    <Skeleton style={{ width: "60px", height: "20px" }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!team) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-[#e8b84b] text-6xl font-black mb-4">404</div>
          <div
            className="text-xl font-bold mb-6"
            style={{ color: "var(--text-primary)" }}
          >
            {t("teamNotFound")}
          </div>
          <Link
            href="/teams"
            className="text-[#8a9bb0] hover:text-[#e8b84b] text-sm tracking-widest uppercase transition-colors"
          >
            {t("backToTeams")}
          </Link>
        </div>
      </main>
    );
  }

  const { w, l } = getRecord();
  const totalGames = w + l;
  const pct =
    totalGames > 0 ? (w / totalGames).toFixed(3).replace(/^0/, "") : ".000";
  const seasonLabel = team.season === "Summer" ? t("summer") : t("fall");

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
          <Link
            href="/teams"
            className="text-[#8a9bb0] hover:text-[#e8b84b] text-xs tracking-widest uppercase transition-colors mb-6 inline-block"
          >
            {t("backToTeams")}
          </Link>
          <div className="flex items-center gap-6 mt-2">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center font-black text-xl text-[#0a1628] flex-shrink-0"
              style={{ background: team.color }}
            >
              {team.abbr}
            </div>
            <div>
              <div className="text-[#e8b84b] text-xs font-semibold tracking-[3px] uppercase mb-2">
                {team.league} · {seasonLabel} {t("season")}
              </div>
              <h1
                className="text-5xl font-black uppercase tracking-widest"
                style={{ color: "var(--text-primary)" }}
              >
                {team.name}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-10 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div
            className="p-6"
            style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
            }}
          >
            <div className="text-[#e8b84b] text-xs font-semibold tracking-widest uppercase mb-5">
              {t("seasonRecord")}
            </div>
            <div className="flex gap-6">
              <div>
                <div className="text-[#e8b84b] font-black text-4xl leading-none">
                  {w}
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
                  className="font-black text-4xl leading-none"
                  style={{ color: "var(--text-primary)" }}
                >
                  {l}
                </div>
                <div
                  className="text-xs tracking-widest uppercase mt-1"
                  style={{ color: "var(--text-muted)" }}
                >
                  {t("losses")}
                </div>
              </div>
              <div>
                <div className="text-[#e8b84b] font-black text-4xl leading-none">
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
          </div>

          <div
            className="p-6"
            style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
            }}
          >
            <div className="text-[#e8b84b] text-xs font-semibold tracking-widest uppercase mb-5">
              {t("roster")} ({players.length})
            </div>
            {players.length === 0 ? (
              <div
                className="text-sm italic"
                style={{ color: "var(--text-muted)" }}
              >
                {t("noPlayers")}
              </div>
            ) : (
              <ul className="space-y-3">
                {players.map((player) => (
                  <li
                    key={player.id}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span className="text-[#e8b84b] font-black text-xs w-5">
                      {player.jersey_number ?? "—"}
                    </span>
                    <span style={{ color: "var(--text-primary)" }}>
                      {player.name}
                    </span>
                    {player.position && (
                      <span
                        className="text-xs ml-auto"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {player.position}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div
            className="p-6"
            style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
            }}
          >
            <div className="text-[#e8b84b] text-xs font-semibold tracking-widest uppercase mb-5">
              {t("gameSchedule")}
            </div>
            {games.length === 0 ? (
              <div
                className="text-sm italic"
                style={{ color: "var(--text-muted)" }}
              >
                {t("noGamesScheduled")}
              </div>
            ) : (
              <div className="space-y-3">
                {games.map((game) => {
                  const isHome = game.home_team_id === team.id;
                  const opponent = isHome ? game.away_team : game.home_team;
                  const teamScore = isHome ? game.home_score : game.away_score;
                  const oppScore = isHome ? game.away_score : game.home_score;
                  const result =
                    game.status === "completed"
                      ? teamScore > oppScore
                        ? "W"
                        : "L"
                      : null;

                  return (
                    <div
                      key={game.id}
                      className="flex items-center justify-between pb-3 last:pb-0"
                      style={{ borderBottom: "1px solid var(--border-color)" }}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="text-xs tracking-widest uppercase w-14"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {formatDate(game.game_date)}
                        </div>
                        <div
                          className="text-sm font-semibold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {isHome ? t("vs") : "@"} {opponent?.name || "TBD"}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {result ? (
                          <>
                            <span
                              className="text-sm"
                              style={{ color: "var(--text-muted)" }}
                            >
                              {teamScore}-{oppScore}
                            </span>
                            <span
                              className={`text-xs font-black tracking-widest px-2 py-1 ${
                                result === "W"
                                  ? "bg-green-400 text-[#0a1628]"
                                  : "bg-red-500 text-white"
                              }`}
                            >
                              {result}
                            </span>
                          </>
                        ) : (
                          <span className="text-[#e8b84b] text-xs font-semibold tracking-widest uppercase">
                            {t("upcoming")}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
