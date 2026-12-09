"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Html5Qrcode } from "html5-qrcode";
import {
  Camera,
  CheckCircle2,
  Clock,
  Heart,
  Link,
  LogOut,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";

interface Reservation {
  id: string;
  guest_list_id: string | null;
  full_name: string;
  email: string;
  guests_count: number;
  attending: boolean;
  status: "pending_review" | "confirmed" | "declined" | "checked_in";
  qr_token: string | null;
  checked_in_at: string | null;
  created_at: string;
}

interface GreetingItem {
  id: string;
  reservation_id: string | null;
  name: string;
  relation: string;
  message: string;
  created_at: string;
}

interface ScanResult {
  valid: boolean;
  reason: string;
  message: string;
  reservation?: {
    full_name: string;
    guests_count: number;
    checked_in_at?: string | null;
  };
}

export default function WeddingDashboardPage() {
  const router = useRouter();
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [greetings, setGreetings] = useState<GreetingItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  // QR Scanner state
  const [isScanning, setIsScanning] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const startingRef = useRef(false);
  const lastScannedRef = useRef<{ token: string; at: number } | null>(null);

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load dashboard");
      const data = await res.json();
      setReservations(data.reservations ?? []);
      setGreetings(data.greetings ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    supabaseBrowser.auth.getSession().then(({ data }) => {
      const userEmail = data.session?.user?.email ?? null;
      setSessionEmail(userEmail);
      setAuthLoading(false);
      if (userEmail) {
        loadDashboardData();
      }
    });

    const { data: listener } = supabaseBrowser.auth.onAuthStateChange((_event, session) => {
      const userEmail = session?.user?.email ?? null;
      setSessionEmail(userEmail);
      if (userEmail) {
        loadDashboardData();
      } else {
        setReservations([]);
        setGreetings([]);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [loadDashboardData]);

  const stopScanner = useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    startingRef.current = false;

    if (!instance) return;

    try {
      if (instance.isScanning) {
        await instance.stop();
      }
    } catch {
      // Ignore stop errors if scanner already stopped
    }

    try {
      await instance.clear();
    } catch {
      // Ignore DOM cleanup errors if React already unmounted the node
    }
  }, []);

  const verifyQrToken = useCallback(
    async (rawToken: string, closeCameraOnResult = false) => {
      const token = rawToken.trim();
      if (!token || checkingIn) return;

      // Debounce identical camera reads within 2.5 seconds
      const now = Date.now();
      if (
        lastScannedRef.current &&
        lastScannedRef.current.token === token &&
        now - lastScannedRef.current.at < 2500
      ) {
        return;
      }
      lastScannedRef.current = { token, at: now };

      setCheckingIn(true);
      try {
        const res = await fetch("/api/checkin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            qrToken: token,
            checkedInBy: sessionEmail || "Receptionist",
          }),
        });
        const result: ScanResult = await res.json();
        setScanResult(result);

        if (closeCameraOnResult) {
          await stopScanner();
          setIsScanning(false);
        }

        if (result.valid) {
          await loadDashboardData();
        }
      } catch {
        setScanResult({
          valid: false,
          reason: "network_error",
          message: "Unable to reach check-in service.",
        });
        if (closeCameraOnResult) {
          await stopScanner();
          setIsScanning(false);
        }
      } finally {
        setCheckingIn(false);
      }
    },
    [checkingIn, loadDashboardData, sessionEmail, stopScanner]
  );

  useEffect(() => {
    if (!isScanning) {
      stopScanner();
      return;
    }

    let cancelled = false;
    const containerId = "qr-reader-container";

    const initCamera = async () => {
      if (startingRef.current) return;
      startingRef.current = true;

      try {
        const el = document.getElementById(containerId);
        if (!el || cancelled) return;

        const html5Qr = new Html5Qrcode(containerId);
        scannerRef.current = html5Qr;

        await html5Qr.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: (viewfinderWidth, viewfinderHeight) => {
              const edge = Math.min(viewfinderWidth, viewfinderHeight) * 0.65;
              return {
                width: Math.max(140, Math.floor(edge)),
                height: Math.max(140, Math.floor(edge)),
              };
            },
          },
          (decodedText) => {
            if (!cancelled) {
              verifyQrToken(decodedText, true);
            }
          },
          () => {
            // Ignore per-frame decode misses
          }
        );
      } catch (err) {
        if (!cancelled) {
          console.error("Camera error:", err);
          setIsScanning(false);
          setScanResult({
            valid: false,
            reason: "camera_error",
            message: "Could not access camera. Use manual token check-in below.",
          });
        }
      } finally {
        startingRef.current = false;
      }
    };

    initCamera();

    return () => {
      cancelled = true;
      stopScanner();
    };
  }, [isScanning, stopScanner, verifyQrToken]);

  const startScanner = () => {
    if (isScanning || startingRef.current) return;
    setScanResult(null);
    setIsScanning(true);
  };

  const handleStopButton = async () => {
    await stopScanner();
    setIsScanning(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const { error } = await supabaseBrowser.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setAuthError(error.message);
    }
  };

  const handleLogout = async () => {
    await stopScanner();
    setIsScanning(false);
    await supabaseBrowser.auth.signOut();
  };

  const handleDecision = async (reservationId: string, action: "approve" | "decline") => {
    setActionId(reservationId);
    setBannerNotice(null);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setBannerNotice(data.message);
      await loadDashboardData();
    } catch (err) {
      setBannerNotice(err instanceof Error ? err.message : "Failed to update guest.");
    } finally {
      setActionId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050911] text-white flex items-center justify-center p-6">
        <p className="text-xs tracking-[0.25em] uppercase text-white/60">
          Loading Dashboard...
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
            <h1 className="font-serif-editorial text-2xl">Host &amp; Reception Login</h1>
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#060d19] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/40"
              placeholder="bride@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-white/70 block">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

  const pendingGuests = reservations.filter((r) => r.status === "pending_review");
  const confirmedCount = reservations.filter(
    (r) => r.status === "confirmed" || r.status === "checked_in"
  ).length;
  const checkedInCount = reservations.filter((r) => r.status === "checked_in").length;

  const greetingByReservationId = new Map<string, GreetingItem>();
  for (const g of greetings) {
    if (g.reservation_id && !greetingByReservationId.has(g.reservation_id)) {
      greetingByReservationId.set(g.reservation_id, g);
    }
  }

  return (
    <div className="min-h-screen bg-[#050911] text-white p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-[10px] tracking-[0.3em] uppercase text-white/60">
              Wedding Control Center
            </p>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl">
              Eninta &amp; Lukas — Dashboard
            </h1>
            <p className="text-xs text-white/50 mt-0.5">Signed in as {sessionEmail}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
                type="button"
                onClick={() => router.push("/dashboard/guests")}
                className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/15 px-3.5 py-2 rounded-lg transition cursor-pointer"
                >
                <Users className="w-3.5 h-3.5" />
                Guest List
            </button>
            <button
              type="button"
              onClick={loadDashboardData}
              className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/15 px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs bg-white/5 hover:bg-white/10 border border-white/15 px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {bannerNotice && (
          <div className="bg-[#10223d] border border-white/20 rounded-xl px-4 py-3 text-xs text-white flex items-center justify-between">
            <span>{bannerNotice}</span>
            <button
              type="button"
              onClick={() => setBannerNotice(null)}
              className="text-white/60 hover:text-white ml-4 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-[#0b1628] border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-between text-white/60 text-xs mb-1">
              <span>Pending Review</span>
              <Clock className="w-4 h-4 text-amber-300" />
            </div>
            <p className="text-2xl font-semibold">{pendingGuests.length}</p>
          </div>

          <div className="bg-[#0b1628] border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-between text-white/60 text-xs mb-1">
              <span>Confirmed</span>
              <Users className="w-4 h-4 text-sky-300" />
            </div>
            <p className="text-2xl font-semibold">{confirmedCount}</p>
          </div>

          <div className="bg-[#0b1628] border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-between text-white/60 text-xs mb-1">
              <span>Checked In</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            </div>
            <p className="text-2xl font-semibold">{checkedInCount}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Pending Unlisted Guests for Bride Approval */}
          <section className="bg-[#0b1628] border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-editorial text-xl">
                Pending Bride Approval ({pendingGuests.length})
              </h2>
            </div>

            {pendingGuests.length === 0 ? (
              <p className="text-xs text-white/60 py-8 text-center">
                No unlisted reservations waiting for review.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingGuests.map((guest) => {
                  const guestGreeting = greetingByReservationId.get(guest.id);
                  const isBusy = actionId === guest.id;

                  return (
                    <div
                      key={guest.id}
                      className="bg-[#07101f] border border-white/10 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-sm text-white">{guest.full_name}</p>
                          <p className="text-xs text-white/60">
                            {guest.email} · {guest.guests_count} pax ·{" "}
                            {guest.attending ? "Attending" : "Not Attending"}
                          </p>
                        </div>
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-400/15 text-amber-200 border border-amber-300/20">
                          Not on List
                        </span>
                      </div>

                      {guestGreeting && (
                        <div className="bg-white/5 rounded-lg p-2.5 text-xs text-white/80 italic">
                          “{guestGreeting.message}”
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDecision(guest.id, "approve")}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-white text-[#08101e] hover:bg-white/90 text-xs font-semibold py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve &amp; Issue QR
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDecision(guest.id, "decline")}
                          className="inline-flex items-center justify-center gap-1.5 bg-red-500/15 hover:bg-red-500/25 text-red-200 border border-red-400/25 text-xs font-medium px-3.5 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Decline
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right: Receptionist QR Check-in Scanner */}
          <section className="bg-[#0b1628] border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-editorial text-xl flex items-center gap-2">
                <QrCode className="w-5 h-5 text-white/80" />
                Receptionist QR Check-In
              </h2>
              {!isScanning ? (
                <button
                  type="button"
                  onClick={startScanner}
                  className="inline-flex items-center gap-1.5 text-xs bg-white text-[#08101e] font-semibold px-3.5 py-2 rounded-lg hover:bg-white/90 transition cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Start Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopButton}
                  className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/15 px-3.5 py-2 rounded-lg transition cursor-pointer"
                >
                  Stop Camera
                </button>
              )}
            </div>

            {isScanning ? (
              <div
                id="qr-reader-container"
                className="w-full min-h-[220px] bg-[#060d19] border border-white/15 rounded-xl overflow-hidden"
              />
            ) : (
              <div className="w-full min-h-[220px] bg-[#060d19] border border-dashed border-white/15 rounded-xl flex items-center justify-center px-4 text-center">
                <p className="text-xs text-white/50">
                  Tap “Start Camera” to scan a guest&apos;s QR pass at reception.
                </p>
              </div>
            )}

            {/* Manual Token Check-in Fallback */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                verifyQrToken(manualToken, false);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="Or paste / enter QR token manually..."
                className="flex-1 bg-[#060d19] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/40"
              />
              <button
                type="submit"
                disabled={checkingIn}
                className="bg-white/15 hover:bg-white/25 text-xs font-medium px-4 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
              >
                Verify
              </button>
            </form>

            {scanResult && (
              <div
                className={`rounded-xl p-4 border text-xs space-y-1 ${
                  scanResult.valid
                    ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-100"
                    : "bg-amber-500/15 border-amber-400/30 text-amber-100"
                }`}
              >
                <p className="font-semibold text-sm">{scanResult.message}</p>
                {scanResult.reservation && (
                  <p className="opacity-80">
                    Guest: {scanResult.reservation.full_name} ·{" "}
                    {scanResult.reservation.guests_count} pax
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Stored Greetings */}
        <section className="bg-[#0b1628] border border-white/10 rounded-2xl p-5 space-y-4">
          <h2 className="font-serif-editorial text-xl flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-300" />
            Stored Guest Greetings ({greetings.length})
          </h2>

          {greetings.length === 0 ? (
            <p className="text-xs text-white/60 py-4">No greetings recorded yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {greetings.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#07101f] border border-white/10 rounded-xl p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{item.name}</span>
                    <span className="text-white/50">{item.relation}</span>
                  </div>
                  <p className="text-xs text-white/80 leading-relaxed">{item.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
