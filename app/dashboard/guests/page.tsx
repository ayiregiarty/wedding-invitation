"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";

interface GuestListItem {
  id: string;
  full_name: string;
  normalized_name: string;
  email: string | null;
  max_guests: number;
  created_at: string;
}

export default function GuestListManagementPage() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [guests, setGuests] = useState<GuestListItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Add form state
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newMaxGuests, setNewMaxGuests] = useState("2");

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editMaxGuests, setEditMaxGuests] = useState("1");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchGuests = useCallback(async (queryText = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (queryText.trim()) {
        params.set("q", queryText.trim());
      }
      const res = await fetch(`/api/guest-list?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch guest list.");
      setGuests(data.guests ?? []);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not load guests.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    supabaseBrowser.auth.getSession().then(({ data }) => {
      const userEmail = data.session?.user?.email ?? null;
      setSessionEmail(userEmail);
      setAuthLoading(false);
      if (userEmail) {
        fetchGuests();
      }
    });

    const { data: listener } = supabaseBrowser.auth.onAuthStateChange((_event, session) => {
      const userEmail = session?.user?.email ?? null;
      setSessionEmail(userEmail);
      if (userEmail) {
        fetchGuests();
      } else {
        setGuests([]);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [fetchGuests]);

  useEffect(() => {
    if (!sessionEmail) return;
    const timer = setTimeout(() => {
      fetchGuests(searchQuery);
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery, sessionEmail, fetchGuests]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const { error } = await supabaseBrowser.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    if (error) {
      setAuthError(error.message);
    }
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || submitting) return;

    setSubmitting(true);
    setNotice(null);

    try {
      const res = await fetch("/api/guest-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newName.trim(),
          email: newEmail.trim() || null,
          maxGuests: Number(newMaxGuests) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to add guest.");
      }

      setNewName("");
      setNewEmail("");
      setNewMaxGuests("2");
      setNotice({
        type: "success",
        text: `Added "${data.guest.full_name}" (${data.guest.max_guests} max pax) to the guest list.`,
      });
      await fetchGuests(searchQuery);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to add guest.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (guest: GuestListItem) => {
    setEditingId(guest.id);
    setEditName(guest.full_name);
    setEditEmail(guest.email ?? "");
    setEditMaxGuests(String(guest.max_guests));
    setConfirmDeleteId(null);
    setNotice(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditName("");
    setEditEmail("");
    setEditMaxGuests("1");
  };

  const handleSaveEdit = async (guestId: string) => {
    if (!editName.trim() || savingEdit) return;
    setSavingEdit(true);
    setNotice(null);

    try {
      const res = await fetch(`/api/guest-list/${guestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editName.trim(),
          email: editEmail.trim() || null,
          maxGuests: Number(editMaxGuests) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update guest.");
      }

      setEditingId(null);
      setNotice({
        type: "success",
        text: `Updated "${data.guest.full_name}".`,
      });
      await fetchGuests(searchQuery);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update guest.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteGuest = async (guestId: string, guestName: string) => {
    if (deletingId) return;
    setDeletingId(guestId);
    setNotice(null);

    try {
      const res = await fetch(`/api/guest-list/${guestId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete guest.");
      }

      setConfirmDeleteId(null);
      setNotice({
        type: "success",
        text: `Removed "${guestName}" from the guest list.`,
      });
      await fetchGuests(searchQuery);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to delete guest.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050911] text-white flex items-center justify-center p-6">
        <p className="text-xs tracking-[0.25em] uppercase text-white/60">
          Loading Guest List...
        </p>
      </div>
    );
  }

  if (!sessionEmail) {
    return (
      <div className="min-h-screen bg-[#050911] text-white flex items-center justify-center p-6">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-[#0b1628] border border-white/15 rounded-2xl p-6 space-y-4"
        >
          <div className="text-center space-y-1">
            <ShieldCheck className="w-7 h-7 text-white/80 mx-auto mb-2" />
            <p className="text-[10px] tracking-[0.3em] uppercase text-white/60">
              Eninta &amp; Lukas
            </p>
            <h1 className="font-serif-editorial text-2xl">Bride Guest List Login</h1>
          </div>

          {authError && (
            <div className="bg-red-500/15 border border-red-400/30 text-red-200 text-xs rounded-lg p-3">
              {authError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs text-white/70 block">Email</label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full bg-[#060d19] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/40"
              placeholder="bride@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-white/70 block">Password</label>
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full bg-[#060d19] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/40"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-white text-[#08101e] hover:bg-white/90 text-xs font-semibold uppercase tracking-[0.2em] py-3 rounded-lg transition cursor-pointer"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  const totalMaxPax = guests.reduce((sum, g) => sum + (g.max_guests || 1), 0);

  return (
    <div className="min-h-screen bg-[#050911] text-white p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-white/65 hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Dashboard
            </Link>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl">
              Fixed Guest List Manager
            </h1>
            <p className="text-xs text-white/50">
              Guests on this list get automatic RSVP confirmation &amp; QR passes · Signed in as{" "}
              {sessionEmail}
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchGuests(searchQuery)}
            className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/15 px-3.5 py-2 rounded-lg transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </header>

        {/* Notice Banner */}
        {notice && (
          <div
            className={`rounded-xl px-4 py-3 text-xs flex items-center justify-between border ${
              notice.type === "success"
                ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-100"
                : "bg-red-500/15 border-red-400/30 text-red-200"
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="opacity-70 hover:opacity-100 ml-4 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="bg-[#0b1628] border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-between text-white/60 text-xs mb-1">
              <span>Listed Invitations</span>
              <UserPlus className="w-4 h-4 text-sky-300" />
            </div>
            <p className="text-2xl font-semibold">{guests.length}</p>
          </div>

          <div className="bg-[#0b1628] border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-between text-white/60 text-xs mb-1">
              <span>Total Max Pax Capacity</span>
              <Users className="w-4 h-4 text-emerald-300" />
            </div>
            <p className="text-2xl font-semibold">{totalMaxPax}</p>
          </div>
        </div>

        {/* Add Guest Form */}
        <section className="bg-[#0b1628] border border-white/10 rounded-2xl p-5 space-y-4">
          <h2 className="font-serif-editorial text-xl">Add Guest to Fixed List</h2>

          <form
            onSubmit={handleAddGuest}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-5 space-y-1.5">
              <label className="text-xs text-white/70 block">Full Name *</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Nadia Putri"
                className="w-full bg-[#060d19] border border-white/15 focus:border-white/40 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 outline-none"
              />
            </div>

            <div className="sm:col-span-4 space-y-1.5">
              <label className="text-xs text-white/70 block">Email (Optional)</label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="nadia@example.com"
                className="w-full bg-[#060d19] border border-white/15 focus:border-white/40 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 outline-none"
              />
            </div>

            <div className="sm:col-span-1 space-y-1.5">
              <label className="text-xs text-white/70 block">Max Pax</label>
              <select
                value={newMaxGuests}
                onChange={(e) => setNewMaxGuests(e.target.value)}
                className="w-full bg-[#060d19] border border-white/15 focus:border-white/40 rounded-lg px-2.5 py-2.5 text-xs text-white outline-none"
              >
                {[1, 2].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-white text-[#08101e] hover:bg-white/90 disabled:opacity-50 text-xs font-semibold uppercase tracking-wider py-2.5 px-4 rounded-lg transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {submitting ? "Adding..." : "Add"}
              </button>
            </div>
          </form>
        </section>

        {/* Guest List Table / Cards */}
        <section className="bg-[#0b1628] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif-editorial text-xl">
              Guest List ({guests.length})
            </h2>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or email..."
                className="w-full bg-[#060d19] border border-white/15 focus:border-white/40 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder:text-white/35 outline-none"
              />
            </div>
          </div>

          {guests.length === 0 ? (
            <p className="text-xs text-white/60 py-8 text-center">
              {loading
                ? "Loading guests..."
                : searchQuery
                  ? "No guests match your search."
                  : "No guests added yet. Use the form above to add your first guest."}
            </p>
          ) : (
            <div className="divide-y divide-white/10 border border-white/10 rounded-xl overflow-hidden bg-[#07101f]">
              {guests.map((guest) => {
                const isEditing = editingId === guest.id;
                const isConfirmingDelete = confirmDeleteId === guest.id;

                return (
                  <div
                    key={guest.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    {isEditing ? (
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="sm:col-span-5 bg-[#050911] border border-white/25 rounded-lg px-3 py-2 text-xs text-white outline-none"
                          placeholder="Full name"
                        />
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="sm:col-span-4 bg-[#050911] border border-white/25 rounded-lg px-3 py-2 text-xs text-white outline-none"
                          placeholder="Email (optional)"
                        />
                        <select
                          value={editMaxGuests}
                          onChange={(e) => setEditMaxGuests(e.target.value)}
                          className="sm:col-span-1 bg-[#050911] border border-white/25 rounded-lg px-2 py-2 text-xs text-white outline-none"
                        >
                          {[1, 2].map((n) => (
                            <option key={n} value={n}>
                              {n} pax
                            </option>
                          ))}
                        </select>
                        <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(guest.id)}
                            className="inline-flex items-center gap-1 bg-emerald-400/20 hover:bg-emerald-400/30 text-emerald-200 border border-emerald-300/30 text-xs px-2.5 py-1.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="inline-flex items-center gap-1 bg-white/10 hover:bg-white/15 text-white/75 text-xs px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium text-white">{guest.full_name}</p>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-sky-400/15 text-sky-200 border border-sky-300/20">
                              Max {guest.max_guests} {guest.max_guests > 1 ? "pax" : "pax"}
                            </span>
                          </div>
                          <p className="text-xs text-white/55">
                            {guest.email || "No email set"} · key:{" "}
                            <span className="font-mono text-[11px]">{guest.normalized_name}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                disabled={deletingId === guest.id}
                                onClick={() => handleDeleteGuest(guest.id, guest.full_name)}
                                className="inline-flex items-center gap-1 bg-red-500/25 hover:bg-red-500/35 text-red-100 border border-red-400/40 text-xs px-3 py-1.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
                              >
                                {deletingId === guest.id ? "Deleting..." : "Confirm Delete"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-xs text-white/65 hover:text-white px-2.5 py-1.5 rounded-lg bg-white/5 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditing(guest)}
                                className="inline-flex items-center gap-1 text-xs bg-white/10 hover:bg-white/15 text-white px-3 py-1.5 rounded-lg transition cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(guest.id);
                                  setEditingId(null);
                                }}
                                className="inline-flex items-center gap-1 text-xs bg-red-500/15 hover:bg-red-500/25 text-red-200 border border-red-400/25 px-3 py-1.5 rounded-lg transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
