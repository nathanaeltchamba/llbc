"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import GameRow from "@/app/components/GameRow";
import ConfirmModal from "@/app/components/ConfirmModal";

export default function AdminGamesPage() {
  const [games, setGames] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Form state
  const [form, setForm] = useState({
    game_date: "",
    game_time: "",
    home_team_id: "",
    away_team_id: "",
    venue: "",
    season: "Summer",
    league: "League 1",
    home_score: "",
    away_score: "",
    status: "upcoming",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [gamesRes, teamsRes] = await Promise.all([
      supabase
        .from("games")
        .select("*, home_team:home_team_id(name, abbr), away_team:away_team_id(name, abbr)")
        .order("game_date", { ascending: false }),
      supabase.from("teams").select("*").order("name"),
    ]);

    setGames(gamesRes.data || []);
    setTeams(teamsRes.data || []);
    setLoading(false);
  };

  const resetForm = () => {
    setForm({
      game_date: "",
      game_time: "",
      home_team_id: "",
      away_team_id: "",
      venue: "",
      season: "Summer",
      league: "League 1",
      home_score: "",
      away_score: "",
      status: "upcoming",
    });
    setEditingGame(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.home_team_id === form.away_team_id) {
      alert("Home and away teams must be different");
      return;
    }

    const payload = {
      game_date: form.game_date,
      game_time: form.game_time || null,
      home_team_id: form.home_team_id,
      away_team_id: form.away_team_id,
      venue: form.venue,
      season: form.season,
      league: form.league,
      status: form.status,
      home_score: form.status === "completed" ? parseInt(form.home_score) : null,
      away_score: form.status === "completed" ? parseInt(form.away_score) : null,
    };

    const { error } = editingGame
      ? await supabase.from("games").update(payload).eq("id", editingGame.id)
      : await supabase.from("games").insert(payload);

    if (error) {
      alert("Error: " + error.message);
      return;
    }

    resetForm();
    loadData();
  };

  const handleEdit = (game) => {
    setForm({
      game_date: game.game_date,
      game_time: game.game_time || "",
      home_team_id: game.home_team_id,
      away_team_id: game.away_team_id,
      venue: game.venue || "",
      season: game.season,
      league: game.league,
      home_score: game.home_score ?? "",
      away_score: game.away_score ?? "",
      status: game.status,
    });
    setEditingGame(game);
    setShowForm(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await supabase
      .from("games")
      .delete()
      .eq("id", deleteTarget);
    if (error) {
      alert("Error: " + error.message);
      return;
    }
    setDeleteTarget(null);
    loadData();
  };

  const inputStyle = {
    background: "var(--bg-primary)",
    border: "1px solid var(--border-color)",
    color: "var(--text-primary)",
  };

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
        <div className="max-w-6xl mx-auto">
          <Link
            href="/admin"
            className="text-[#8a9bb0] hover:text-[#e8b84b] text-xs tracking-widest uppercase transition-colors inline-block mb-4"
          >
            ← Back to Dashboard
          </Link>
          <div className="flex items-center justify-between">
            <h1
              className="text-4xl font-black uppercase tracking-widest"
              style={{ color: "var(--text-primary)" }}
            >
              Manage Games
            </h1>
            <button
              onClick={() => {
                resetForm();
                setShowForm(!showForm);
              }}
              className="bg-[#e8b84b] text-[#0a1628] uppercase text-sm font-bold tracking-wide px-5 py-2 rounded-full hover:bg-[#f5d07a] transition-colors cursor-pointer"
            >
              {showForm ? "Cancel" : "+ Add Game"}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-10 py-10">
        {/* Form */}
        {showForm && (
          <div
            className="p-6 mb-10"
            style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
            }}
          >
            <h2
              className="text-lg font-black uppercase tracking-wide mb-6"
              style={{ color: "var(--text-primary)" }}
            >
              {editingGame ? "Edit Game" : "Schedule New Game"}
            </h2>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {/* Date */}
              <div>
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={form.game_date}
                  onChange={(e) =>
                    setForm({ ...form, game_date: e.target.value })
                  }
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                />
              </div>

              {/* Time */}
              <div>
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Time
                </label>
                <input
                  type="time"
                  value={form.game_time}
                  onChange={(e) =>
                    setForm({ ...form, game_time: e.target.value })
                  }
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                />
              </div>

              {/* Away Team */}
              <div>
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Away Team
                </label>
                <select
                  required
                  value={form.away_team_id}
                  onChange={(e) =>
                    setForm({ ...form, away_team_id: e.target.value })
                  }
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                >
                  <option value="">Select team...</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Home Team */}
              <div>
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Home Team
                </label>
                <select
                  required
                  value={form.home_team_id}
                  onChange={(e) =>
                    setForm({ ...form, home_team_id: e.target.value })
                  }
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                >
                  <option value="">Select team...</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Venue */}
              <div className="md:col-span-2">
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Venue
                </label>
                <input
                  type="text"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="e.g. Riverside Community Park"
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                />
              </div>

              {/* Season */}
              <div>
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Season
                </label>
                <select
                  value={form.season}
                  onChange={(e) => setForm({ ...form, season: e.target.value })}
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                >
                  <option value="Summer">Summer</option>
                  <option value="Fall">Fall</option>
                </select>
              </div>

              {/* League */}
              <div>
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  League
                </label>
                <select
                  value={form.league}
                  onChange={(e) => setForm({ ...form, league: e.target.value })}
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                >
                  <option value="League 1">League 1</option>
                  <option value="League 2">League 2</option>
                  <option value="League 3">League 3</option>
                </select>
              </div>

              {/* Status */}
              <div className="md:col-span-2">
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Status
                </label>
                <div className="flex gap-2">
                  {["upcoming", "completed"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setForm({ ...form, status: s })}
                      className="cursor-pointer px-4 py-2 text-xs font-semibold tracking-widest uppercase transition-colors"
                      style={{
                        background:
                          form.status === s ? "#e8b84b" : "var(--bg-primary)",
                        color:
                          form.status === s
                            ? "#0a1628"
                            : "var(--text-secondary)",
                        border: "1px solid var(--border-color)",
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scores (only show if completed) */}
              {form.status === "completed" && (
                <>
                  <div>
                    <label
                      className="block text-xs font-semibold tracking-widest uppercase mb-2"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Away Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.away_score}
                      onChange={(e) =>
                        setForm({ ...form, away_score: e.target.value })
                      }
                      className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      className="block text-xs font-semibold tracking-widest uppercase mb-2"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Home Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.home_score}
                      onChange={(e) =>
                        setForm({ ...form, home_score: e.target.value })
                      }
                      className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                      style={inputStyle}
                    />
                  </div>
                </>
              )}

              {/* Submit */}
              <div className="md:col-span-2 flex gap-3 mt-4">
                <button
                  type="submit"
                  className="bg-[#e8b84b] text-[#0a1628] uppercase text-sm font-bold tracking-wide px-6 py-3 rounded-full hover:bg-[#f5d07a] transition-colors cursor-pointer"
                >
                  {editingGame ? "Update Game" : "Save Game"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="border px-6 py-3 rounded-full text-xs font-semibold tracking-widest uppercase transition-colors hover:border-[#e8b84b] cursor-pointer"
                  style={{
                    borderColor: "var(--border-color)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Games List */}
        <div>
          <h2
            className="text-lg font-black uppercase tracking-wide mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            All Games ({games.length})
          </h2>

          {loading ? (
            <div
              className="text-center py-12"
              style={{ color: "var(--text-muted)" }}
            >
              Loading...
            </div>
          ) : games.length === 0 ? (
            <div
              className="text-center py-12"
              style={{ color: "var(--text-muted)" }}
            >
              No games yet. Click "+ Add Game" to schedule one.
            </div>
          ) : (
            <div className="space-y-3">
              {games.map((game) => (
                <GameRow
                  key={game.id}
                  game={game}
                  onEdit={handleEdit}
                  onDelete={(id) => setDeleteTarget(id)}
                  onComplete={loadData}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Game?"
        message="Are you sure you want to delete this game? This cannot be undone."
        confirmText="Delete Game"
      />
    </main>
  );
}