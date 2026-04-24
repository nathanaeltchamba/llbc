"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import ConfirmModal from "@/app/components/ConfirmModal";

export default function AdminRosterPage({ params }) {
  const { id } = use(params);

  const [team, setTeam] = useState(null);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    name: "",
    jersey_number: "",
    position: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [teamRes, playersRes] = await Promise.all([
      supabase.from("teams").select("*").eq("id", id).single(),
      supabase
        .from("players")
        .select("*")
        .eq("team_id", id)
        .order("jersey_number", { ascending: true, nullsFirst: false }),
    ]);
    setTeam(teamRes.data);
    setPlayers(playersRes.data || []);
    setLoading(false);
  };

  const resetForm = () => {
    setForm({ name: "", jersey_number: "", position: "" });
    setEditingPlayer(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      team_id: id,
      name: form.name,
      jersey_number: form.jersey_number ? parseInt(form.jersey_number) : null,
      position: form.position || null,
    };

    const { error } = editingPlayer
      ? await supabase
          .from("players")
          .update(payload)
          .eq("id", editingPlayer.id)
      : await supabase.from("players").insert(payload);

    if (error) {
      alert("Error: " + error.message);
      return;
    }

    resetForm();
    loadData();
  };

  const handleEdit = (player) => {
    setForm({
      name: player.name,
      jersey_number: player.jersey_number ?? "",
      position: player.position || "",
    });
    setEditingPlayer(player);
    setShowForm(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await supabase
      .from("players")
      .delete()
      .eq("id", deleteTarget.id);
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

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div style={{ color: "var(--text-muted)" }}>Loading...</div>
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
            Team not found
          </div>
          <Link
            href="/admin/teams"
            className="text-[#e8b84b] hover:opacity-80 text-sm tracking-widest uppercase"
          >
            ← Back to Teams
          </Link>
        </div>
      </main>
    );
  }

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
            href="/admin/teams"
            className="text-[#8a9bb0] hover:text-[#e8b84b] text-xs tracking-widest uppercase transition-colors inline-block mb-4"
          >
            ← Back to Teams
          </Link>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center font-black text-[#0a1628] flex-shrink-0"
                style={{ background: team.color }}
              >
                {team.abbr}
              </div>
              <div>
                <div className="text-[#e8b84b] text-xs font-semibold tracking-[3px] uppercase mb-1">
                  {team.league} · {team.season} · Roster
                </div>
                <h1
                  className="text-4xl font-black uppercase tracking-widest"
                  style={{ color: "var(--text-primary)" }}
                >
                  {team.name}
                </h1>
              </div>
            </div>

            <button
              onClick={() => {
                resetForm();
                setShowForm(!showForm);
              }}
              className="bg-[#e8b84b] text-[#0a1628] uppercase text-sm font-bold tracking-wide px-5 py-2 rounded-full hover:bg-[#f5d07a] transition-colors cursor-pointer"
            >
              {showForm ? "Cancel" : "+ Add Player"}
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
              {editingPlayer ? "Edit Player" : "Add New Player"}
            </h2>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              {/* Name */}
              <div className="md:col-span-3">
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Player Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                />
              </div>

              {/* Jersey */}
              <div>
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Jersey #
                </label>
                <input
                  type="number"
                  min="0"
                  max="99"
                  value={form.jersey_number}
                  onChange={(e) =>
                    setForm({ ...form, jersey_number: e.target.value })
                  }
                  placeholder="Optional"
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                />
              </div>

              {/* Position */}
              <div className="md:col-span-2">
                <label
                  className="block text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Position
                </label>
                <select
                  value={form.position}
                  onChange={(e) =>
                    setForm({ ...form, position: e.target.value })
                  }
                  className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                  style={inputStyle}
                >
                  <option value="">— Select position (optional) —</option>
                  <option value="Pitcher">Pitcher</option>
                  <option value="Catcher">Catcher</option>
                  <option value="First Base">First Base</option>
                  <option value="Second Base">Second Base</option>
                  <option value="Third Base">Third Base</option>
                  <option value="Shortstop">Shortstop</option>
                  <option value="Left Field">Left Field</option>
                  <option value="Center Field">Center Field</option>
                  <option value="Right Field">Right Field</option>
                  <option value="Designated Hitter">Designated Hitter</option>
                  <option value="Utility">Utility</option>
                </select>
              </div>

              {/* Submit */}
              <div className="md:col-span-3 flex gap-3 mt-4">
                <button
                  type="submit"
                  className="bg-[#e8b84b] text-[#0a1628] uppercase text-sm font-bold tracking-wide px-6 py-3 rounded-full hover:bg-[#f5d07a] transition-colors cursor-pointer"
                >
                  {editingPlayer ? "Update Player" : "Save Player"}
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

        {/* Roster List */}
        <div>
          <h2
            className="text-lg font-black uppercase tracking-wide mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            Roster ({players.length} player{players.length !== 1 ? "s" : ""})
          </h2>

          {players.length === 0 ? (
            <div
              className="text-center py-12"
              style={{ color: "var(--text-muted)" }}
            >
              No players on this roster yet. Click "+ Add Player" to start.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {players.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between p-4"
                  style={{
                    background: "var(--card-bg)",
                    border: "1px solid var(--card-border)",
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0"
                      style={{
                        background: "var(--bg-primary)",
                        color: "var(--text-primary)",
                        border: "1px solid var(--border-color)",
                      }}
                    >
                      {player.jersey_number ?? "—"}
                    </div>
                    <div>
                      <div
                        className="font-bold text-sm"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {player.name}
                      </div>
                      {player.position && (
                        <div
                          className="text-xs tracking-widest uppercase mt-1"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {player.position}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(player)}
                      className="text-xs font-semibold tracking-widest uppercase px-3 py-2 hover:text-[#e8b84b] transition-colors cursor-pointer"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(player)}
                      className="text-xs font-semibold tracking-widest uppercase px-3 py-2 text-red-500 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove Player?"
        message={`Are you sure you want to remove "${deleteTarget?.name}" from the roster?`}
        confirmText="Remove Player"
      />
    </main>
  );
}
