"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlumniRecord } from "@/types";
import {
  HISTORICAL_CAMPUS_DRILLDOWNS,
  HISTORICAL_COHORT_ACCEPTANCE,
  HISTORICAL_PTN_BY_COHORT,
  HISTORICAL_PTS_ANGKATAN_9,
  HISTORICAL_STUDY_ABROAD_COUNTRIES,
  HISTORICAL_STUDY_ABROAD_UNIVS,
  HISTORICAL_TOP_CAMPUSES_1_10,
  getAlumniCohort,
  getAlumniSubPathway,
  normalizeCampusShortName,
  normalizeOverseasCountry,
  normalizePtnBucket,
} from "@/lib/alumni-analytics";
import {
  CountDatum,
  GS_PALETTE,
  buildGroupedBarOption,
  buildHorizontalBarOption,
  buildMultiSeriesLineOption,
  buildPieOption,
  buildVerticalBarOption,
  countByKey,
} from "@/lib/chart-builders";
import { ChartCard } from "@/components/charts/EChartCanvas";
import {
  Archive,
  Award,
  BarChart3,
  Building2,
  Database,
  Filter,
  Globe,
  GraduationCap,
  Info,
  Printer,
  TrendingUp,
} from "lucide-react";

interface AlumniAnalyticsSectionProps {
  alumni: AlumniRecord[];
}

type AnalyticsSourceMode = "ARCHIVE" | "LIVE";
type AbPtsView = "ABROAD_UNIV" | "PTS_UNIV";

export function AlumniAnalyticsSection({ alumni }: AlumniAnalyticsSectionProps) {
  const [sourceMode, setSourceMode] = useState<AnalyticsSourceMode>("ARCHIVE");
  const [selectedCampusCode, setSelectedCampusCode] = useState<string>("UI");
  const [selectedLiveCampus, setSelectedLiveCampus] = useState<string>("");
  const [abPtsView, setAbPtsView] = useState<AbPtsView>("ABROAD_UNIV");
  const [liveCohortFilter, setLiveCohortFilter] = useState<string>("ALL");
  const [livePathwayFilter, setLivePathwayFilter] = useState<string>("ALL");
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // ========================== ARCHIVE DATA OPTIONS ==========================
  const archivePtnTotalOption = useMemo(
    () =>
      buildVerticalBarOption({
        data: HISTORICAL_PTN_BY_COHORT.map((c, idx) => ({
          name: `Akt ${c.angkatan}`,
          value: c.ptnTotal,
          color: idx >= 8 ? "#696cff" : "#4285F4",
        })),
        xAxisTitle: "ANGKATAN",
        yAxisTitle: "ALUMNI PTN",
        isMobile,
      }),
    [isMobile]
  );

  const archiveGroupedPtnOption = useMemo(
    () =>
      buildGroupedBarOption({
        xLabels: HISTORICAL_PTN_BY_COHORT.map((c) => `Akt ${c.angkatan}`),
        seriesList: [
          {
            name: "SNBP (Rapor)",
            values: HISTORICAL_PTN_BY_COHORT.map((c) => c.snbp),
            color: "#34A853",
          },
          {
            name: "SNBT (UTBK)",
            values: HISTORICAL_PTN_BY_COHORT.map((c) => c.snbt),
            color: "#4285F4",
          },
          {
            name: "Mandiri / IUP / PPKB",
            values: HISTORICAL_PTN_BY_COHORT.map((c) => c.mandiri),
            color: "#FF6D01",
          },
        ],
        xAxisTitle: "ANGKATAN",
        yAxisTitle: "JUMLAH ALUMNI",
        isMobile,
      }),
    [isMobile]
  );

  const archiveSnbpOption = useMemo(
    () =>
      buildVerticalBarOption({
        data: HISTORICAL_PTN_BY_COHORT.map((c) => ({
          name: `Akt ${c.angkatan}`,
          value: c.snbp,
          color: "#34A853",
        })),
        xAxisTitle: "ANGKATAN",
        yAxisTitle: "ALUMNI SNBP",
        isMobile,
      }),
    [isMobile]
  );

  const archiveSnbtOption = useMemo(
    () =>
      buildVerticalBarOption({
        data: HISTORICAL_PTN_BY_COHORT.map((c) => ({
          name: `Akt ${c.angkatan}`,
          value: c.snbt,
          color: "#00ACC1",
        })),
        xAxisTitle: "ANGKATAN",
        yAxisTitle: "ALUMNI SNBT",
        isMobile,
      }),
    [isMobile]
  );

  const activeArchiveCampus = useMemo(
    () =>
      HISTORICAL_CAMPUS_DRILLDOWNS.find((c) => c.code === selectedCampusCode) ||
      HISTORICAL_CAMPUS_DRILLDOWNS[0],
    [selectedCampusCode]
  );

  const buildArchiveCampusSeries = (values: number[], color: string) =>
    activeArchiveCampus.cohorts
      .map((cohort, idx) => ({
        name: `Angkatan ${cohort}`,
        value: values[idx] ?? 0,
        color,
      }))
      .reverse();

  const archiveCampusAllOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: buildArchiveCampusSeries(activeArchiveCampus.allPathways, "#4285F4"),
        xAxisTitle: "JUMLAH ALUMNI",
        isMobile,
        preserveOrder: true,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeArchiveCampus, isMobile]
  );

  const archiveCampusSnbpOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: buildArchiveCampusSeries(activeArchiveCampus.snbp, "#34A853"),
        xAxisTitle: "ALUMNI SNBP",
        isMobile,
        preserveOrder: true,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeArchiveCampus, isMobile]
  );

  const archiveCampusSnbtOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: buildArchiveCampusSeries(activeArchiveCampus.snbt, "#00ACC1"),
        xAxisTitle: "ALUMNI SNBT",
        isMobile,
        preserveOrder: true,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeArchiveCampus, isMobile]
  );

  const archiveCampusMandiriOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: buildArchiveCampusSeries(activeArchiveCampus.mandiri, "#FF6D01"),
        xAxisTitle: "ALUMNI MANDIRI",
        isMobile,
        preserveOrder: true,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeArchiveCampus, isMobile]
  );

  const archiveTopCampusesOption = useMemo(
    () =>
      buildHorizontalBarOption({
        data: HISTORICAL_TOP_CAMPUSES_1_10.slice(0, 15).map((item, i) => ({
          name: item.name,
          value: item.value,
          color: GS_PALETTE[i % GS_PALETTE.length],
        })),
        xAxisTitle: "TOTAL ALUMNI",
        isMobile,
      }),
    [isMobile]
  );

  const archiveChannelPieOption = useMemo(
    () =>
      buildPieOption({
        data: [
          { name: "Mandiri / IUP / PPKB", value: 197, color: "#FF6D01" },
          { name: "SNBT (UTBK)", value: 96, color: "#4285F4" },
          { name: "SNBP (Rapor)", value: 29, color: "#34A853" },
        ],
        donut: true,
        isMobile,
      }),
    [isMobile]
  );

  const archiveAbroadCountriesOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: HISTORICAL_STUDY_ABROAD_COUNTRIES.map((d, i) => ({
          name: d.name,
          value: d.value,
          color: GS_PALETTE[(i + 3) % GS_PALETTE.length],
        })),
        xAxisTitle: "ALUMNI STUDY ABROAD",
        isMobile,
      }),
    [isMobile]
  );

  const archiveAbroadOrPtsOpt = useMemo(() => {
    const source =
      abPtsView === "ABROAD_UNIV" ? HISTORICAL_STUDY_ABROAD_UNIVS : HISTORICAL_PTS_ANGKATAN_9;
    return buildHorizontalBarOption({
      data: source.slice(0, 12).map((d, i) => ({
        name: d.name,
        value: d.value,
        color: abPtsView === "ABROAD_UNIV" ? GS_PALETTE[(i + 2) % GS_PALETTE.length] : "#5C6BC0",
      })),
      xAxisTitle: "JUMLAH ALUMNI",
      isMobile,
    });
  }, [abPtsView, isMobile]);

  const archiveAcceptancePctOpt = useMemo(
    () =>
      buildMultiSeriesLineOption({
        xLabels: HISTORICAL_COHORT_ACCEPTANCE.map((r) => `Akt ${r.angkatan.replace("Angkatan ", "")}`),
        seriesList: [
          {
            name: "Total Siswa",
            values: HISTORICAL_COHORT_ACCEPTANCE.map((r) => r.totalStudents),
            color: "#78909C",
            isArea: false,
          },
          {
            name: "Diterima PTN",
            values: HISTORICAL_COHORT_ACCEPTANCE.map((r) => r.ptnAccepted),
            color: "#4285F4",
            isArea: true,
          },
          {
            name: "Persentase PTN (%)",
            values: HISTORICAL_COHORT_ACCEPTANCE.map((r) => Math.round(r.pct)),
            color: "#34A853",
            isArea: false,
          },
        ],
        isMobile,
      }),
    [isMobile]
  );

  const archiveIpaIpsOpt = useMemo(() => {
    const withTrack = HISTORICAL_COHORT_ACCEPTANCE.filter((r) => r.ipa !== null && r.ips !== null);
    return buildGroupedBarOption({
      xLabels: withTrack.map((r) => `Akt ${r.angkatan.replace("Angkatan ", "")}`),
      seriesList: [
        { name: "Rumpun IPA", values: withTrack.map((r) => r.ipa || 0), color: "#4285F4" },
        { name: "Rumpun IPS", values: withTrack.map((r) => r.ips || 0), color: "#FBBC04" },
      ],
      xAxisTitle: "ANGKATAN 1–6",
      yAxisTitle: "LULUSAN PTN",
      isMobile,
    });
  }, [isMobile]);

  // ========================== LIVE DATABASE COMPUTATION ==========================
  const liveCohorts = useMemo(() => {
    const nums = new Set<number>();
    for (const a of alumni) {
      const c = getAlumniCohort(a);
      if (c) nums.add(c);
    }
    return Array.from(nums).sort((a, b) => a - b);
  }, [alumni]);

  const filteredLiveAlumni = useMemo(() => {
    return alumni.filter((a) => {
      const c = getAlumniCohort(a);
      const matchCohort = liveCohortFilter === "ALL" || String(c) === liveCohortFilter;
      const matchPathway = livePathwayFilter === "ALL" || a.pathway === livePathwayFilter;
      return matchCohort && matchPathway;
    });
  }, [alumni, liveCohortFilter, livePathwayFilter]);

  const liveByCohortCounts = useMemo(() => {
    const cohorts = liveCohorts.length > 0 ? liveCohorts : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    return cohorts.map((c) => {
      const inCohort = filteredLiveAlumni.filter((a) => getAlumniCohort(a) === c);
      const ptnOnly = inCohort.filter((a) => a.pathway === "PTN");
      let snbp = 0;
      let snbt = 0;
      let mandiri = 0;
      for (const a of ptnOnly) {
        const b = normalizePtnBucket(getAlumniSubPathway(a));
        if (b === "SNBP") snbp++;
        else if (b === "SNBT") snbt++;
        else mandiri++;
      }
      return {
        cohort: c,
        label: `Akt ${c}`,
        totalAll: inCohort.length,
        ptnTotal: ptnOnly.length,
        snbp,
        snbt,
        mandiri,
      };
    });
  }, [filteredLiveAlumni, liveCohorts]);

  const livePtnByCohortOpt = useMemo(
    () =>
      buildVerticalBarOption({
        data: liveByCohortCounts.map((c, idx) => ({
          name: c.label,
          value: c.ptnTotal,
          color: GS_PALETTE[idx % GS_PALETTE.length],
        })),
        xAxisTitle: "ANGKATAN",
        yAxisTitle: "ALUMNI PTN",
        isMobile,
      }),
    [liveByCohortCounts, isMobile]
  );

  const livePathwayPieOpt = useMemo(
    () =>
      buildPieOption({
        data: countByKey(filteredLiveAlumni, (a) => a.pathway, {
          PTN: "#4285F4",
          PTS: "#5C6BC0",
          "Luar Negeri": "#34A853",
          Kedinasan: "#FBBC04",
          "Bekerja / Wirausaha": "#00ACC1",
        }),
        donut: true,
        isMobile,
      }),
    [filteredLiveAlumni, isMobile]
  );

  const liveSubPathwayBarOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: countByKey(filteredLiveAlumni, (a) => getAlumniSubPathway(a)),
        xAxisTitle: "JUMLAH ALUMNI",
        isMobile,
      }),
    [filteredLiveAlumni, isMobile]
  );

  const liveTopCampusesList = useMemo(
    () => countByKey(filteredLiveAlumni, (a) => normalizeCampusShortName(a.institution)),
    [filteredLiveAlumni]
  );

  const liveTopCampusesOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: liveTopCampusesList.slice(0, 12),
        xAxisTitle: "JUMLAH ALUMNI",
        isMobile,
      }),
    [liveTopCampusesList, isMobile]
  );

  const liveMajorBarOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: countByKey(filteredLiveAlumni, (a) =>
          a.majorOrRole.replace(/^S1\s+|^D4\s+|^D3\s+/i, "").trim()
        ).slice(0, 12),
        xAxisTitle: "ALUMNI",
        isMobile,
      }),
    [filteredLiveAlumni, isMobile]
  );

  const liveAbroadCountryOpt = useMemo(() => {
    const abroad = filteredLiveAlumni.filter((a) => a.pathway === "Luar Negeri");
    return buildHorizontalBarOption({
      data: countByKey(abroad, (a) => normalizeOverseasCountry(a.location)),
      xAxisTitle: "ALUMNI LUAR NEGERI",
      isMobile,
    });
  }, [filteredLiveAlumni, isMobile]);

  const effectiveLiveCampus = useMemo(() => {
    if (selectedLiveCampus && liveTopCampusesList.some((c) => c.name === selectedLiveCampus)) {
      return selectedLiveCampus;
    }
    return liveTopCampusesList[0]?.name || "UI";
  }, [selectedLiveCampus, liveTopCampusesList]);

  const liveCampusDrilldown = useMemo(() => {
    const cohorts = liveCohorts.length > 0 ? liveCohorts : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const matching = filteredLiveAlumni.filter(
      (a) => normalizeCampusShortName(a.institution) === effectiveLiveCampus
    );
    const makeSeries = (bucket?: "SNBP" | "SNBT" | "MANDIRI"): CountDatum[] =>
      cohorts
        .map((c) => {
          const rows = matching.filter((a) => {
            if (getAlumniCohort(a) !== c) return false;
            if (!bucket) return true;
            const b = normalizePtnBucket(getAlumniSubPathway(a));
            if (bucket === "MANDIRI") return b === "Mandiri / Lainnya";
            return b === bucket;
          });
          return { name: `Angkatan ${c}`, value: rows.length };
        })
        .reverse();

    return {
      total: matching.length,
      allOpt: buildHorizontalBarOption({
        data: makeSeries().map((d) => ({ ...d, color: "#4285F4" })),
        xAxisTitle: "KESELURUHAN",
        isMobile,
        preserveOrder: true,
      }),
      snbpOpt: buildHorizontalBarOption({
        data: makeSeries("SNBP").map((d) => ({ ...d, color: "#34A853" })),
        xAxisTitle: "SNBP",
        isMobile,
        preserveOrder: true,
      }),
      snbtOpt: buildHorizontalBarOption({
        data: makeSeries("SNBT").map((d) => ({ ...d, color: "#00ACC1" })),
        xAxisTitle: "SNBT",
        isMobile,
        preserveOrder: true,
      }),
      mandiriOpt: buildHorizontalBarOption({
        data: makeSeries("MANDIRI").map((d) => ({ ...d, color: "#FF6D01" })),
        xAxisTitle: "MANDIRI / LAINNYA",
        isMobile,
        preserveOrder: true,
      }),
    };
  }, [filteredLiveAlumni, liveCohorts, effectiveLiveCampus, isMobile]);

  const livePtnGroupedOpt = useMemo(
    () =>
      buildGroupedBarOption({
        xLabels: liveByCohortCounts.map((c) => c.label),
        seriesList: [
          {
            name: "SNBP",
            values: liveByCohortCounts.map((c) => c.snbp),
            color: "#34A853",
          },
          {
            name: "SNBT",
            values: liveByCohortCounts.map((c) => c.snbt),
            color: "#4285F4",
          },
          {
            name: "Mandiri / IUP / PPKB",
            values: liveByCohortCounts.map((c) => c.mandiri),
            color: "#FF6D01",
          },
        ],
        xAxisTitle: "ANGKATAN",
        yAxisTitle: "ALUMNI PTN",
        isMobile,
      }),
    [liveByCohortCounts, isMobile]
  );

  return (
    <div className="space-y-6">
      {/* Mode & Action Toolbar */}
      <div className="sneat-card p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSourceMode("ARCHIVE")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-all ${
              sourceMode === "ARCHIVE"
                ? "text-white shadow-sm"
                : "bg-[#f5f5f9] text-[#566a7f] hover:bg-[#ebeef0]"
            }`}
            style={
              sourceMode === "ARCHIVE"
                ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
                : undefined
            }
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Arsip Historis Angkatan 1–10 (SAC)</span>
          </button>

          <button
            type="button"
            onClick={() => setSourceMode("LIVE")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-all ${
              sourceMode === "LIVE"
                ? "text-white shadow-sm"
                : "bg-[#f5f5f9] text-[#566a7f] hover:bg-[#ebeef0]"
            }`}
            style={
              sourceMode === "LIVE"
                ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
                : undefined
            }
          >
            <Database className="w-3.5 h-3.5" />
            <span>Data Live Portal ({alumni.length} Terdata)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {sourceMode === "LIVE" && (
            <>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#566a7f]">
                <Filter className="w-3.5 h-3.5 text-[#a1acb8]" />
              </div>
              <select
                value={liveCohortFilter}
                onChange={(e) => setLiveCohortFilter(e.target.value)}
                className="sneat-input !w-auto px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                <option value="ALL">Semua Angkatan</option>
                {liveCohorts.map((c) => (
                  <option key={c} value={String(c)}>
                    Angkatan {c}
                  </option>
                ))}
              </select>
              <select
                value={livePathwayFilter}
                onChange={(e) => setLivePathwayFilter(e.target.value)}
                className="sneat-input !w-auto px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                <option value="ALL">Semua Jalur</option>
                <option value="PTN">PTN</option>
                <option value="PTS">PTS</option>
                <option value="Luar Negeri">Luar Negeri</option>
                <option value="Kedinasan">Kedinasan</option>
                <option value="Bekerja / Wirausaha">Bekerja / Wirausaha</option>
              </select>
            </>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold text-[#566a7f]"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Grafik</span>
          </button>
        </div>
      </div>

      {/* Info Banner explaining privacy-safe historical aggregate vs live DB */}
      <div
        className="rounded-lg px-4 py-3 flex items-start gap-2.5 text-xs border"
        style={{
          background: sourceMode === "ARCHIVE" ? "#f4f5ff" : "#edfbf3",
          borderColor: sourceMode === "ARCHIVE" ? "#dcdfff" : "#c3eeaa",
          color: "#384551",
        }}
      >
        <Info
          className="w-4 h-4 shrink-0 mt-0.5"
          style={{ color: sourceMode === "ARCHIVE" ? "#696cff" : "#52a822" }}
        />
        <div>
          {sourceMode === "ARCHIVE" ? (
            <p>
              <strong>Mode Arsip Historis (Angkatan 1–10):</strong> Menampilkan rekap agregat resmi
              penerimaan PTN (<b>322 alumni</b>), SNBP (<b>29</b>), SNBT (<b>96</b>), Top Kampus PTN,
              Study Abroad (<b>29 alumni</b>), dan rasio kelulusan PTN tanpa membuka data identitas pribadi siswa.
            </p>
          ) : (
            <p>
              <strong>Mode Data Live Portal ({filteredLiveAlumni.length} Alumni):</strong> Seluruh grafik dihitung
              real-time dari database portal saat ini. Ketika Guru BK menambah, mengedit, atau mengimpor CSV di tab{" "}
              <b>Data Tabel Alumni</b>, visualisasi di bawah langsung menyesuaikan.
            </p>
          )}
        </div>
      </div>

      {sourceMode === "ARCHIVE" ? (
        <div className="space-y-6">
          {/* Archive KPI Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: "Total Diterima PTN (Akt 1–10)", value: "322", accent: "#696cff" },
              { label: "Jalur SNBP (Rapor)", value: "29", accent: "#34A853" },
              { label: "Jalur SNBT (UTBK)", value: "96", accent: "#00ACC1" },
              { label: "Mandiri / IUP / PPKB", value: "197", accent: "#FF6D01" },
              { label: "Study Abroad (Akt 1–9)", value: "29", accent: "#AB47BC" },
            ].map((stat) => (
              <div key={stat.label} className="sneat-card p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#8592a3" }}>
                  {stat.label}
                </p>
                <p className="text-2xl font-bold mt-1" style={{ color: stat.accent }}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Row 1: Overall PTN & Grouped Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Grafik Penerimaan Alumni Jalur PTN Keseluruhan (Angkatan 1–10)"
              subtitle="Total 322 alumni diterima di Perguruan Tinggi Negeri across 10 angkatan"
              option={archivePtnTotalOption}
              exportFileName="grafik-ptn-angkatan-1-10"
              badge="PTN Total: 322"
            />
            <ChartCard
              title="Komparasi Jalur Masuk PTN Per Angkatan (SNBP vs SNBT vs Mandiri)"
              subtitle="Perbandingan distribusi kanal penerimaan pada tiap angkatan"
              option={archiveGroupedPtnOption}
              exportFileName="komparasi-jalur-ptn-1-10"
            />
          </div>

          {/* Row 2: Dedicated SNBP & SNBT Cohort Bars */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Grafik Penerimaan Jalur SNBP Per Angkatan (1–10)"
              subtitle="Seleksi Nasional Berdasarkan Prestasi (Undangan/Rapor) — Total 29 Alumni"
              option={archiveSnbpOption}
              exportFileName="grafik-snbp-angkatan-1-10"
              badge="SNBP: 29"
            />
            <ChartCard
              title="Grafik Penerimaan Jalur SNBT Per Angkatan (1–10)"
              subtitle="Seleksi Nasional Berdasarkan Tes (UTBK) — Total 96 Alumni"
              option={archiveSnbtOption}
              exportFileName="grafik-snbt-angkatan-1-10"
              badge="SNBT: 96"
            />
          </div>

          {/* Row 3: 4-Panel Drilldown Kampus Top */}
          <div className="sneat-card p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#eceef1] pb-4">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2" style={{ color: "#384551" }}>
                  <Building2 className="w-4 h-4 text-[#696cff]" />
                  <span>Drilldown Sebaran Kampus Top PTN Per Angkatan &amp; Jalur</span>
                </h3>
                <p className="text-xs mt-0.5" style={{ color: "#8592a3" }}>
                  Pilih kampus PTN untuk melihat sebaran Keseluruhan, SNBP, SNBT, dan Mandiri tiap angkatan
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HISTORICAL_CAMPUS_DRILLDOWNS.map((campus) => (
                  <button
                    key={campus.code}
                    type="button"
                    onClick={() => setSelectedCampusCode(campus.code)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                      selectedCampusCode === campus.code
                        ? "bg-[#696cff] text-white"
                        : "bg-[#f5f5f9] text-[#566a7f] hover:bg-[#e7e7ff] hover:text-[#696cff]"
                    }`}
                  >
                    {campus.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Campus Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#f9fafb] p-3.5 rounded-lg border border-[#eceef1]">
              <div>
                <span className="text-[11px] font-semibold uppercase" style={{ color: "#8592a3" }}>
                  Kampus Terpilih
                </span>
                <p className="text-sm font-bold truncate" style={{ color: "#384551" }}>
                  {activeArchiveCampus.name}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold uppercase" style={{ color: "#8592a3" }}>
                  Total Keseluruhan
                </span>
                <p className="text-sm font-bold" style={{ color: "#4285F4" }}>
                  {activeArchiveCampus.totalAll} Alumni
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold uppercase" style={{ color: "#8592a3" }}>
                  SNBP / SNBT
                </span>
                <p className="text-sm font-bold" style={{ color: "#34A853" }}>
                  {activeArchiveCampus.totalSnbp} SNBP &middot; {activeArchiveCampus.totalSnbt} SNBT
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold uppercase" style={{ color: "#8592a3" }}>
                  Mandiri / SIMAK / PPKB
                </span>
                <p className="text-sm font-bold" style={{ color: "#FF6D01" }}>
                  {activeArchiveCampus.totalMandiri} Alumni
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ChartCard
                title={`Keseluruhan Jalur — ${activeArchiveCampus.code}`}
                subtitle={activeArchiveCampus.name}
                option={archiveCampusAllOpt}
                height={290}
                exportFileName={`drilldown-${activeArchiveCampus.code.toLowerCase()}-all`}
              />
              <ChartCard
                title={`Jalur SNBP — ${activeArchiveCampus.code}`}
                subtitle="Penerimaan lewat jalur undangan rapor"
                option={archiveCampusSnbpOpt}
                height={290}
                exportFileName={`drilldown-${activeArchiveCampus.code.toLowerCase()}-snbp`}
              />
              <ChartCard
                title={`Jalur SNBT — ${activeArchiveCampus.code}`}
                subtitle="Penerimaan lewat jalur tes tulis UTBK"
                option={archiveCampusSnbtOpt}
                height={290}
                exportFileName={`drilldown-${activeArchiveCampus.code.toLowerCase()}-snbt`}
              />
              <ChartCard
                title={`Jalur Mandiri / IUP / PPKB — ${activeArchiveCampus.code}`}
                subtitle="SIMAK, SMUP, SM UNDIP, UTUL, PPKB, TS, & IUP"
                option={archiveCampusMandiriOpt}
                height={290}
                exportFileName={`drilldown-${activeArchiveCampus.code.toLowerCase()}-mandiri`}
              />
            </div>
          </div>

          {/* Row 4: Top 15 Campuses & Channel Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Sebaran Top 15 Kampus Alumni (Angkatan 1–10)"
              subtitle="Peringkat kampus dengan penerimaan alumni terbanyak"
              option={archiveTopCampusesOption}
              height={370}
              exportFileName="top-15-kampus-alumni"
            />
            <ChartCard
              title="Proporsi Kanal Penerimaan PTN (Total 322 Alumni)"
              subtitle="Perbandingan kontribusi SNBP, SNBT, dan Mandiri / Kelas Internasional"
              option={archiveChannelPieOption}
              height={370}
              exportFileName="proporsi-kanal-ptn"
            />
          </div>

          {/* Row 5: Study Abroad & PTS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Sebaran Negara Tujuan Study Abroad (Angkatan 1–9)"
              subtitle="Total 29 alumni berkuliah di universitas luar negeri"
              option={archiveAbroadCountriesOpt}
              height={330}
              exportFileName="sebaran-negara-study-abroad"
            />
            <ChartCard
              title={
                abPtsView === "ABROAD_UNIV"
                  ? "Sebaran Universitas Study Abroad"
                  : "Sebaran PTS Populer (Sampel Angkatan 9)"
              }
              subtitle={
                abPtsView === "ABROAD_UNIV"
                  ? "Malaysia, Australia, Amerika Serikat, Jepang, Tiongkok, Singapura"
                  : "Distribusi Perguruan Tinggi Swasta pilihan alumni"
              }
              option={archiveAbroadOrPtsOpt}
              height={330}
              exportFileName={
                abPtsView === "ABROAD_UNIV" ? "sebaran-kampus-abroad" : "sebaran-kampus-pts"
              }
              headerRight={
                <div className="flex rounded-md border border-[#d9dee3] overflow-hidden text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setAbPtsView("ABROAD_UNIV")}
                    className={`px-2.5 py-1 ${
                      abPtsView === "ABROAD_UNIV"
                        ? "bg-[#696cff] text-white"
                        : "bg-white text-[#697a8d]"
                    }`}
                  >
                    Luar Negeri
                  </button>
                  <button
                    type="button"
                    onClick={() => setAbPtsView("PTS_UNIV")}
                    className={`px-2.5 py-1 ${
                      abPtsView === "PTS_UNIV"
                        ? "bg-[#696cff] text-white"
                        : "bg-white text-[#697a8d]"
                    }`}
                  >
                    PTS
                  </button>
                </div>
              }
            />
          </div>

          {/* Row 6: Rasio Penerimaan & Rumpun IPA/IPS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Tren Rasio Penerimaan PTN (%) & Populasi Siswa (Akt 1–8)"
              subtitle="Kenaikan persentase ketercapaian PTN dari 19.4% menjadi 52.6%"
              option={archiveAcceptancePctOpt}
              height={320}
              exportFileName="rasio-penerimaan-ptn-angkatan"
            />
            <ChartCard
              title="Sebaran Rumpun Peminatan PTN (IPA vs IPS — Angkatan 1–6)"
              subtitle="Perbandingan alumni PTN asal peminatan IPA dan IPS"
              option={archiveIpaIpsOpt}
              height={320}
              exportFileName="sebaran-ptn-ipa-ips"
            />
          </div>

          {/* Cohort Acceptance Summary Table */}
          <div className="sneat-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eceef1] flex items-center justify-between bg-[#f9fafb]">
              <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: "#384551" }}>
                <TrendingUp className="w-4 h-4 text-[#696cff]" />
                <span>Ringkasan Rasio Ketercapaian PTN Per Angkatan (Arsip Historis)</span>
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#eceef1] bg-[#fcfcfd]">
                    <th className="px-4 py-2.5 font-semibold" style={{ color: "#566a7f" }}>Angkatan</th>
                    <th className="px-4 py-2.5 font-semibold text-right" style={{ color: "#566a7f" }}>Total Siswa</th>
                    <th className="px-4 py-2.5 font-semibold text-right" style={{ color: "#566a7f" }}>Diterima PTN</th>
                    <th className="px-4 py-2.5 font-semibold text-right" style={{ color: "#566a7f" }}>Persentase PTN</th>
                    <th className="px-4 py-2.5 font-semibold text-right" style={{ color: "#566a7f" }}>Rumpun IPA</th>
                    <th className="px-4 py-2.5 font-semibold text-right" style={{ color: "#566a7f" }}>Rumpun IPS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {HISTORICAL_COHORT_ACCEPTANCE.map((row) => (
                    <tr key={row.angkatan} className="hover:bg-[#f5f5f9]/70">
                      <td className="px-4 py-2.5 font-semibold" style={{ color: "#384551" }}>
                        {row.angkatan}
                      </td>
                      <td className="px-4 py-2.5 text-right" style={{ color: "#697a8d" }}>
                        {row.totalStudents}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold" style={{ color: "#384551" }}>
                        {row.ptnAccepted}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <span className="px-2 py-0.5 rounded bg-label-success font-bold">
                          {row.pct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right" style={{ color: "#566a7f" }}>
                        {row.ipa !== null ? row.ipa : "-"}
                      </td>
                      <td className="px-4 py-2.5 text-right" style={{ color: "#566a7f" }}>
                        {row.ips !== null ? row.ips : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ============================ LIVE DATABASE MODE ============================ */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Penerimaan PTN Per Angkatan (Database Live)"
              subtitle="Dihitung langsung dari catatan alumni jalur PTN aktif"
              option={livePtnByCohortOpt}
              exportFileName="live-ptn-per-angkatan"
              badge={`${filteredLiveAlumni.filter((a) => a.pathway === "PTN").length} PTN`}
            />
            <ChartCard
              title="Proporsi Jalur Kelulusan Alumni (Database Live)"
              subtitle="PTN, PTS, Luar Negeri, Kedinasan, dan Karir/Wirausaha"
              option={livePathwayPieOpt}
              exportFileName="live-proporsi-jalur-alumni"
              badge={`${filteredLiveAlumni.length} Alumni`}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Sebaran Jalur Seleksi (SNBP / SNBT / Mandiri / IUP / Int'l)"
              subtitle="Distribusi berdasarkan sub-jalur masuk perguruan tinggi"
              option={liveSubPathwayBarOpt}
              exportFileName="live-subjalur-alumni"
            />
            <ChartCard
              title="Perbandingan SNBP vs SNBT vs Mandiri (Database Live)"
              subtitle="Komparasi kanal seleksi nasional pada data tersimpan"
              option={livePtnGroupedOpt}
              exportFileName="live-snbp-snbt-mandiri"
            />
          </div>

          {/* Live Interactive Top Campus Drilldown */}
          <div className="sneat-card p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#eceef1] pb-4">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2" style={{ color: "#384551" }}>
                  <GraduationCap className="w-4 h-4 text-[#696cff]" />
                  <span>Drilldown Kampus Top (Database Live): {effectiveLiveCampus}</span>
                </h3>
                <p className="text-xs mt-0.5" style={{ color: "#8592a3" }}>
                  Total terdata di {effectiveLiveCampus}: {liveCampusDrilldown.total} alumni
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {liveTopCampusesList.slice(0, 8).map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedLiveCampus(c.name)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                      effectiveLiveCampus === c.name
                        ? "bg-[#696cff] text-white"
                        : "bg-[#f5f5f9] text-[#566a7f] hover:bg-[#e7e7ff] hover:text-[#696cff]"
                    }`}
                  >
                    {c.name} ({c.value})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ChartCard
                title={`Keseluruhan Jalur — ${effectiveLiveCampus}`}
                option={liveCampusDrilldown.allOpt}
                height={270}
              />
              <ChartCard
                title={`Jalur SNBP — ${effectiveLiveCampus}`}
                option={liveCampusDrilldown.snbpOpt}
                height={270}
              />
              <ChartCard
                title={`Jalur SNBT — ${effectiveLiveCampus}`}
                option={liveCampusDrilldown.snbtOpt}
                height={270}
              />
              <ChartCard
                title={`Jalur Mandiri / IUP / Lainnya — ${effectiveLiveCampus}`}
                option={liveCampusDrilldown.mandiriOpt}
                height={270}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <ChartCard
              title="Top Perguruan Tinggi & Institusi (Live)"
              subtitle="Kampus terbanyak di database aktif"
              option={liveTopCampusesOpt}
              height={340}
            />
            <ChartCard
              title="Program Studi / Bidang Terpopuler (Live)"
              subtitle="Peminatan jurusan alumni"
              option={liveMajorBarOpt}
              height={340}
            />
            <ChartCard
              title="Sebaran Negara Study Abroad (Live)"
              subtitle="Tujuan kuliah luar negeri"
              option={liveAbroadCountryOpt}
              height={340}
            />
          </div>
        </div>
      )}
    </div>
  );
}
