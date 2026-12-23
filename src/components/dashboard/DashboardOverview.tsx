"use client";

import React, { useEffect, useMemo, useState } from "react";
import { User, Student, CounselingReport, AlumniRecord } from "@/types";
import {
  formatMonthLabel,
  getGradeTier,
  getMonthKey,
  normalizeLevelLabel,
  normalizeStatusLabel,
} from "@/lib/taxonomy";
import { getAlumniCohort } from "@/lib/alumni-analytics";
import {
  buildMultiSeriesLineOption,
  buildPieOption,
  countByKey,
} from "@/lib/chart-builders";
import { ChartCard } from "@/components/charts/EChartCanvas";
import {
  ClipboardList,
  Users,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  Plus,
  ChevronRight,
  Calendar,
  BookOpen,
  ShieldCheck,
  Award,
  BarChart3,
} from "lucide-react";

interface DashboardOverviewProps {
  currentUser: User;
  students: Student[];
  reports: CounselingReport[];
  alumni: AlumniRecord[];
  onNavigateCounseling: () => void;
  onNavigateRecap?: () => void;
  onNavigateNewReport: () => void;
  onNavigateProfiling: () => void;
  onNavigateAlumni: () => void;
  onSelectReport: (report: CounselingReport) => void;
}

export function DashboardOverview({
  currentUser,
  students,
  reports,
  alumni,
  onNavigateCounseling,
  onNavigateRecap,
  onNavigateNewReport,
  onNavigateProfiling,
  onNavigateAlumni,
  onSelectReport,
}: DashboardOverviewProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [piePreviewMode, setPiePreviewMode] = useState<"LEVEL" | "GRADE">("LEVEL");

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const totalReports = reports.length;
  const monitoringCount = reports.filter(
    (r) => normalizeStatusLabel(r.status) === "MONITORING"
  ).length;
  const clearCount = reports.filter(
    (r) => normalizeStatusLabel(r.status) === "CASE CLOSED"
  ).length;
  const referralCount = reports.filter(
    (r) => normalizeStatusLabel(r.status) === "REFERRAL"
  ).length;
  const heavyCount = reports.filter((r) => {
    const lvl = normalizeLevelLabel(r.problemLevel);
    return lvl === "BERAT" || lvl === "KHUSUS";
  }).length;

  const monthlyTrend = useMemo(() => {
    const keys = Array.from(
      new Set(reports.map((r) => getMonthKey(r.counselingDate)).filter(Boolean))
    ).sort();
    return {
      labels: keys.map((k) => formatMonthLabel(k, true)),
      totals: keys.map((k) => reports.filter((r) => getMonthKey(r.counselingDate) === k).length),
      closed: keys.map(
        (k) =>
          reports.filter(
            (r) =>
              getMonthKey(r.counselingDate) === k &&
              normalizeStatusLabel(r.status) === "CASE CLOSED"
          ).length
      ),
    };
  }, [reports]);

  const previewPieData = useMemo(() => {
    if (piePreviewMode === "GRADE") {
      return countByKey(reports, (r) => `Kelas ${getGradeTier(r.className)}`, {
        "Kelas 10": "#FBBC04",
        "Kelas 11": "#EA4335",
        "Kelas 12": "#4285F4",
        "Kelas Lainnya": "#78909C",
      });
    }
    return countByKey(reports, (r) => normalizeLevelLabel(r.problemLevel), {
      RINGAN: "#4285F4",
      SEDANG: "#FBBC04",
      BERAT: "#EA4335",
      KHUSUS: "#AB47BC",
    });
  }, [piePreviewMode, reports]);

  // Aspect distribution for horizontal bar chart (Sneat "Topic you are interested in" style)
  const aspectPalette = ["#696cff", "#03c3ec", "#71dd37", "#ffab00", "#ff3e1d", "#8592a3"];
  const aspectCountsMap = new Map<string, number>();
  for (const r of reports) {
    aspectCountsMap.set(r.aspect, (aspectCountsMap.get(r.aspect) || 0) + 1);
  }
  const aspectStats = Array.from(aspectCountsMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, count], idx) => ({
      label,
      count,
      percent: totalReports > 0 ? Math.round((count / totalReports) * 100) : 0,
      color: aspectPalette[idx % aspectPalette.length],
    }));

  // Counselor / Homeroom summary (Sneat "Popular Instructors" style)
  const counselorCounts = new Map<string, number>();
  for (const r of reports) {
    counselorCounts.set(r.counselorName, (counselorCounts.get(r.counselorName) || 0) + 1);
  }
  const homeroomCounts = new Map<string, number>();
  for (const s of students) {
    homeroomCounts.set(s.homeroomTeacher, (homeroomCounts.get(s.homeroomTeacher) || 0) + 1);
  }
  const staffSummary = [
    ...Array.from(counselorCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        role: "Konselor BK",
        metric: `${count} Laporan`,
        badge: "bg-label-primary",
      })),
    ...Array.from(homeroomCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => ({
        name,
        role: "Wali Kelas",
        metric: `${count} Siswa`,
        badge: "bg-label-info",
      })),
  ].slice(0, 5);

  // Top Actions / Behaviors (Sneat "Top Courses" style)
  const actionCounts = new Map<string, number>();
  for (const r of reports) {
    actionCounts.set(r.action, (actionCounts.get(r.action) || 0) + 1);
  }
  const topActions = Array.from(actionCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const actionColors = [
    "bg-label-primary",
    "bg-label-info",
    "bg-label-success",
    "bg-label-warning",
    "bg-label-danger",
  ];

  // Alumni Pathway breakdown (Sneat "Assignment Progress" radial rings style)
  const totalAlumni = alumni.length;
  const maxAlumniCohort = useMemo(() => {
    let maxC = 10;
    for (const a of alumni) {
      const c = getAlumniCohort(a);
      if (c && c > maxC) maxC = c;
    }
    return maxC;
  }, [alumni]);
  const pathwayDefs: { label: string; filter: string[]; color: string }[] = [
    { label: "PTN / Negeri", filter: ["PTN"], color: "#696cff" },
    { label: "Study Abroad (LN)", filter: ["Luar Negeri"], color: "#71dd37" },
    { label: "Kedinasan", filter: ["Kedinasan"], color: "#ffab00" },
    { label: "PTS (Swasta)", filter: ["PTS", "Bekerja / Wirausaha"], color: "#03c3ec" },
  ];
  const pathwayStats = pathwayDefs.map((def) => {
    const count = alumni.filter((a) => def.filter.includes(a.pathway)).length;
    const pct = totalAlumni > 0 ? Math.round((count / totalAlumni) * 100) : 0;
    return { ...def, count, pct };
  });

  // Donut chart SVG math
  const donutCircumference = 2 * Math.PI * 36;
  const clearShare = totalReports > 0 ? clearCount / totalReports : 0;
  const monitorShare = totalReports > 0 ? monitoringCount / totalReports : 0;
  const referralShare = totalReports > 0 ? referralCount / totalReports : 0;

  return (
    <div className="space-y-6">
      {/* Row 1: Welcome Split Hero + Status Donut (Sneat Academy Dashboard Hero) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-1">
        <div className="lg:col-span-8 lg:border-r lg:border-[#d9dee3] lg:pr-6 space-y-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-medium" style={{ color: "#384551" }}>
              Selamat datang kembali,{" "}
              <span className="font-semibold">{currentUser.fullName.split(" ").slice(0, 3).join(" ")}</span> 👋🏻
            </h1>
            <p className="text-sm mt-1 max-w-xl" style={{ color: "#697a8d" }}>
              {currentUser.role === "BK" &&
                "Ringkasan jurnal konseling, profil perkembangan siswa, dan database alumni sekolah minggu ini."}
              {currentUser.role === "BOD" &&
                "Pemantauan eksekutif kedisiplinan siswa, rekap konseling siswa, dan sebaran lulusan sekolah."}
              {currentUser.role === "WALI_MURID" &&
                "Pantau catatan bimbingan konseling serta profil perkembangan anak Anda secara transparan."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={onNavigateCounseling}
              className="flex items-center space-x-3.5 text-left group"
            >
              <div className="w-12 h-12 rounded-lg bg-label-primary flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium" style={{ color: "#697a8d" }}>
                  Total Laporan BK
                </p>
                <p className="text-xl font-semibold" style={{ color: "#696cff" }}>
                  {totalReports} Konseling
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onNavigateProfiling}
              className="flex items-center space-x-3.5 text-left group"
            >
              <div className="w-12 h-12 rounded-lg bg-label-info flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium" style={{ color: "#697a8d" }}>
                  Siswa Terdata
                </p>
                <p className="text-xl font-semibold" style={{ color: "#03a9d4" }}>
                  {students.length} Siswa
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onNavigateAlumni}
              className="flex items-center space-x-3.5 text-left group"
            >
              <div className="w-12 h-12 rounded-lg bg-label-warning flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium" style={{ color: "#697a8d" }}>
                  Database Alumni
                </p>
                <p className="text-xl font-semibold" style={{ color: "#c98600" }}>
                  {totalAlumni} Alumni
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Right: Status Cases Donut */}
        <div className="lg:col-span-4 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <div>
              <h3 className="text-base font-semibold" style={{ color: "#384551" }}>
                Status Penanganan
              </h3>
              <p className="text-xs" style={{ color: "#a1acb8" }}>
                Rekapitulasi aktif
              </p>
            </div>
            <div>
              <p className="text-2xl font-semibold" style={{ color: "#384551" }}>
                {monitoringCount} Monitoring
              </p>
              <span className="inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-label-success">
                {clearCount} Case Closed
              </span>
            </div>
          </div>

          <div className="relative w-24 h-24 shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="36"
                fill="transparent"
                stroke="#ebeef0"
                strokeWidth="12"
              />
              {totalReports > 0 && (
                <>
                  <circle
                    cx="50"
                    cy="50"
                    r="36"
                    fill="transparent"
                    stroke="#71dd37"
                    strokeWidth="12"
                    strokeDasharray={`${monitorShare * donutCircumference} ${donutCircumference}`}
                    strokeDashoffset={0}
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="36"
                    fill="transparent"
                    stroke="#696cff"
                    strokeWidth="12"
                    strokeDasharray={`${clearShare * donutCircumference} ${donutCircumference}`}
                    strokeDashoffset={-(monitorShare * donutCircumference)}
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="36"
                    fill="transparent"
                    stroke="#ffab00"
                    strokeWidth="12"
                    strokeDasharray={`${referralShare * donutCircumference} ${donutCircumference}`}
                    strokeDashoffset={-((monitorShare + clearShare) * donutCircumference)}
                  />
                </>
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-sm font-bold" style={{ color: "#384551" }}>
                {totalReports}
              </span>
              <span className="text-[10px]" style={{ color: "#a1acb8" }}>
                Total
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Horizontal Bar Analytics (8 cols) + Staff List (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Aspek Masalah Breakdown */}
        <div className="lg:col-span-8 sneat-card p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-base font-semibold" style={{ color: "#384551" }}>
                Aspek Masalah Dominan
              </h3>
              <p className="text-xs mt-0.5" style={{ color: "#a1acb8" }}>
                Distribusi klasifikasi laporan konseling siswa
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateRecap || onNavigateCounseling}
              className="text-xs font-semibold hover:underline whitespace-nowrap shrink-0"
              style={{ color: "#696cff" }}
            >
              {onNavigateRecap && currentUser.role !== "WALI_MURID"
                ? "Rekap Grafik BK →"
                : "Lihat Jurnal →"}
            </button>
          </div>

          <div className="flex-1 flex items-center">
            <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-3.5">
              {aspectStats.length > 0 ? (
                aspectStats.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium" style={{ color: "#566a7f" }}>
                        {item.label}
                      </span>
                      <span className="font-semibold" style={{ color: "#384551" }}>
                        {item.percent}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#f5f5f9] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(item.percent, 8)}%`,
                          background: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs py-6 text-center" style={{ color: "#a1acb8" }}>
                  Belum ada data laporan konseling.
                </p>
              )}
            </div>

            {/* 2-Column Legend like Sneat */}
            <div className="md:col-span-5 grid grid-cols-2 gap-4">
              {aspectStats.map((item) => (
                <div key={item.label} className="flex items-start space-x-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                    style={{ background: item.color }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs truncate" style={{ color: "#697a8d" }}>
                      {item.label}
                    </p>
                    <p className="text-sm font-semibold" style={{ color: "#384551" }}>
                      {item.count} Konseling
                    </p>
                  </div>
                </div>
              ))}
            </div>
            </div>
          </div>
        </div>

        {/* Right: Tim Konselor & Wali Kelas */}
        <div className="lg:col-span-4 sneat-card overflow-hidden flex flex-col">
          <div className="px-6 py-4 flex items-center justify-between">
            <h3 className="text-base font-semibold" style={{ color: "#384551" }}>
              Tim Konselor &amp; Wali Kelas
            </h3>
          </div>
          <div className="px-6 py-2 border-y border-[#eceef1] flex justify-between text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            <span>Nama</span>
            <span>Penanganan</span>
          </div>
          <div className="p-5 space-y-4 flex-1">
            {staffSummary.map((st) => (
              <div key={st.name} className="flex items-center justify-between gap-3">
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${st.badge}`}
                  >
                    {st.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "#384551" }}>
                      {st.name}
                    </p>
                    <p className="text-xs" style={{ color: "#a1acb8" }}>
                      {st.role}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold shrink-0" style={{ color: "#384551" }}>
                  {st.metric}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2.5: Live ECharts Analytics Preview (for BK & BOD) */}
      {currentUser.role !== "WALI_MURID" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <ChartCard
            className="lg:col-span-7"
            title="GRAFIK KONSELING PER BULAN"
            subtitle="Tren laporan konseling & penyelesaian Case Closed antarbulan"
            height={280}
            exportFileName="dashboard-grafik-konseling-per-bulan"
            headerRight={
              onNavigateRecap ? (
                <button
                  type="button"
                  onClick={onNavigateRecap}
                  className="inline-flex items-center px-2.5 py-1 rounded text-[11px] font-semibold bg-label-primary hover:opacity-90 whitespace-nowrap"
                >
                  <BarChart3 className="w-3 h-3 mr-1" /> Rekap Lengkap
                </button>
              ) : undefined
            }
            option={buildMultiSeriesLineOption({
              xLabels: monthlyTrend.labels,
              isMobile,
              seriesList: [
                { name: "JUMLAH KONSELING", color: "#4285F4", values: monthlyTrend.totals, isArea: true },
                { name: "CASE CLOSED", color: "#34A853", values: monthlyTrend.closed },
              ],
            })}
          />

          <ChartCard
            className="lg:col-span-5"
            title={piePreviewMode === "LEVEL" ? "SEBARAN LEVEL MASALAH" : "SEBARAN KONSELING PER TINGKAT"}
            subtitle={
              piePreviewMode === "LEVEL"
                ? "Ringan, Sedang, Berat, Khusus"
                : "Proporsi siswa Kelas 10, 11, dan 12"
            }
            height={280}
            exportFileName={`dashboard-sebaran-${piePreviewMode.toLowerCase()}`}
            headerRight={
              <div className="inline-flex rounded-md border border-[#d9dee3] overflow-hidden text-[11px]">
                <button
                  type="button"
                  onClick={() => setPiePreviewMode("LEVEL")}
                  className={`px-2 py-1 font-semibold ${
                    piePreviewMode === "LEVEL"
                      ? "bg-[#696cff] text-white"
                      : "bg-white text-[#566a7f]"
                  }`}
                >
                  Level
                </button>
                <button
                  type="button"
                  onClick={() => setPiePreviewMode("GRADE")}
                  className={`px-2 py-1 font-semibold ${
                    piePreviewMode === "GRADE"
                      ? "bg-[#696cff] text-white"
                      : "bg-white text-[#566a7f]"
                  }`}
                >
                  Tingkat
                </button>
              </div>
            }
            option={buildPieOption({
              data: previewPieData,
              isMobile,
            })}
          />
        </div>
      )}

      {/* Row 3: 3 Equal Sneat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: Tindakan Terbanyak (Top Courses style) */}
        <div className="sneat-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold" style={{ color: "#384551" }}>
                Tindakan Sekolah
              </h3>
              <BookOpen className="w-4 h-4" style={{ color: "#a1acb8" }} />
            </div>
            <div className="space-y-4">
              {topActions.map(([act, count], idx) => (
                <div key={act} className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${
                        actionColors[idx % actionColors.length]
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "#384551" }}>
                        {act}
                      </p>
                      <p className="text-xs" style={{ color: "#a1acb8" }}>
                        Tindak lanjut BK
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium px-2 py-1 rounded bg-label-secondary shrink-0">
                    {count} Konseling
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Quick Action Hero Card (Upcoming Webinar style) */}
        <div className="sneat-card p-6 flex flex-col justify-between">
          <div>
            <div
              className="rounded-lg p-5 mb-4 flex items-center justify-between"
              style={{ background: "#e7e7ff" }}
            >
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#696cff" }}>
                  {currentUser.role === "BK" ? "Aksi Cepat Guru BK" : "Ringkasan Sekolah"}
                </span>
                <h4 className="text-base font-semibold mt-1" style={{ color: "#384551" }}>
                  Bimbingan &amp; BAP Digital
                </h4>
              </div>
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-6 h-6" style={{ color: "#696cff" }} />
              </div>
            </div>

            <p className="text-xs leading-relaxed mb-4" style={{ color: "#697a8d" }}>
              {currentUser.role === "BK"
                ? "Catat konseling baru, tambahkan siswa/wali kelas langsung dari form, dan unggah foto dokumentasi bukti konseling secara aman dan terpusat."
                : "Seluruh riwayat konseling, status penanganan, dan dokumentasi bukti tersimpan terpusat dan dapat dipantau kapan saja."}
            </p>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-md bg-label-primary flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold" style={{ color: "#384551" }}>
                    {monitoringCount} Aktif
                  </p>
                  <p className="text-[11px]" style={{ color: "#a1acb8" }}>
                    Monitoring
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-md bg-label-danger flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold" style={{ color: "#384551" }}>
                    {heavyCount} Konseling
                  </p>
                  <p className="text-[11px]" style={{ color: "#a1acb8" }}>
                    Level Berat
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={currentUser.role === "BK" ? onNavigateNewReport : onNavigateCounseling}
            className="w-full sneat-btn-primary py-2.5 rounded-md text-sm font-medium flex items-center justify-center space-x-1.5"
          >
            {currentUser.role === "BK" ? (
              <>
                <Plus className="w-4 h-4" />
                <span>Input Laporan Baru</span>
              </>
            ) : (
              <span>Buka Jurnal Konseling</span>
            )}
          </button>
        </div>

        {/* Card 3: Sebaran Alumni (Assignment Progress radial rings style) */}
        <div className="md:col-span-2 lg:col-span-1 sneat-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold" style={{ color: "#384551" }}>
                Sebaran Jalur Alumni
              </h3>
              <Award className="w-4 h-4" style={{ color: "#a1acb8" }} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {pathwayStats.map((pw) => {
                const r = 18;
                const c = 2 * Math.PI * r;
                const dash = (pw.pct / 100) * c;
                return (
                  <div
                    key={pw.label}
                    onClick={onNavigateAlumni}
                    className="flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="relative w-11 h-11 shrink-0">
                        <svg viewBox="0 0 44 44" className="w-full h-full -rotate-90">
                          <circle
                            cx="22"
                            cy="22"
                            r={r}
                            fill="transparent"
                            stroke="#ebeef0"
                            strokeWidth="4"
                          />
                          <circle
                            cx="22"
                            cy="22"
                            r={r}
                            fill="transparent"
                            stroke={pw.color}
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray={`${dash} ${c}`}
                          />
                        </svg>
                        <span
                          className="absolute inset-0 flex items-center justify-center text-[10px] font-bold"
                          style={{ color: "#384551" }}
                        >
                          {pw.pct}%
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: "#384551" }}>
                          {pw.label}
                        </p>
                        <p className="text-xs" style={{ color: "#a1acb8" }}>
                          {pw.count} Lulusan terdata
                        </p>
                      </div>
                    </div>
                      <span className="w-7 h-7 rounded bg-[#ebeef0] group-hover:bg-[#e7e7ff] group-hover:text-[#696cff] flex items-center justify-center text-[#697a8d] transition-colors shrink-0">
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#eceef1] flex items-center justify-between text-xs">
            <span style={{ color: "#a1acb8" }}>
              Tren Angkatan 1–{maxAlumniCohort} &amp; Kampus Top
            </span>
            <button
              type="button"
              onClick={onNavigateAlumni}
              className="font-semibold text-[#696cff] hover:underline"
            >
              Grafik Alumni &amp; PTN &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Row 4: Recent Reports DataTable Preview (Course you are taking style) */}
      <div className="sneat-card overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#eceef1] flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold" style={{ color: "#384551" }}>
              Laporan Konseling Terbaru
            </h3>
          </div>
          <button
            type="button"
            onClick={onNavigateCounseling}
            className="text-xs font-semibold px-3 py-1.5 rounded bg-label-primary hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            Semua Laporan ({totalReports})
          </button>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="md:hidden divide-y divide-[#eceef1]">
          {reports.slice(0, 5).map((r) => {
            const lvlNorm = normalizeLevelLabel(r.problemLevel);
            const levelBadge =
              lvlNorm === "BERAT"
                ? "bg-label-danger"
                : lvlNorm === "SEDANG"
                  ? "bg-label-warning"
                  : lvlNorm === "KHUSUS"
                    ? "bg-label-primary"
                    : "bg-label-success";
            const statusNorm = normalizeStatusLabel(r.status);
            const statusBadge =
              statusNorm === "CASE CLOSED"
                ? "bg-label-success"
                : statusNorm === "REFERRAL"
                  ? "bg-label-danger"
                  : "bg-label-warning";
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectReport(r)}
                className="w-full text-left p-4 hover:bg-[#f5f5f9]/70 transition-colors space-y-2.5 block"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-md bg-label-primary flex items-center justify-center text-xs font-bold shrink-0">
                      {r.studentName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate" style={{ color: "#384551" }}>
                        {r.studentName}
                      </p>
                      <p className="text-xs truncate" style={{ color: "#a1acb8" }}>
                        {r.className} &middot; {r.counselingDate}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded shrink-0 ${levelBadge}`}>
                    {r.problemLevel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold" style={{ color: "#696cff" }}>
                      {r.aspect}
                    </span>
                    <span className="mx-1" style={{ color: "#a1acb8" }}>&middot;</span>
                    <span className="truncate" style={{ color: "#697a8d" }}>
                      {r.indicator}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-xs font-medium truncate" style={{ color: "#384551" }}>
                    {r.action}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded shrink-0 ${statusBadge}`}>
                    {r.status}
                  </span>
                </div>
              </button>
            );
          })}
          {reports.length === 0 && (
            <div className="px-4 py-8 text-center text-xs" style={{ color: "#a1acb8" }}>
              Belum ada laporan konseling.
            </div>
          )}
        </div>

        {/* Desktop & Tablet Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#eceef1]">
                <th className="px-4 lg:px-6 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Siswa
                </th>
                <th className="hidden lg:table-cell px-4 lg:px-6 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Tanggal
                </th>
                <th className="px-4 lg:px-6 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Aspek &amp; Indikator
                </th>
                <th className="px-4 lg:px-6 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Level
                </th>
                <th className="px-4 lg:px-6 py-3 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap" style={{ color: "#566a7f" }}>
                  Status / Tindakan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceef1]">
              {reports.slice(0, 5).map((r) => {
                const lvlNorm = normalizeLevelLabel(r.problemLevel);
                const levelBadge =
                  lvlNorm === "BERAT"
                    ? "bg-label-danger"
                    : lvlNorm === "SEDANG"
                      ? "bg-label-warning"
                      : lvlNorm === "KHUSUS"
                        ? "bg-label-primary"
                        : "bg-label-success";
                return (
                  <tr
                    key={r.id}
                    onClick={() => onSelectReport(r)}
                    className="cursor-pointer hover:bg-[#f5f5f9]/70 transition-colors"
                  >
                    <td className="px-4 lg:px-6 py-3.5">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-md bg-label-primary flex items-center justify-center text-xs font-bold shrink-0">
                          {r.studentName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm" style={{ color: "#384551" }}>
                            {r.studentName}
                          </p>
                          <p className="text-xs" style={{ color: "#a1acb8" }}>
                            {r.className} &middot; {r.counselorName}
                            <span className="lg:hidden"> &middot; {r.counselingDate}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden lg:table-cell px-4 lg:px-6 py-3.5 text-xs whitespace-nowrap" style={{ color: "#697a8d" }}>
                      {r.counselingDate}
                    </td>
                    <td className="px-4 lg:px-6 py-3.5 max-w-[180px] lg:max-w-[240px]">
                      <p className="text-xs font-semibold" style={{ color: "#696cff" }}>
                        {r.aspect}
                      </p>
                      <p className="text-xs truncate" style={{ color: "#697a8d" }}>
                        {r.indicator}
                      </p>
                    </td>
                    <td className="px-4 lg:px-6 py-3.5 whitespace-nowrap">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${levelBadge}`}>
                        {r.problemLevel}
                      </span>
                    </td>
                    <td className="px-4 lg:px-6 py-3.5">
                      <p className="text-xs font-semibold" style={{ color: "#384551" }}>
                        {r.action}
                      </p>
                      <p className="text-[11px]" style={{ color: "#a1acb8" }}>
                        {r.status}
                      </p>
                    </td>
                  </tr>
                );
              })}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs" style={{ color: "#a1acb8" }}>
                    Belum ada laporan konseling.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
