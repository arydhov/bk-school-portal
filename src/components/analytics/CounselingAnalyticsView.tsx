"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CounselingReport, Student } from "@/types";
import {
  OFFICIAL_INDICATORS,
  formatMonthLabel,
  getGradeTier,
  getIndicatorCode,
  getMonthKey,
  normalizeLevelLabel,
  normalizeMethodLabel,
  normalizeStatusLabel,
  resolveReportProgramType,
} from "@/lib/taxonomy";
import {
  CountDatum,
  GS_PALETTE,
  buildHorizontalBarOption,
  buildMultiSeriesLineOption,
  buildPieOption,
  buildVerticalBarOption,
  countByKey,
} from "@/lib/chart-builders";
import { ChartCard } from "@/components/charts/EChartCanvas";
import {
  BarChart3,
  Calendar,
  Download,
  Filter,
  PieChart,
  Printer,
  Table2,
  TrendingUp,
} from "lucide-react";

interface CounselingAnalyticsViewProps {
  reports: CounselingReport[];
  students: Student[];
}

type AnalyticsTab = "TREND" | "DISTRIBUTION" | "MATRIX";

function AnalisaTable({
  title,
  colHeader,
  rows,
  total,
}: {
  title: string;
  colHeader: string;
  rows: CountDatum[];
  total: number;
}) {
  return (
    <div className="sneat-card overflow-hidden">
      <div className="px-4 py-3 border-b border-[#eceef1] bg-[#f9fafb]">
        <h4 className="text-xs font-bold uppercase tracking-wide" style={{ color: "#384551" }}>
          {title}
        </h4>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#eceef1]">
              <th className="px-3.5 py-2 font-semibold w-10" style={{ color: "#566a7f" }}>
                No
              </th>
              <th className="px-3.5 py-2 font-semibold" style={{ color: "#566a7f" }}>
                {colHeader}
              </th>
              <th className="px-3.5 py-2 font-semibold text-right w-20" style={{ color: "#566a7f" }}>
                Jumlah
              </th>
              <th className="px-3.5 py-2 font-semibold text-right w-24" style={{ color: "#566a7f" }}>
                Persentase
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eceef1]">
            {rows.map((r, i) => {
              const pct = total > 0 ? ((r.value / total) * 100).toFixed(1) : "0.0";
              return (
                <tr key={r.name} className="hover:bg-[#f5f5f9]/60">
                  <td className="px-3.5 py-2" style={{ color: "#a1acb8" }}>
                    {i + 1}
                  </td>
                  <td className="px-3.5 py-2 font-medium" style={{ color: "#384551" }}>
                    {r.name}
                  </td>
                  <td className="px-3.5 py-2 text-right font-semibold" style={{ color: "#384551" }}>
                    {r.value}
                  </td>
                  <td className="px-3.5 py-2 text-right font-semibold" style={{ color: "#696cff" }}>
                    {pct}%
                  </td>
                </tr>
              );
            })}
            <tr className="bg-[#f5f5f9] font-bold">
              <td className="px-3.5 py-2" colSpan={2} style={{ color: "#384551" }}>
                JUMLAH
              </td>
              <td className="px-3.5 py-2 text-right" style={{ color: "#384551" }}>
                {total}
              </td>
              <td className="px-3.5 py-2 text-right" style={{ color: "#384551" }}>
                {total > 0 ? "100.0%" : "0.0%"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CounselingAnalyticsView({ reports, students }: CounselingAnalyticsViewProps) {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>("DISTRIBUTION");
  const [monthFilter, setMonthFilter] = useState<string>("ALL");
  const [gradeFilter, setGradeFilter] = useState<string>("ALL");
  const [programFilter, setProgramFilter] = useState<string>("ALL");
  const [indicatorStyle, setIndicatorStyle] = useState<"BAR" | "PIE">("BAR");
  const [statusStyle, setStatusStyle] = useState<"BAR" | "PIE">("BAR");
  const [actionStyle, setActionStyle] = useState<"BAR" | "PIE">("BAR");
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const studentsById = useMemo(
    () => new Map(students.map((s) => [s.id, s])),
    [students]
  );

  // Available months sorted chronologically
  const availableMonths = useMemo(() => {
    const keys = new Set<string>();
    for (const r of reports) {
      const mk = getMonthKey(r.counselingDate);
      if (mk) keys.add(mk);
    }
    return Array.from(keys).sort();
  }, [reports]);

  // Enriched + tier/program-filtered reports (used for Monthly Trends & Category Filter)
  const cohortFilteredReports = useMemo(() => {
    return reports.filter((r) => {
      const grade = getGradeTier(r.className);
      const program = resolveReportProgramType(r, studentsById);
      const matchGrade = gradeFilter === "ALL" || grade === gradeFilter;
      const matchProgram = programFilter === "ALL" || program === programFilter;
      return matchGrade && matchProgram;
    });
  }, [reports, studentsById, gradeFilter, programFilter]);

  // Month-scoped reports (used for Distribution charts & KPIs)
  const activeReports = useMemo(() => {
    if (monthFilter === "ALL") return cohortFilteredReports;
    return cohortFilteredReports.filter((r) => getMonthKey(r.counselingDate) === monthFilter);
  }, [cohortFilteredReports, monthFilter]);

  const totalCount = activeReports.length;
  const closedCount = activeReports.filter(
    (r) => normalizeStatusLabel(r.status) === "CASE CLOSED"
  ).length;
  const monitoringCount = activeReports.filter(
    (r) => normalizeStatusLabel(r.status) === "MONITORING"
  ).length;
  const referralCount = activeReports.filter(
    (r) => normalizeStatusLabel(r.status) === "REFERRAL"
  ).length;
  const criticalCount = activeReports.filter((r) => {
    const lvl = normalizeLevelLabel(r.problemLevel);
    return lvl === "BERAT" || lvl === "KHUSUS";
  }).length;

  // === CATEGORY COUNTS FOR 10 DISTRIBUTION CHARTS ===
  const classBarData = useMemo(
    () => countByKey(activeReports, (r) => r.className),
    [activeReports]
  );
  const gradePieData = useMemo(() => {
    const base = countByKey(activeReports, (r) => `Kelas ${getGradeTier(r.className)}`, {
      "Kelas 10": "#FBBC04",
      "Kelas 11": "#EA4335",
      "Kelas 12": "#4285F4",
      "Kelas Lainnya": "#78909C",
    });
    return base;
  }, [activeReports]);

  const programPieData = useMemo(
    () =>
      countByKey(activeReports, (r) => resolveReportProgramType(r, studentsById), {
        FULLDAY: "#4285F4",
        BOARDING: "#EA4335",
      }),
    [activeReports, studentsById]
  );

  const aspectPieData = useMemo(
    () =>
      countByKey(activeReports, (r) => r.aspect.toUpperCase(), {
        PRIBADI: "#FBBC04",
        SOSIAL: "#EA4335",
        BELAJAR: "#00ACC1",
        KARIR: "#4285F4",
      }),
    [activeReports]
  );

  const indicatorData = useMemo(
    () =>
      countByKey(activeReports, (r) => {
        const code = getIndicatorCode(r.indicator);
        const def = OFFICIAL_INDICATORS.find((d) => d.code === code);
        return def ? def.shortLabel : r.indicator;
      }, {
        "Undiscipline (UD)": "#EA4335",
        "Career Pathways (CP)": "#00ACC1",
        "Akhlak & Adab (AA)": "#34A853",
        "Bullying & Rasis (BR)": "#FBBC04",
        "Intra & Interpersonal (IR)": "#4285F4",
        "Inclusive Student (IS)": "#AB47BC",
        "Sexual Behavior (SB)": "#EC407A",
      }),
    [activeReports]
  );

  const behaviorData = useMemo(
    () => countByKey(activeReports, (r) => r.behaviorItem),
    [activeReports]
  );

  const levelPieData = useMemo(
    () =>
      countByKey(activeReports, (r) => normalizeLevelLabel(r.problemLevel), {
        RINGAN: "#4285F4",
        SEDANG: "#FBBC04",
        BERAT: "#EA4335",
        KHUSUS: "#AB47BC",
      }),
    [activeReports]
  );

  const methodPieData = useMemo(
    () =>
      countByKey(activeReports, (r) => normalizeMethodLabel(r.counselingMethod), {
        INDIVIDUAL: "#00ACC1",
        CLASSICAL: "#FF9800",
        KELOMPOK: "#EA4335",
        "HOME VISIT": "#4285F4",
        PARENTING: "#34A853",
      }),
    [activeReports]
  );

  const statusData = useMemo(
    () =>
      countByKey(activeReports, (r) => normalizeStatusLabel(r.status), {
        "CASE CLOSED": "#34A853",
        MONITORING: "#00ACC1",
        REFERRAL: "#EA4335",
      }),
    [activeReports]
  );

  const actionData = useMemo(
    () => countByKey(activeReports, (r) => r.action.toUpperCase()),
    [activeReports]
  );

  const monthPieData = useMemo(
    () =>
      availableMonths
        .map((mk, idx) => ({
          name: formatMonthLabel(mk, true),
          value: cohortFilteredReports.filter((r) => getMonthKey(r.counselingDate) === mk).length,
          color: GS_PALETTE[idx % GS_PALETTE.length],
        }))
        .filter((d) => d.value > 0),
    [availableMonths, cohortFilteredReports]
  );

  // === MONTHLY TRENDS FOR LINE / AREA CHARTS ===
  const monthLabels = useMemo(
    () => availableMonths.map((mk) => formatMonthLabel(mk, true)),
    [availableMonths]
  );

  const monthlyTotals = useMemo(
    () =>
      availableMonths.map(
        (mk) => cohortFilteredReports.filter((r) => getMonthKey(r.counselingDate) === mk).length
      ),
    [availableMonths, cohortFilteredReports]
  );

  const indicatorMonthlySeries = useMemo(() => {
    const colorMap: Record<string, string> = {
      BR: "#384551",
      SB: "#EA4335",
      IR: "#4285F4",
      UD: "#FF3E1D",
      AA: "#8592A3",
      IS: "#00ACC1",
      CP: "#AB47BC",
    };
    return OFFICIAL_INDICATORS.map((def) => ({
      name: def.shortLabel,
      color: colorMap[def.code] || "#696cff",
      values: availableMonths.map(
        (mk) =>
          cohortFilteredReports.filter(
            (r) => getMonthKey(r.counselingDate) === mk && getIndicatorCode(r.indicator) === def.code
          ).length
      ),
    }));
  }, [availableMonths, cohortFilteredReports]);

  const statusMonthlySeries = useMemo(() => {
    return [
      {
        name: "CASE CLOSED",
        color: "#4285F4",
        values: availableMonths.map(
          (mk) =>
            cohortFilteredReports.filter(
              (r) =>
                getMonthKey(r.counselingDate) === mk &&
                normalizeStatusLabel(r.status) === "CASE CLOSED"
            ).length
        ),
      },
      {
        name: "MONITORING",
        color: "#384551",
        values: availableMonths.map(
          (mk) =>
            cohortFilteredReports.filter(
              (r) =>
                getMonthKey(r.counselingDate) === mk &&
                normalizeStatusLabel(r.status) === "MONITORING"
            ).length
        ),
      },
      {
        name: "REFERRAL",
        color: "#EC407A",
        values: availableMonths.map(
          (mk) =>
            cohortFilteredReports.filter(
              (r) =>
                getMonthKey(r.counselingDate) === mk &&
                normalizeStatusLabel(r.status) === "REFERRAL"
            ).length
        ),
      },
    ];
  }, [availableMonths, cohortFilteredReports]);

  // Matrix day 1..31 for selected month
  const matrixMonthKey =
    monthFilter !== "ALL"
      ? monthFilter
      : availableMonths[availableMonths.length - 1] || "2026-07";

  const matrixMonthReports = useMemo(
    () => cohortFilteredReports.filter((r) => getMonthKey(r.counselingDate) === matrixMonthKey),
    [cohortFilteredReports, matrixMonthKey]
  );

  const exportCsvSummary = () => {
    const lines: string[] = [
      "KATEGORI ANALISA,ITEM,JUMLAH,PERSENTASE",
      ...gradePieData.map(
        (d) =>
          `"Sebaran Tingkat","${d.name}",${d.value},${totalCount > 0 ? ((d.value / totalCount) * 100).toFixed(1) : 0}%`
      ),
      ...programPieData.map(
        (d) =>
          `"Kategori Program","${d.name}",${d.value},${totalCount > 0 ? ((d.value / totalCount) * 100).toFixed(1) : 0}%`
      ),
      ...aspectPieData.map(
        (d) =>
          `"Aspek Masalah","${d.name}",${d.value},${totalCount > 0 ? ((d.value / totalCount) * 100).toFixed(1) : 0}%`
      ),
      ...indicatorData.map(
        (d) =>
          `"Indikator Masalah","${d.name}",${d.value},${totalCount > 0 ? ((d.value / totalCount) * 100).toFixed(1) : 0}%`
      ),
      ...behaviorData.map(
        (d) =>
          `"Item Perilaku","${d.name}",${d.value},${totalCount > 0 ? ((d.value / totalCount) * 100).toFixed(1) : 0}%`
      ),
      ...levelPieData.map(
        (d) =>
          `"Level Masalah","${d.name}",${d.value},${totalCount > 0 ? ((d.value / totalCount) * 100).toFixed(1) : 0}%`
      ),
      ...statusData.map(
        (d) =>
          `"Status Kasus","${d.name}",${d.value},${totalCount > 0 ? ((d.value / totalCount) * 100).toFixed(1) : 0}%`
      ),
      ...actionData.map(
        (d) =>
          `"Tindakan Kasus","${d.name}",${d.value},${totalCount > 0 ? ((d.value / totalCount) * 100).toFixed(1) : 0}%`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-konseling-${monthFilter === "ALL" ? "semester" : monthFilter}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const scopeLabel =
    monthFilter === "ALL"
      ? "Seluruh Bulan Aktif (TA 2026/2027)"
      : `Bulan ${formatMonthLabel(monthFilter)}`;

  return (
    <div className="space-y-6">
      {/* Official Print Header (Only visible on Print / PDF) */}
      <div className="hidden print:block text-center border-b-2 border-[#384551] pb-3 mb-4">
        <p className="text-sm font-bold uppercase tracking-wide" style={{ color: "#384551" }}>
          REKAPITULASI &amp; GRAFIK COUNSELING RECORD
        </p>
        <p className="text-xs font-semibold">
          UNIT : BIMBINGAN DAN KONSELING &middot; STUDENT ADVISOR CENTER (SAC)
        </p>
        <p className="text-xs">GLOBAL ISLAMIC SCHOOL 2 SERPONG &middot; {scopeLabel}</p>
      </div>

      {/* Screen Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: "#384551" }}>
            Rekapitulasi &amp; Grafik Konseling
          </h2>
          <p className="text-sm mt-0.5" style={{ color: "#697a8d" }}>
            Visualisasi otomatis 15 grafik rekapitulasi semester (CHART RK) &amp; laporan bulanan SAC GIS 2.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={exportCsvSummary}
            className="flex items-center px-3.5 py-2 text-xs font-semibold rounded-md border border-[#d9dee3] bg-white text-[#566a7f] hover:bg-[#f5f5f9] transition-colors"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="sneat-btn-primary flex items-center px-3.5 py-2 text-xs font-semibold rounded-md"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5" /> Cetak Laporan PDF
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="sneat-card p-4 sm:p-5 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide" style={{ color: "#566a7f" }}>
            <Filter className="w-4 h-4" style={{ color: "#696cff" }} />
            <span>Filter Analisa: {scopeLabel}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Bulan (Semester)</option>
              {availableMonths.map((mk) => (
                <option key={mk} value={mk}>
                  {formatMonthLabel(mk)}
                </option>
              ))}
            </select>
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Tingkat (10–12)</option>
              <option value="10">Kelas 10 (X)</option>
              <option value="11">Kelas 11 (XI)</option>
              <option value="12">Kelas 12 (XII)</option>
            </select>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Program (Fullday/Boarding)</option>
              <option value="FULLDAY">FULLDAY (Reguler)</option>
              <option value="BOARDING">BOARDING (Ma&apos;had)</option>
            </select>
          </div>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="sneat-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            Total Kasus
          </p>
          <p className="text-2xl font-bold mt-1" style={{ color: "#384551" }}>
            {totalCount}
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: "#697a8d" }}>
            {monthFilter === "ALL" ? `${availableMonths.length} bulan tercatat` : formatMonthLabel(monthFilter)}
          </p>
        </div>
        <div className="sneat-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            Case Closed
          </p>
          <p className="text-2xl font-bold mt-1" style={{ color: "#71dd37" }}>
            {closedCount}
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: "#697a8d" }}>
            {totalCount > 0 ? Math.round((closedCount / totalCount) * 100) : 0}% terselesaikan
          </p>
        </div>
        <div className="sneat-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            Monitoring
          </p>
          <p className="text-2xl font-bold mt-1" style={{ color: "#03c3ec" }}>
            {monitoringCount}
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: "#697a8d" }}>
            Dalam pemantauan
          </p>
        </div>
        <div className="sneat-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            Referral
          </p>
          <p className="text-2xl font-bold mt-1" style={{ color: "#ffab00" }}>
            {referralCount}
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: "#697a8d" }}>
            Rujukan psikolog / ahli
          </p>
        </div>
        <div className="sneat-card p-4 col-span-2 sm:col-span-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            Berat &amp; Khusus
          </p>
          <p className="text-2xl font-bold mt-1" style={{ color: "#ff3e1d" }}>
            {criticalCount}
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: "#697a8d" }}>
            Prioritas penanganan
          </p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {(
          [
            {
              id: "DISTRIBUTION",
              label: "Grafik Sebaran Kategori",
              icon: PieChart,
            },
            {
              id: "TREND",
              label: "Grafik Tren Bulanan",
              icon: TrendingUp,
            },
            {
              id: "MATRIX",
              label: "Matriks 1–31 & Tabel Analisa",
              icon: Table2,
            },
          ] as { id: AnalyticsTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="inline-flex items-center px-4 py-2 rounded-md text-xs font-semibold transition-all border"
              style={{
                background: active ? "#696cff" : "#ffffff",
                color: active ? "#ffffff" : "#566a7f",
                borderColor: active ? "#696cff" : "#d9dee3",
                boxShadow: active ? "0 2px 6px rgba(105,108,255,0.28)" : "none",
              }}
            >
              <Icon className="w-3.5 h-3.5 mr-1.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* === SUB-TAB 1: MONTHLY TREND CHARTS (Doc 3 Page 1, 3, 4) === */}
      {activeTab === "TREND" && (
        <div className="space-y-6">
          <ChartCard
            title="COUNSELING RECORD CHART PER BULAN"
            subtitle="Grafik area bertumpuk seluruh indikator masalah (BR, SB, IR, UD, AA, IS, CP) beserta total per bulan"
            badge="Area Bertumpuk"
            height={360}
            exportFileName="counseling-record-chart-per-bulan"
            option={buildMultiSeriesLineOption({
              xLabels: monthLabels,
              isMobile,
              stacked: true,
              seriesList: [
                ...indicatorMonthlySeries.map((s) => ({
                  ...s,
                  isArea: true,
                  stack: "total_indikator",
                })),
                {
                  name: "Jumlah Keseluruhan",
                  color: "#384551",
                  values: monthlyTotals,
                  isArea: false,
                },
              ],
            })}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="GRAFIK KASUS PER BULAN"
              subtitle="Tren jumlah total kasus bimbingan konseling per bulan"
              height={320}
              exportFileName="grafik-kasus-per-bulan"
              option={buildMultiSeriesLineOption({
                xLabels: monthLabels,
                isMobile,
                seriesList: [
                  {
                    name: "Jumlah Kasus",
                    color: "#4285F4",
                    values: monthlyTotals,
                  },
                ],
              })}
            />

            <ChartCard
              title="PROPORSI KASUS PER BULAN"
              subtitle="Perbandingan persentase distribusi kasus antarbulan"
              height={320}
              exportFileName="proporsi-kasus-per-bulan"
              option={buildPieOption({
                data: monthPieData,
                isMobile,
              })}
            />
          </div>

          <ChartCard
            title="REKAPITULASI ITEM KASUS"
            subtitle="Pergerakan bulanan tiap kode indikator masalah (BR, SB, IR, UD, AA, IS, CP)"
            height={360}
            exportFileName="rekapitulasi-item-kasus"
            option={buildMultiSeriesLineOption({
              xLabels: monthLabels,
              isMobile,
              seriesList: indicatorMonthlySeries,
            })}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="REKAPITULASI STATUS KASUS"
              subtitle="Tren bulanan status penyelesaian (Case Closed, Monitoring, Referral)"
              height={320}
              exportFileName="rekapitulasi-status-kasus"
              option={buildMultiSeriesLineOption({
                xLabels: monthLabels,
                isMobile,
                seriesList: statusMonthlySeries,
              })}
            />

            <ChartCard
              title="REKAPITULASI STATUS KASUS PER BULAN"
              subtitle="Perbandingan volume total terhadap status Case Closed, Monitoring & Referral"
              height={320}
              exportFileName="rekapitulasi-status-kasus-per-bulan"
              option={buildMultiSeriesLineOption({
                xLabels: monthLabels,
                isMobile,
                seriesList: [
                  {
                    name: "JUMLAH TOTAL",
                    color: "#34A853",
                    values: monthlyTotals,
                    isArea: true,
                  },
                  ...statusMonthlySeries.map((s) => ({ ...s, isArea: true })),
                ],
              })}
            />
          </div>
        </div>
      )}

      {/* === SUB-TAB 2: CATEGORY & DISTRIBUTION CHARTS (Doc 1 + Doc 3) === */}
      {activeTab === "DISTRIBUTION" && (
        <div className="space-y-6">
          {/* Row 1: Class & Grade Tier */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <ChartCard
              className="lg:col-span-7"
              title="SEBARAN DATA KONSELING PER KELAS"
              subtitle={`Distribusi kasus tiap rombel kelas (${scopeLabel})`}
              height={320}
              exportFileName="sebaran-konseling-per-kelas"
              option={buildVerticalBarOption({
                data: classBarData,
                xAxisTitle: "KELAS",
                yAxisTitle: "JUMLAH",
                isMobile,
              })}
            />
            <ChartCard
              className="lg:col-span-5"
              title="SEBARAN KASUS PER TINGKAT"
              subtitle="Proporsi siswa Kelas 10, 11, dan 12"
              height={320}
              exportFileName="sebaran-kasus-per-tingkat"
              option={buildPieOption({
                data: gradePieData,
                isMobile,
              })}
            />
          </div>

          {/* Row 2: Fullday vs Boarding + Aspek Masalah + Level Masalah */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ChartCard
              title="KATEGORI KELAS (FULLDAY / BOARDING)"
              subtitle="Perbandingan program Reguler & Ma'had"
              height={300}
              exportFileName="kategori-kelas-fullday-boarding"
              option={buildPieOption({
                data: programPieData,
                isMobile,
              })}
            />
            <ChartCard
              title="ASPEK MASALAH"
              subtitle="Pribadi, Sosial, Belajar, Karir"
              height={300}
              exportFileName="sebaran-aspek-masalah"
              option={buildPieOption({
                data: aspectPieData,
                isMobile,
              })}
            />
            <ChartCard
              className="md:col-span-2 lg:col-span-1"
              title="LEVEL MASALAH"
              subtitle="Ringan, Sedang, Berat, Khusus"
              height={300}
              exportFileName="sebaran-level-masalah"
              option={buildPieOption({
                data: levelPieData,
                isMobile,
              })}
            />
          </div>

          {/* Row 3: Indikator Masalah + Item Perilaku */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="SEBARAN INDIKATOR MASALAH"
              subtitle="7 Indikator resmi SAC GIS 2 (BR, SB, IR, UD, AA, IS, CP)"
              height={360}
              exportFileName="sebaran-indikator-masalah"
              headerRight={
                <div className="inline-flex rounded-md border border-[#d9dee3] overflow-hidden text-[11px]">
                  <button
                    type="button"
                    onClick={() => setIndicatorStyle("BAR")}
                    className={`px-2 py-1 font-semibold ${
                      indicatorStyle === "BAR"
                        ? "bg-[#696cff] text-white"
                        : "bg-white text-[#566a7f]"
                    }`}
                  >
                    Bar
                  </button>
                  <button
                    type="button"
                    onClick={() => setIndicatorStyle("PIE")}
                    className={`px-2 py-1 font-semibold ${
                      indicatorStyle === "PIE"
                        ? "bg-[#696cff] text-white"
                        : "bg-white text-[#566a7f]"
                    }`}
                  >
                    Pie
                  </button>
                </div>
              }
              option={
                indicatorStyle === "BAR"
                  ? buildHorizontalBarOption({
                      data: indicatorData,
                      xAxisTitle: "JUMLAH",
                      isMobile,
                    })
                  : buildPieOption({ data: indicatorData, isMobile })
              }
            />

            <ChartCard
              title="SEBARAN ITEM PERILAKU"
              subtitle="Frekuensi item perilaku yang muncul di lapangan"
              height={Math.max(360, Math.min(540, behaviorData.length * 30 + 60))}
              exportFileName="sebaran-item-perilaku"
              option={buildHorizontalBarOption({
                data: behaviorData,
                xAxisTitle: "JUMLAH",
                isMobile,
              })}
            />
          </div>

          {/* Row 4: Metode Konseling + Status Kasus + Tindakan Kasus */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ChartCard
              title="METODE KONSELING"
              subtitle="Individual, Classical, Kelompok, Home Visit"
              height={310}
              exportFileName="sebaran-metode-konseling"
              option={buildPieOption({
                data: methodPieData,
                isMobile,
              })}
            />

            <ChartCard
              title="STATUS KONSELING / KASUS"
              subtitle="Case Closed, Monitoring, Referral"
              height={310}
              exportFileName="sebaran-status-kasus"
              headerRight={
                <div className="inline-flex rounded-md border border-[#d9dee3] overflow-hidden text-[11px]">
                  <button
                    type="button"
                    onClick={() => setStatusStyle("BAR")}
                    className={`px-2 py-1 font-semibold ${
                      statusStyle === "BAR"
                        ? "bg-[#696cff] text-white"
                        : "bg-white text-[#566a7f]"
                    }`}
                  >
                    Bar
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusStyle("PIE")}
                    className={`px-2 py-1 font-semibold ${
                      statusStyle === "PIE"
                        ? "bg-[#696cff] text-white"
                        : "bg-white text-[#566a7f]"
                    }`}
                  >
                    Pie
                  </button>
                </div>
              }
              option={
                statusStyle === "BAR"
                  ? buildVerticalBarOption({
                      data: statusData,
                      xAxisTitle: "STATUS",
                      yAxisTitle: "JUMLAH",
                      isMobile,
                    })
                  : buildPieOption({ data: statusData, isMobile })
              }
            />

            <ChartCard
              className="md:col-span-2 lg:col-span-1"
              title="TINDAKAN KASUS"
              subtitle="Clear, Nasihat, Surat Komitmen & SP"
              height={310}
              exportFileName="sebaran-tindakan-kasus"
              headerRight={
                <div className="inline-flex rounded-md border border-[#d9dee3] overflow-hidden text-[11px]">
                  <button
                    type="button"
                    onClick={() => setActionStyle("BAR")}
                    className={`px-2 py-1 font-semibold ${
                      actionStyle === "BAR"
                        ? "bg-[#696cff] text-white"
                        : "bg-white text-[#566a7f]"
                    }`}
                  >
                    Bar
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionStyle("PIE")}
                    className={`px-2 py-1 font-semibold ${
                      actionStyle === "PIE"
                        ? "bg-[#696cff] text-white"
                        : "bg-white text-[#566a7f]"
                    }`}
                  >
                    Pie
                  </button>
                </div>
              }
              option={
                actionStyle === "BAR"
                  ? buildVerticalBarOption({
                      data: actionData,
                      xAxisTitle: "TINDAKAN",
                      yAxisTitle: "JUMLAH",
                      isMobile,
                    })
                  : buildPieOption({ data: actionData, isMobile })
              }
            />
          </div>
        </div>
      )}

      {/* === SUB-TAB 3: DAILY MATRIX (1-31) & TABLES 1.1-10 === */}
      {activeTab === "MATRIX" && (
        <div className="space-y-6">
          {/* Matrix 1..31 Card */}
          <div className="sneat-card overflow-hidden">
            <div className="px-4 sm:px-5 py-4 border-b border-[#eceef1] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" style={{ color: "#696cff" }} />
                <div>
                  <h3 className="text-sm sm:text-base font-semibold" style={{ color: "#384551" }}>
                    Matriks Rekapitulasi Harian (Tanggal 1–31) — {formatMonthLabel(matrixMonthKey)}
                  </h3>
                  <p className="text-xs" style={{ color: "#a1acb8" }}>
                    Dihitung otomatis dari Jurnal Konseling harian
                  </p>
                </div>
              </div>
              {monthFilter === "ALL" && availableMonths.length > 0 && (
                <select
                  value={matrixMonthKey}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  className="sneat-input !w-auto px-3 py-1.5 text-xs font-medium cursor-pointer"
                >
                  {availableMonths.map((mk) => (
                    <option key={mk} value={mk}>
                      {formatMonthLabel(mk)}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-[#eceef1] bg-[#fff9db]">
                    <th className="px-2 py-2 font-bold text-left sticky left-0 bg-[#fff9db] min-w-[190px] border-r border-[#eceef1]" style={{ color: "#384551" }}>
                      JENIS KASUS (INDIKATOR)
                    </th>
                    {Array.from({ length: 31 }, (_, i) => (
                      <th key={i} className="px-1.5 py-2 font-semibold min-w-[24px] border-r border-[#eceef1]" style={{ color: "#566a7f" }}>
                        {i + 1}
                      </th>
                    ))}
                    <th className="px-2.5 py-2 font-bold bg-[#e0f7fa] border-r border-[#eceef1]" style={{ color: "#006064" }}>
                      JML
                    </th>
                    <th className="px-2 py-2 font-bold bg-[#e8fadf] border-r border-[#eceef1]" style={{ color: "#52a822" }}>
                      CLOSED
                    </th>
                    <th className="px-2 py-2 font-bold bg-[#fff2d6] border-r border-[#eceef1]" style={{ color: "#c98600" }}>
                      MON
                    </th>
                    <th className="px-2 py-2 font-bold bg-[#ffe0db]" style={{ color: "#d62d10" }}>
                      REF
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {OFFICIAL_INDICATORS.map((def, idx) => {
                    const rowReports = matrixMonthReports.filter(
                      (r) => getIndicatorCode(r.indicator) === def.code
                    );
                    const rowClosed = rowReports.filter(
                      (r) => normalizeStatusLabel(r.status) === "CASE CLOSED"
                    ).length;
                    const rowMon = rowReports.filter(
                      (r) => normalizeStatusLabel(r.status) === "MONITORING"
                    ).length;
                    const rowRef = rowReports.filter(
                      (r) => normalizeStatusLabel(r.status) === "REFERRAL"
                    ).length;
                    return (
                      <tr key={def.code} className="hover:bg-[#f5f5f9]">
                        <td className="px-2.5 py-2 text-left font-semibold sticky left-0 bg-white border-r border-[#eceef1]" style={{ color: "#384551" }}>
                          {idx + 1}. {def.shortLabel}
                        </td>
                        {Array.from({ length: 31 }, (_, dIdx) => {
                          const dayNum = dIdx + 1;
                          const cnt = rowReports.filter((r) => {
                            const dd = parseInt(r.counselingDate.slice(8, 10), 10);
                            return dd === dayNum;
                          }).length;
                          return (
                            <td
                              key={dayNum}
                              className={`px-1 py-2 border-r border-[#eceef1] ${
                                cnt > 0 ? "font-bold bg-[#e7e7ff]/70" : ""
                              }`}
                              style={{ color: cnt > 0 ? "#696cff" : "#b4bdc6" }}
                            >
                              {cnt}
                            </td>
                          );
                        })}
                        <td className="px-2 py-2 font-bold bg-[#e0f7fa]/50 border-r border-[#eceef1]" style={{ color: "#006064" }}>
                          {rowReports.length}
                        </td>
                        <td className="px-2 py-2 font-semibold border-r border-[#eceef1]" style={{ color: "#52a822" }}>
                          {rowClosed}
                        </td>
                        <td className="px-2 py-2 font-semibold border-r border-[#eceef1]" style={{ color: "#c98600" }}>
                          {rowMon}
                        </td>
                        <td className="px-2 py-2 font-semibold" style={{ color: "#d62d10" }}>
                          {rowRef}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-[#f5f5f9] font-bold">
                    <td className="px-2.5 py-2 text-left sticky left-0 bg-[#f5f5f9] border-r border-[#eceef1]" style={{ color: "#384551" }}>
                      JUMLAH TOTAL
                    </td>
                    {Array.from({ length: 31 }, (_, dIdx) => {
                      const dayNum = dIdx + 1;
                      const cnt = matrixMonthReports.filter(
                        (r) => parseInt(r.counselingDate.slice(8, 10), 10) === dayNum
                      ).length;
                      return (
                        <td key={dayNum} className="px-1 py-2 border-r border-[#eceef1]" style={{ color: cnt > 0 ? "#384551" : "#b4bdc6" }}>
                          {cnt}
                        </td>
                      );
                    })}
                    <td className="px-2 py-2 border-r border-[#eceef1]" style={{ color: "#384551" }}>
                      {matrixMonthReports.length}
                    </td>
                    <td className="px-2 py-2 border-r border-[#eceef1]" style={{ color: "#52a822" }}>
                      {matrixMonthReports.filter((r) => normalizeStatusLabel(r.status) === "CASE CLOSED").length}
                    </td>
                    <td className="px-2 py-2 border-r border-[#eceef1]" style={{ color: "#c98600" }}>
                      {matrixMonthReports.filter((r) => normalizeStatusLabel(r.status) === "MONITORING").length}
                    </td>
                    <td className="px-2 py-2" style={{ color: "#d62d10" }}>
                      {matrixMonthReports.filter((r) => normalizeStatusLabel(r.status) === "REFERRAL").length}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Tables 1.1 - 8 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalisaTable
              title="Tabel 1.1 : Analisa Jumlah Sebaran Kasus Per Tingkat"
              colHeader="Tingkat"
              rows={gradePieData}
              total={totalCount}
            />
            <AnalisaTable
              title="Tabel 1.2 : Analisa Sebaran Kategori Kelas"
              colHeader="Kategori Kelas"
              rows={programPieData}
              total={totalCount}
            />
            <AnalisaTable
              title="Tabel 2 : Analisa Sebaran Indikator Masalah"
              colHeader="Indikator"
              rows={indicatorData}
              total={totalCount}
            />
            <AnalisaTable
              title="Tabel 3 : Analisa Sebaran Item Perilaku"
              colHeader="Item Perilaku"
              rows={behaviorData}
              total={totalCount}
            />
            <AnalisaTable
              title="Tabel 4 : Analisa Sebaran Level Masalah"
              colHeader="Level"
              rows={levelPieData}
              total={totalCount}
            />
            <AnalisaTable
              title="Tabel 5 : Analisa Metode Penanganan Kasus"
              colHeader="Metode"
              rows={methodPieData}
              total={totalCount}
            />
            <AnalisaTable
              title="Tabel 6 : Analisa Topik / Aspek Masalah"
              colHeader="Aspek Masalah"
              rows={aspectPieData}
              total={totalCount}
            />
            <AnalisaTable
              title="Tabel 7 : Analisa Status Kasus"
              colHeader="Status"
              rows={statusData}
              total={totalCount}
            />
            <AnalisaTable
              title="Tabel 7.1 : Analisa Sebaran Tindakan Kasus"
              colHeader="Tindakan"
              rows={actionData}
              total={totalCount}
            />
            <AnalisaTable
              title="Tabel 8 : Analisa Jumlah Kasus Per Bulan"
              colHeader="Bulan"
              rows={monthPieData}
              total={cohortFilteredReports.length}
            />
          </div>
        </div>
      )}

      {/* Official Print Signature Footer */}
      <div className="hidden print:grid grid-cols-3 gap-6 pt-8 text-center text-xs" style={{ color: "#384551" }}>
        <div>
          <p className="font-semibold">Mengetahui,</p>
          <p className="mb-14">Kepala Sekolah (Principal)</p>
          <p className="font-bold underline">Dwi Kurniawati, S.Pd., Gr.</p>
        </div>
        <div>
          <p className="font-semibold">Mengetahui,</p>
          <p className="mb-14">Wakil Kesiswaan (Vice Principal)</p>
          <p className="font-bold underline">Rahmat, S.Pd. / Firsti Ristiana, M.Pd.</p>
        </div>
        <div>
          <p className="font-semibold">Tangerang Selatan, 2026</p>
          <p className="mb-14">Guru Bimbingan Konseling (SAC)</p>
          <p className="font-bold underline">Janice Omar Javier, S.Psi.</p>
        </div>
      </div>

      {/* Quick shortcut footer hint */}
      <div className="sneat-card p-4 flex flex-wrap items-center justify-between gap-2 text-xs print:hidden" style={{ color: "#697a8d" }}>
        <span className="flex items-center gap-1.5">
          <BarChart3 className="w-4 h-4" style={{ color: "#696cff" }} />
          Seluruh grafik dihitung otomatis dari database Supabase &middot; klik ikon unduh pada sudut kanan atas kartu untuk menyimpan gambar PNG.
        </span>
      </div>
    </div>
  );
}
