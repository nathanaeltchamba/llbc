"use client";


import ConfirmModal from "@/app/components/ConfirmModal";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminTeamsPage() {
    const [teams, setTeams] = useState([]);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTeam, setEditingTeam] = useState(null);

    const [form, setForm] = useState({
        name: "",
        abbr: "",
        color: "#e8b84b",
        league: "League 1",
        season: "Summer",
        manager_name: "",
        manager_email: "",
    });

    useEffect(() => {
        loadTeams();
    }, []);

    const loadTeams = async () => {
        setLoading(true);
        const { data } = await supabase
            .from("teams")
            .select("*, players(count)")
            .order("name");
        setTeams(data || []);
        setLoading(false);
    };

    const resetForm = () => {
        setForm({
            name: "",
            abbr: "",
            color: "#e8b84b",
            league: "League 1",
            season: "Summer",
            manager_name: "",
            manager_email: "",
        });
        setEditingTeam(null);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const { error } = editingTeam
            ? await supabase.from("teams").update(form).eq("id", editingTeam.id)
            : await supabase.from("teams").insert(form);

        if (error) {
            alert("Error: " + error.message);
            return;
        }

        resetForm();
        loadTeams();
    };

    const handleEdit = (team) => {
        setForm({
            name: team.name,
            abbr: team.abbr,
            color: team.color,
            league: team.league,
            season: team.season,
            manager_name: team.manager_name || "",
            manager_email: team.manager_email || "",
        });
        setEditingTeam(team);
        setShowForm(true);
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        const { error } = await supabase
            .from("teams")
            .delete()
            .eq("id", deleteTarget.id);
        if (error) {
            alert("Error: " + error.message);
            return;
        }
        setDeleteTarget(null);
        loadTeams();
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
                Manage Teams
              </h1>
              <button
                onClick={() => {
                  resetForm();
                  setShowForm(!showForm);
                }}
                className="bg-[#e8b84b] text-[#0a1628] uppercase text-sm font-bold tracking-wide px-5 py-2 rounded-full hover:bg-[#f5d07a] transition-colors cursor-pointer"
              >
                {showForm ? "Cancel" : "+ Add Team"}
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
                {editingTeam ? "Edit Team" : "Add New Team"}
              </h2>

              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {/* Name */}
                <div className="md:col-span-2">
                  <label
                    className="block text-xs font-semibold tracking-widest uppercase mb-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Team Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Riverside Rockets"
                    className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                    style={inputStyle}
                  />
                </div>

                {/* Abbr */}
                <div>
                  <label
                    className="block text-xs font-semibold tracking-widest uppercase mb-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Abbreviation
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    value={form.abbr}
                    onChange={(e) =>
                      setForm({ ...form, abbr: e.target.value.toUpperCase() })
                    }
                    placeholder="e.g. RVR"
                    className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                    style={inputStyle}
                  />
                </div>

                {/* Color */}
                <div>
                  <label
                    className="block text-xs font-semibold tracking-widest uppercase mb-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Team Color
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={form.color}
                      onChange={(e) =>
                        setForm({ ...form, color: e.target.value })
                      }
                      className="w-14 h-11 cursor-pointer"
                      style={{ border: "1px solid var(--border-color)" }}
                    />
                    <input
                      type="text"
                      value={form.color}
                      onChange={(e) =>
                        setForm({ ...form, color: e.target.value })
                      }
                      className="flex-1 px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                      style={inputStyle}
                    />
                  </div>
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
                    onChange={(e) =>
                      setForm({ ...form, league: e.target.value })
                    }
                    className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                    style={inputStyle}
                  >
                    <option value="League 1">League 1</option>
                    <option value="League 2">League 2</option>
                    <option value="League 3">League 3</option>
                  </select>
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
                    onChange={(e) =>
                      setForm({ ...form, season: e.target.value })
                    }
                    className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                    style={inputStyle}
                  >
                    <option value="Summer">Summer</option>
                    <option value="Fall">Fall</option>
                  </select>
                </div>

                {/* Manager */}
                <div>
                  <label
                    className="block text-xs font-semibold tracking-widest uppercase mb-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Manager Name
                  </label>
                  <input
                    type="text"
                    value={form.manager_name}
                    onChange={(e) =>
                      setForm({ ...form, manager_name: e.target.value })
                    }
                    className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                    style={inputStyle}
                  />
                </div>

                {/* Manager Email */}
                <div>
                  <label
                    className="block text-xs font-semibold tracking-widest uppercase mb-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Manager Email
                  </label>
                  <input
                    type="email"
                    value={form.manager_email}
                    onChange={(e) =>
                      setForm({ ...form, manager_email: e.target.value })
                    }
                    className="w-full px-4 py-3 text-sm focus:outline-none focus:border-[#e8b84b]"
                    style={inputStyle}
                  />
                </div>

                {/* Submit */}
                <div className="md:col-span-2 flex gap-3 mt-4">
                  <button
                    type="submit"
                    className="bg-[#e8b84b] text-[#0a1628] uppercase text-sm font-bold tracking-wide px-6 py-3 rounded-full hover:bg-[#f5d07a] transition-colors cursor-pointer"
                  >
                    {editingTeam ? "Update Team" : "Save Team"}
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

          {/* Teams List */}
          <div>
            <h2
              className="text-lg font-black uppercase tracking-wide mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              All Teams ({teams.length})
            </h2>

            {loading ? (
              <div
                className="text-center py-12"
                style={{ color: "var(--text-muted)" }}
              >
                Loading...
              </div>
            ) : teams.length === 0 ? (
              <div
                className="text-center py-12"
                style={{ color: "var(--text-muted)" }}
              >
                No teams yet. Click "+ Add Team" to create one.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {teams.map((team) => (
                  <div
                    key={team.id}
                    className="flex items-center justify-between p-4"
                    style={{
                      background: "var(--card-bg)",
                      border: "1px solid var(--card-border)",
                      borderLeft: `4px solid ${team.color}`,
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center font-black text-xs text-[#0a1628] flex-shrink-0"
                        style={{ background: team.color }}
                      >
                        {team.abbr}
                      </div>
                      <div>
                        <div
                          className="font-bold text-sm"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {team.name}
                        </div>
                        <div
                          className="text-xs tracking-widest uppercase mt-1"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {team.league} · {team.season} ·{" "}
                          {team.players[0]?.count || 0} players
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <Link
                        href={`/admin/teams/${team.id}`}
                        className="text-xs font-semibold tracking-widest uppercase px-3 py-2 text-[#e8b84b] hover:opacity-80 transition-opacity"
                      >
                        Roster
                      </Link>
                      <button
                        onClick={() => handleEdit(team)}
                        className="text-xs font-semibold tracking-widest uppercase px-3 py-2 hover:text-[#e8b84b] transition-colors cursor-pointer"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(team)}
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
          title="Delete Team?"
          message={`Are you sure you want to delete "${deleteTarget?.name}"? All players and games for this team will also be deleted. This cannot be undone.`}
          confirmText="Delete Team"
        />
      </main>
    );
}