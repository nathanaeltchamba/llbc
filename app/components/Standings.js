"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Skeleton, SkeletonCircle } from "./Skeleton";
import { useTranslation } from "./LanguageProvider";

export default function Standings() {
  const { t } = useTranslation();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStandings();
  }, []);

  const loadStandings = async () => {
    setLoading(true);

    const { data: teamsData } = await supabase.from("teams").select("*");
    const { data: gamesData } = await supabase
      .from("games")
      .select("*")
      .eq("status", "completed");

    if (!teamsData) {
      setTeams([]);
      setLoading(false);
      return;
    }

    const standings = teamsData.map((team) => {
      const teamGames = (gamesData || []).filter(
        (g) => g.home_team_id === team.id || g.away_team_id === team.id,
      );

      let w = 0,
        l = 0,
        rs = 0,
        ra = 0;
      const results = [];

      const sortedGames = [...teamGames].sort(
        (a, b) => new Date(a.game_date) - new Date(b.game_date),
      );

      sortedGames.forEach((game) => {
        const isHome = game.home_team_id === team.id;
        const teamScore = isHome ? game.home_score : game.away_score;
        const oppScore = isHome ? game.away_score : game.home_score;

        rs += teamScore;
        ra += oppScore;

        if (teamScore > oppScore) {
          w++;
          results.push("W");
        } else {
          l++;
          results.push("L");
        }
      });

      let streak = "—";
      if (results.length > 0) {
        const last = results[results.length - 1];
        let count = 1;
        for (let i = results.length - 2; i >= 0; i--) {
          if (results[i] === last) count++;
          else break;
        }
        streak = `${last}${count}`;
      }

      const totalGames = w + l;
      const pct = totalGames > 0 ? w / totalGames : 0;

      return {
        ...team,
        w,
        l,
        rs,
        ra,
        pct: pct.toFixed(3).replace(/^0/, ""),
        pctValue: pct,
        streak,
      };
    });

    standings.sort((a, b) => {
      if (b.pctValue !== a.pctValue) return b.pctValue - a.pctValue;
      return b.w - a.w;
    });

    const leaderWins = standings[0]?.w || 0;
    const leaderLosses = standings[0]?.l || 0;
    standings.forEach((team, i) => {
      if (i === 0) {
        team.gb = "—";
      } else {
        const gb = (leaderWins - team.w + (team.l - leaderLosses)) / 2;
        team.gb = gb === 0 ? "—" : gb.toFixed(1);
      }
    });

    setTeams(standings);
    setLoading(false);
  };

  return (
    <section className="max-w-6xl mx-auto px-10 py-16">
      <div className="flex items-baseline gap-4 mb-8">
        <h2
          className="text-4xl font-black uppercase tracking-widest"
          style={{ color: "var(--text-primary)" }}
        >
          {t("leagueStandings")}
        </h2>
        <div
          className="flex-1 h-px opacity-20"
          style={{ background: "var(--gold)" }}
        />
      </div>

      {loading ? (
        <div
          className="overflow-hidden"
          style={{ border: "1px solid var(--border-color)" }}
        >
          <table className="w-full border-collapse">
            <thead>
              <tr
                style={{
                  background: "var(--table-header-bg)",
                  borderBottom: "1px solid rgba(232,184,75,0.3)",
                }}
              >
                {["#", "Team", "W", "L", "PCT", "GB", "RS", "RA", "STRK"].map(
                  (h) => (
                    <th
                      key={h}
                      className={`py-3 px-4 text-[#e8b84b] text-xs font-semibold tracking-widest uppercase ${
                        h === "Team" ? "text-left" : "text-center"
                      }`}
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {[...Array(6)].map((_, i) => (
                <tr
                  key={i}
                  style={{ borderBottom: "1px solid var(--border-color)" }}
                >
                  <td className="py-4 px-4">
                    <Skeleton
                      style={{
                        width: "20px",
                        height: "16px",
                        margin: "0 auto",
                      }}
                    />
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <SkeletonCircle size="10px" />
                      <Skeleton style={{ width: "140px", height: "16px" }} />
                    </div>
                  </td>
                  {[...Array(7)].map((_, j) => (
                    <td key={j} className="py-4 px-4">
                      <Skeleton
                        style={{
                          width: "30px",
                          height: "16px",
                          margin: "0 auto",
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : teams.length === 0 ? (
        <div
          className="text-center py-16 text-sm tracking-widest uppercase"
          style={{ color: "var(--text-muted)" }}
        >
          {t("noTeams")}
        </div>
      ) : (
        <>
          <div
            className="overflow-hidden"
            style={{ border: "1px solid var(--border-color)" }}
          >
            <table className="w-full border-collapse">
              <thead>
                <tr
                  style={{
                    background: "var(--table-header-bg)",
                    borderBottom: "1px solid rgba(232,184,75,0.3)",
                  }}
                >
                  {["#", "Team", "W", "L", "PCT", "GB", "RS", "RA", "STRK"].map(
                    (h) => (
                      <th
                        key={h}
                        className={`py-3 px-4 text-[#e8b84b] text-xs font-semibold tracking-widest uppercase ${
                          h === "Team" ? "text-left" : "text-center"
                        }`}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {teams.map((team, i) => (
                  <tr
                    key={team.id}
                    className="transition-colors"
                    style={{ borderBottom: "1px solid var(--border-color)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        "var(--table-header-bg)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <td
                      className={`py-3 px-4 text-center font-black text-lg ${
                        i === 0 ? "text-[#e8b84b]" : ""
                      }`}
                      style={i !== 0 ? { color: "var(--text-muted)" } : {}}
                    >
                      {i + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ background: team.color }}
                        />
                        <span
                          className="font-semibold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {team.name}
                        </span>
                        <span
                          className="text-xs"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {team.abbr}
                        </span>
                      </div>
                    </td>
                    <td
                      className="py-3 px-4 text-center"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {team.w}
                    </td>
                    <td
                      className="py-3 px-4 text-center"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {team.l}
                    </td>
                    <td className="py-3 px-4 text-center text-[#e8b84b] font-semibold">
                      {team.pct}
                    </td>
                    <td
                      className={`py-3 px-4 text-center font-bold ${
                        team.gb === "—" ? "text-[#e8b84b]" : ""
                      }`}
                      style={
                        team.gb !== "—" ? { color: "var(--text-muted)" } : {}
                      }
                    >
                      {team.gb}
                    </td>
                    <td
                      className="py-3 px-4 text-center"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {team.rs}
                    </td>
                    <td
                      className="py-3 px-4 text-center"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {team.ra}
                    </td>
                    <td
                      className={`py-3 px-4 text-center font-bold ${
                        team.streak.startsWith("W")
                          ? "text-green-500"
                          : team.streak.startsWith("L")
                            ? "text-red-500"
                            : ""
                      }`}
                      style={
                        team.streak === "—"
                          ? { color: "var(--text-muted)" }
                          : {}
                      }
                    >
                      {team.streak}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div
            className="mt-4 p-4 flex flex-wrap gap-x-6 gap-y-2 text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            <span>
              <span className="text-[#e8b84b] font-bold">PCT</span> —{" "}
              {t("legendPCT")}
            </span>
            <span>
              <span className="text-[#e8b84b] font-bold">GB</span> —{" "}
              {t("legendGB")}
            </span>
            <span>
              <span className="text-[#e8b84b] font-bold">RS</span> —{" "}
              {t("legendRS")}
            </span>
            <span>
              <span className="text-[#e8b84b] font-bold">RA</span> —{" "}
              {t("legendRA")}
            </span>
            <span>
              <span className="text-[#e8b84b] font-bold">STRK</span> —{" "}
              {t("legendSTRK")}
            </span>
          </div>
        </>
      )}
    </section>
  );
}
