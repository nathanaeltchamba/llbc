"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "./Skeleton";
import { useTranslation } from "./LanguageProvider";

export default function Schedule() {
  const { t } = useTranslation();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("allGames");

  const tabs = [
    { key: "allGames", label: t("allGames") },
    { key: "upcomingTab", label: t("upcomingTab") },
    { key: "completed", label: t("completed") },
  ];

  useEffect(() => {
    loadGames();
  }, []);

  const loadGames = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("games")
      .select(
        "*, home_team:home_team_id(name, abbr, color), away_team:away_team_id(name, abbr, color)",
      )
      .order("game_date", { ascending: false });

    setGames(data || []);
    setLoading(false);
  };

  const filteredGames = games.filter((game) => {
    if (activeTab === "allGames") return true;
    if (activeTab === "upcomingTab") return game.status === "upcoming";
    if (activeTab === "completed") return game.status === "completed";
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    const [h, m] = timeStr.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${m} ${ampm}`;
  };

  return (
    <section className="max-w-6xl mx-auto px-10 py-16">
      <div className="flex items-baseline gap-4 mb-8">
        <h2
          className="text-4xl font-black uppercase tracking-widest"
          style={{ color: "var(--text-primary)" }}
        >
          {t("scheduleScores")}
        </h2>
        <div
          className="flex-1 h-px opacity-20"
          style={{ background: "var(--gold)" }}
        />
      </div>

      {/* Filter Tabs */}
      <div
        className="flex gap-0 mb-8"
        style={{ borderBottom: "2px solid var(--border-color)" }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="cursor-pointer px-5 py-3 text-xs font-semibold tracking-widest uppercase transition-colors"
            style={{
              color: activeTab === tab.key ? "#e8b84b" : "var(--text-muted)",
              borderBottom:
                activeTab === tab.key
                  ? "2px solid #e8b84b"
                  : "2px solid transparent",
              marginBottom: "-2px",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="p-5"
              style={{
                background: "var(--card-bg)",
                border: "1px solid var(--card-border)",
                borderLeft: "4px solid var(--border-color)",
              }}
            >
              <Skeleton
                style={{ width: "100px", height: "12px", marginBottom: "16px" }}
              />
              <div className="flex items-center justify-between gap-2">
                <Skeleton style={{ width: "80px", height: "16px" }} />
                <Skeleton style={{ width: "40px", height: "24px" }} />
                <Skeleton style={{ width: "80px", height: "16px" }} />
              </div>
              <Skeleton
                style={{ width: "140px", height: "12px", marginTop: "16px" }}
              />
            </div>
          ))}
        </div>
      ) : filteredGames.length === 0 ? (
        <div
          className="text-center py-16 text-sm tracking-widest uppercase"
          style={{ color: "var(--text-muted)" }}
        >
          {t("noGamesFound")}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredGames.map((game) => {
            const awayWon =
              game.status === "completed" && game.away_score > game.home_score;
            const homeWon =
              game.status === "completed" && game.home_score > game.away_score;

            return (
              <div
                key={game.id}
                className="p-5 transition-all hover:-translate-y-0.5"
                style={{
                  background: "var(--card-bg)",
                  border: "1px solid var(--card-border)",
                  borderLeft: `4px solid ${
                    game.status === "upcoming" ? "#e8b84b" : "var(--text-muted)"
                  }`,
                }}
              >
                <div
                  className="text-xs font-semibold tracking-widest uppercase mb-3"
                  style={{ color: "var(--text-muted)" }}
                >
                  {formatDate(game.game_date)}
                  {game.status === "upcoming" &&
                    game.game_time &&
                    ` · ${formatTime(game.game_time)}`}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex-1 text-sm font-bold ${awayWon ? "text-[#e8b84b]" : ""}`}
                    style={!awayWon ? { color: "var(--text-primary)" } : {}}
                  >
                    {game.away_team?.name || "TBD"}
                  </div>

                  {game.status === "upcoming" ? (
                    <div className="text-[#e8b84b] font-black text-xl px-2">
                      {t("vs")}
                    </div>
                  ) : (
                    <div
                      className="flex items-center gap-1 font-black text-2xl px-2"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <span>{game.away_score}</span>
                      <span
                        className="text-base"
                        style={{ color: "var(--text-muted)" }}
                      >
                        –
                      </span>
                      <span>{game.home_score}</span>
                    </div>
                  )}

                  <div
                    className={`flex-1 text-sm font-bold text-right ${
                      homeWon ? "text-[#e8b84b]" : ""
                    }`}
                    style={!homeWon ? { color: "var(--text-primary)" } : {}}
                  >
                    {game.home_team?.name || "TBD"}
                  </div>
                </div>

                <div
                  className="text-xs italic mt-3"
                  style={{ color: "var(--text-muted)" }}
                >
                  {game.venue && `📍 ${game.venue}`}
                  {game.status === "completed" && ` — ${t("final")}`}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
