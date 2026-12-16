"use client";

import React, { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  GraduationCap,
  CheckCircle2,
  ShieldCheck,
  Users,
  ClipboardList,
} from "lucide-react";

interface LoginPageProps {
  onLoginSuccess: (data: Record<string, unknown>) => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError("Email dan password tidak boleh kosong.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const json = (await res.json()) as { error?: string } & Record<string, unknown>;
      if (!res.ok) {
        setError(json.error || "Email atau password salah. Silakan coba lagi.");
        setIsLoading(false);
        return;
      }
      onLoginSuccess(json);
    } catch {
      setError("Gagal terhubung ke server. Periksa koneksi Anda.");
      setIsLoading(false);
    }
  };

  const quickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-screen flex bg-[#f5f5f9]">
      {/* Left Cover Showcase (Light Sneat Style) */}
      <div className="hidden lg:flex lg:w-[58%] flex-col justify-between p-12 relative overflow-hidden">
        {/* Top Brand */}
        <div className="flex items-center space-x-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-sm"
            style={{ background: "#696cff" }}
          >
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight" style={{ color: "#384551" }}>
            Student Advisor Center
          </span>
        </div>

        {/* Center Visual Showcase Card */}
        <div className="max-w-lg mx-auto w-full space-y-6">
          <div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-label-primary mb-3">
              Student Advisor Center (SAC)
            </span>
            <h1 className="text-3xl font-bold leading-snug" style={{ color: "#384551" }}>
              Annual Counseling Record
            </h1>
            <p className="mt-1 text-base font-semibold" style={{ color: "#566a7f" }}>
              Bimbingan Konseling &amp; Profiling Siswa
            </p>
            <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "#697a8d" }}>
              Pantau perkembangan siswa, rekam Berita Acara Pemeriksaan (BAP), dokumentasi bukti konseling, dan sebaran karir alumni secara terstruktur dan transparan.
            </p>
          </div>

          {/* Mini Sneat Preview Cards */}
          <div className="grid grid-cols-3 gap-3.5">
            <div className="sneat-card p-4">
              <div className="w-9 h-9 rounded-lg bg-label-primary flex items-center justify-center mb-2.5">
                <ClipboardList className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold" style={{ color: "#384551" }}>
                Report Konseling
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: "#a1acb8" }}>
                BAP &amp; Bukti Foto
              </p>
            </div>
            <div className="sneat-card p-4">
              <div className="w-9 h-9 rounded-lg bg-label-info flex items-center justify-center mb-2.5">
                <Users className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold" style={{ color: "#384551" }}>
                Profiling Siswa
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: "#a1acb8" }}>
                Gaya Belajar &amp; Karir
              </p>
            </div>
            <div className="sneat-card p-4">
              <div className="w-9 h-9 rounded-lg bg-label-success flex items-center justify-center mb-2.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold" style={{ color: "#384551" }}>
                Database Alumni
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: "#a1acb8" }}>
                PTN, LN &amp; Karir
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="flex items-center justify-between text-xs" style={{ color: "#a1acb8" }}>
          <span>&copy; 2026 Student Advisor Center &middot; Annual Counseling Record</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#71dd37]" />
            Protected &amp; Encrypted
          </span>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="flex-1 flex items-center justify-center bg-white p-6 sm:p-12 shadow-[-4px_0_24px_rgba(67,89,113,0.06)]">
        <div className="w-full max-w-sm">
          {/* Mobile Brand */}
          <div className="lg:hidden flex items-center space-x-2.5 mb-8">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white"
              style={{ background: "#696cff" }}
            >
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight" style={{ color: "#384551" }}>
              Student Advisor Center
            </span>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-semibold" style={{ color: "#384551" }}>
              Selamat datang! 👋
            </h2>
            <p className="text-sm mt-1.5" style={{ color: "#697a8d" }}>
              Silakan masuk menggunakan akun sekolah Anda untuk melanjutkan.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-label-danger text-xs font-medium">
                {error}
              </div>
            )}

            <div>
              <label
                className="block text-xs font-medium uppercase tracking-wide mb-1.5"
                style={{ color: "#566a7f" }}
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: "#a1acb8" }}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@sekolah.sch.id"
                  required
                  autoFocus
                  className="sneat-input pl-11 pr-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  className="block text-xs font-medium uppercase tracking-wide"
                  style={{ color: "#566a7f" }}
                >
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: "#a1acb8" }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="············"
                  required
                  className="sneat-input pl-11 pr-11 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: "#a1acb8" }}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full sneat-btn-primary flex items-center justify-center py-2.5 rounded-md text-sm font-medium mt-2 disabled:opacity-60"
            >
              {isLoading ? (
                <span className="flex items-center space-x-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="opacity-25"
                    />
                    <path
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      fill="currentColor"
                      className="opacity-75"
                    />
                  </svg>
                  <span>Memverifikasi...</span>
                </span>
              ) : (
                <span className="flex items-center space-x-2">
                  <LogIn className="w-4 h-4" />
                  <span>Masuk</span>
                </span>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-7 p-4 rounded-lg bg-[#f5f5f9]">
            <p
              className="text-[11px] font-semibold uppercase tracking-wider mb-2.5"
              style={{ color: "#697a8d" }}
            >
              Akun Demo (Klik untuk isi otomatis)
            </p>
            <div className="space-y-1.5 text-xs">
              {[
                { label: "Guru BK", email: "javier.bk@sekolah.sch.id", pass: "bk123", badge: "bg-label-primary" },
                { label: "Pimpinan BOD", email: "bod@sekolah.sch.id", pass: "bod123", badge: "bg-label-warning" },
                { label: "Wali Murid", email: "ortu.zufan@gmail.com", pass: "ortu123", badge: "bg-label-success" },
              ].map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => quickFill(acc.email, acc.pass)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-white hover:bg-[#e7e7ff]/40 transition-colors text-left"
                >
                  <span className="truncate font-medium" style={{ color: "#384551" }}>
                    {acc.email}
                  </span>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ml-2 ${acc.badge}`}>
                    {acc.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
