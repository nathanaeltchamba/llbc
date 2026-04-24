"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function GameRow({ game, onEdit, onDelete, onComplete }) {
  const [showQuickScore, setShowQuickScore] = useState(false);
  const [awayScore, setAwayScore] = useState("");
  const [homeScore, setHomeScore] = useState("");
  const [saving, setSaving] = useState(false);

  const handleQuickComplete = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from("games")
      .update({
        status: "completed",
        away_score: parseInt(awayScore),
        home_score: parseInt(homeScore),
      })
      .eq("id", game.id);

    setSaving(false);
    if (error) {
      alert("Error: " + error.message);
      return;
    }
    setShowQuickScore(false);
    onComplete();
  };

  return (
    <div
      className="p-4"
      style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}
    >
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="text-xs font-semibold tracking-widest uppercase w-24" style={{ color: "var(--text-muted)" }}>
            {game.game_date}
            {game.game_time && <div>{game.game_time}</div>}
          </div>
          <div className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
            {game.away_team?.name || "?"} @ {game.home_team?.name || "?"}
          </div>
          {game.status === "completed" && (
            <div className="text-[#e8b84b] font-black text-lg">
              {game.away_score} – {game.home_score}
            </div>
          )}
          <span
            className="text-xs font-semibold tracking-widest uppercase px-2 py-1"
            style={{
              background: game.status === "upcoming" ? "rgba(232,184,75,0.15)" : "rgba(74,222,128,0.15)",
              color: game.status === "upcoming" ? "#e8b84b" : "#4ade80",
            }}
          >
            {game.status}
          </span>
        </div>

        <div className="flex gap-2 items-center">
          {game.status === "upcoming" && !showQuickScore && (
            <button
              onClick={() => setShowQuickScore(true)}
              className="text-xs font-bold tracking-widest uppercase px-3 py-2 bg-green-500 text-white hover:bg-green-400 transition-colors cursor-pointer rounded"
            >
              ✓ Mark Complete
            </button>
          )}
          <button
            onClick={() => onEdit(game)}
            className="text-xs font-semibold tracking-widest uppercase px-3 py-2 hover:text-[#e8b84b] transition-colors cursor-pointer"
            style={{ color: "var(--text-secondary)" }}
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(game.id)}
            className="text-xs font-semibold tracking-widest uppercase px-3 py-2 text-red-500 hover:text-red-400 transition-colors cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Inline Quick Score Form */}
      {showQuickScore && (
        <form
          onSubmit={handleQuickComplete}
          className="mt-4 pt-4 flex flex-wrap items-end gap-3"
          style={{ borderTop: "1px solid var(--border-color)" }}
        >
          <div>
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: "var(--text-secondary)" }}>
              {game.away_team?.name} (Away)
            </label>
            <input
              type="number"
              min="0"
              required
              autoFocus
              value={awayScore}
              onChange={(e) => setAwayScore(e.target.value)}
              className="w-24 px-3 py-2 text-sm focus:outline-none focus:border-[#e8b84b]"
              style={{
                background: "var(--bg-primary)",
                border: "1px solid var(--border-color)",
                color: "var(--text-primary)",
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: "var(--text-secondary)" }}>
              {game.home_team?.name} (Home)
            </label>
            <input
              type="number"
              min="0"
              required
              value={homeScore}
              onChange={(e) => setHomeScore(e.target.value)}
              className="w-24 px-3 py-2 text-sm focus:outline-none focus:border-[#e8b84b]"
              style={{
                background: "var(--bg-primary)",
                border: "1px solid var(--border-color)",
                color: "var(--text-primary)",
              }}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-[#e8b84b] text-[#0a1628] uppercase text-xs font-bold tracking-wide px-4 py-2 rounded-full hover:bg-[#f5d07a] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving..." : "Save Score"}
          </button>
          <button
            type="button"
            onClick={() => setShowQuickScore(false)}
            className="text-xs font-semibold tracking-widest uppercase px-3 py-2 hover:text-[#e8b84b] transition-colors cursor-pointer"
            style={{ color: "var(--text-secondary)" }}
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}