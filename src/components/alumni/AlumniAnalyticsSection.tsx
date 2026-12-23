"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlumniRecord } from "@/types";
import {
  DedupeFilterMode,
  analyzeAlumniDuplicates,
  dedupeAlumniRecords,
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
  buildPieOption,
  buildVerticalBarOption,
  countByKey,
} from "@/lib/chart-builders";
import { ChartCard } from "@/components/charts/EChartCanvas";
import {
  Filter,
  Globe,
  GraduationCap,
  Info,
  Printer,
  Search,
  ShieldCheck,
} from "lucide-react";

interface AlumniAnalyticsSectionProps {
  alumni: AlumniRecord[];
}


export function AlumniAnalyticsSection({
  alumni,
}: AlumniAnalyticsSectionProps) {
  const [dedupeMode, setDedupeMode] = useState<DedupeFilterMode>("EXACT_CAMPUS");
  const [selectedLiveCampus, setSelectedLiveCampus] = useState<string>("");
  const [liveCohortFilter, setLiveCohortFilter] = useState<string>("ALL");
  const [livePathwayFilter, setLivePathwayFilter] = useState<string>("ALL");
  const [liveCampusTableSearch, setLiveCampusTableSearch] = useState<string>("");
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // ========================== LIVE DATABASE COMPUTATION ==========================
  const liveDuplicateSummary = useMemo(() => analyzeAlumniDuplicates(alumni), [alumni]);

  const dedupedLiveAlumni = useMemo(
    () => dedupeAlumniRecords(alumni, dedupeMode),
    [alumni, dedupeMode]
  );

  const liveCohorts = useMemo(() => {
    const nums = new Set<number>();
    for (const a of dedupedLiveAlumni) {
      const c = getAlumniCohort(a);
      if (c) nums.add(c);
    }
    return Array.from(nums).sort((a, b) => a - b);
  }, [dedupedLiveAlumni]);

  const filteredLiveAlumni = useMemo(() => {
    return dedupedLiveAlumni.filter((a) => {
      const c = getAlumniCohort(a);
      const matchCohort = liveCohortFilter === "ALL" || String(c) === liveCohortFilter;
      const matchPathway = livePathwayFilter === "ALL" || a.pathway === livePathwayFilter;
      return matchCohort && matchPathway;
    });
  }, [dedupedLiveAlumni, liveCohortFilter, livePathwayFilter]);

  const liveByCohortCounts = useMemo(() => {
    const cohorts = liveCohorts.length > 0 ? liveCohorts : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    return cohorts.map((c) => {
      const inCohort = filteredLiveAlumni.filter((a) => getAlumniCohort(a) === c);
      const ptnOnly = inCohort.filter((a) => a.pathway === "PTN");
      const ptsOnly = inCohort.filter((a) => a.pathway === "PTS");
      const abroadOnly = inCohort.filter((a) => a.pathway === "Luar Negeri");
      const otherOnly = inCohort.filter(
        (a) => a.pathway === "Kedinasan" || a.pathway === "Bekerja / Wirausaha"
      );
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
        ptsTotal: ptsOnly.length,
        abroadTotal: abroadOnly.length,
        otherTotal: otherOnly.length,
        snbp,
        snbt,
        mandiri,
      };
    });
  }, [filteredLiveAlumni, liveCohorts]);

  const liveAllByCohortOpt = useMemo(
    () =>
      buildVerticalBarOption({
        data: liveByCohortCounts.map((c, idx) => ({
          name: c.label,
          value: c.totalAll,
          color: c.cohort >= 10 ? "#696cff" : GS_PALETTE[idx % GS_PALETTE.length],
        })),
        xAxisTitle: "ANGKATAN",
        yAxisTitle: "TOTAL ALUMNI",
        isMobile,
      }),
    [liveByCohortCounts, isMobile]
  );

  const livePathwaysByCohortGroupedOpt = useMemo(
    () =>
      buildGroupedBarOption({
        xLabels: liveByCohortCounts.map((c) => c.label),
        seriesList: [
          {
            name: "PTN",
            values: liveByCohortCounts.map((c) => c.ptnTotal),
            color: "#4285F4",
            stack: "cohort",
          },
          {
            name: "PTS",
            values: liveByCohortCounts.map((c) => c.ptsTotal),
            color: "#5C6BC0",
            stack: "cohort",
          },
          {
            name: "Study Abroad (LN)",
            values: liveByCohortCounts.map((c) => c.abroadTotal),
            color: "#34A853",
            stack: "cohort",
          },
          {
            name: "Kedinasan",
            values: liveByCohortCounts.map((c) => c.otherTotal),
            color: "#FBBC04",
            stack: "cohort",
          },
        ],
        xAxisTitle: "ANGKATAN",
        yAxisTitle: "JUMLAH ALUMNI",
        isMobile,
      }),
    [liveByCohortCounts, isMobile]
  );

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

  const liveTop10CampusesOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: liveTopCampusesList.slice(0, 10).map((c, i) => ({
          name: `#${i + 1} ${c.name}`,
          value: c.value,
          color: GS_PALETTE[i % GS_PALETTE.length],
        })),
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

  const liveAbroadRecords = useMemo(
    () => filteredLiveAlumni.filter((a) => a.pathway === "Luar Negeri"),
    [filteredLiveAlumni]
  );

  const liveAbroadCountriesList = useMemo(
    () => countByKey(liveAbroadRecords, (a) => normalizeOverseasCountry(a.location, a.institution)),
    [liveAbroadRecords]
  );

  const liveAbroadCountryOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: liveAbroadCountriesList,
        xAxisTitle: "ALUMNI STUDY ABROAD",
        isMobile,
      }),
    [liveAbroadCountriesList, isMobile]
  );

  const liveAbroadUnivsList = useMemo(
    () => countByKey(liveAbroadRecords, (a) => normalizeCampusShortName(a.institution)),
    [liveAbroadRecords]
  );

  const liveAbroadUnivsOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: liveAbroadUnivsList.slice(0, 15).map((c, i) => ({
          name: `#${i + 1} ${c.name}`,
          value: c.value,
          color: GS_PALETTE[(i + 3) % GS_PALETTE.length],
        })),
        xAxisTitle: "ALUMNI STUDY ABROAD",
        isMobile,
      }),
    [liveAbroadUnivsList, isMobile]
  );

  const liveRank11To25CampusesOpt = useMemo(
    () =>
      buildHorizontalBarOption({
        data: liveTopCampusesList.slice(10, 25).map((c, i) => ({
          name: `#${i + 11} ${c.name}`,
          value: c.value,
          color: GS_PALETTE[(i + 2) % GS_PALETTE.length],
        })),
        xAxisTitle: "JUMLAH ALUMNI",
        isMobile,
      }),
    [liveTopCampusesList, isMobile]
  );

  const filteredLiveCampusesLeaderboard = useMemo(() => {
    const q = liveCampusTableSearch.trim().toLowerCase();
    if (!q) return liveTopCampusesList;
    return liveTopCampusesList.filter((c) => c.name.toLowerCase().includes(q));
  }, [liveTopCampusesList, liveCampusTableSearch]);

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
      hasPtn: matching.some((a) => a.pathway === "PTN"),
      allOpt: buildHorizontalBarOption({
        data: makeSeries().map((d) => ({ ...d, color: "#4285F4" })),
        xAxisTitle: "KESELURUHAN",
        isMobile,
        preserveOrder: true,
      }),
      majorsOpt: buildHorizontalBarOption({
        data: countByKey(matching, (a) =>
          a.majorOrRole.replace(/^S1\s+|^D4\s+|^D3\s+/i, "").trim()
        ).slice(0, 10),
        xAxisTitle: "JUMLAH ALUMNI",
        isMobile,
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

  const isAllPathways = livePathwayFilter === "ALL";
  const isPtnSelected = livePathwayFilter === "PTN";
  const isAbroadSelected = livePathwayFilter === "Luar Negeri";
  const livePtnCount = useMemo(
    () => filteredLiveAlumni.filter((a) => a.pathway === "PTN").length,
    [filteredLiveAlumni]
  );
  const showLiveAbroadRow =
    (isAllPathways && liveAbroadRecords.length > 0) || isAbroadSelected;
  const showLivePtnRow =
    (isAllPathways && livePtnCount > 0) || isPtnSelected;
  const pathwayLabel = isAllPathways
    ? "Alumni"
    : isAbroadSelected
      ? "Study Abroad"
      : livePathwayFilter;

  const liveAbroadCountryPieOpt = useMemo(
    () =>
      buildPieOption({
        data: liveAbroadCountriesList,
        donut: true,
        isMobile,
      }),
    [liveAbroadCountriesList, isMobile]
  );

  const livePtnChannelPieOpt = useMemo(() => {
    const snbpTotal = liveByCohortCounts.reduce((acc, c) => acc + c.snbp, 0);
    const snbtTotal = liveByCohortCounts.reduce((acc, c) => acc + c.snbt, 0);
    const mandiriTotal = liveByCohortCounts.reduce((acc, c) => acc + c.mandiri, 0);
    return buildPieOption({
      data: [
        { name: "Mandiri / IUP / PPKB", value: mandiriTotal, color: "#FF6D01" },
        { name: "SNBT (UTBK)", value: snbtTotal, color: "#4285F4" },
        { name: "SNBP (Rapor)", value: snbpTotal, color: "#34A853" },
      ],
      donut: true,
      isMobile,
    });
  }, [liveByCohortCounts, isMobile]);

  return (
    <div className="space-y-6">
      {/* Mode & Deduplication Toolbar */}
      <div className="sneat-card p-4 space-y-3.5">
        {/* Baris 1: Judul & Cetak Grafik */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3.5 border-b border-[#eceef1]">
          <div>
            <h3 className="text-sm font-bold" style={{ color: "#384551" }}>
              Analisis Sebaran Alumni
            </h3>
            <p className="text-xs mt-0.5" style={{ color: "#8592a3" }}>
              Seluruh grafik otomatis mengikuti filter di bawah
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden self-start sm:self-auto flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold text-[#566a7f] transition-colors shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Grafik</span>
          </button>
        </div>

        {/* Baris 2: Filter Dropdown Seragam & Info Ringkas */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#d9dee3] bg-white hover:border-[#b4bdc6] transition-colors max-w-full">
              <ShieldCheck className="w-3.5 h-3.5 text-[#696cff] shrink-0" />
              <select
                aria-label="Filter Nama Ganda"
                value={dedupeMode}
                onChange={(e) => setDedupeMode(e.target.value as DedupeFilterMode)}
                className="bg-transparent text-xs font-semibold text-[#384551] focus:outline-none cursor-pointer pr-1 max-w-full truncate leading-normal"
              >
                <option value="EXACT_CAMPUS">
                  Mode: Nama + Kampus Unik (Termasuk Multi-LoA)
                </option>
                <option value="STRICT_STUDENT">
                  Mode: 1 Siswa = 1 Kampus Utama
                </option>
                <option value="RAW">
                  Mode: Semua Entri ({alumni.length})
                </option>
              </select>
            </div>

                <select
                  aria-label="Filter Angkatan"
                  value={liveCohortFilter}
                  onChange={(e) => setLiveCohortFilter(e.target.value)}
                  className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  <option value="ALL">Semua Angkatan</option>
                  {liveCohorts.map((c) => (
                    <option key={c} value={String(c)}>
                      Angkatan {c}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter Jalur Masuk"
                  value={livePathwayFilter}
                  onChange={(e) => setLivePathwayFilter(e.target.value)}
                  className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  <option value="ALL">Semua Jalur</option>
                  <option value="PTN">PTN</option>
                  <option value="PTS">PTS</option>
                  <option value="Luar Negeri">Luar Negeri</option>
                  <option value="Kedinasan">Kedinasan</option>
                </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#8592a3]">
            <Filter className="w-3.5 h-3.5 text-[#a1acb8] shrink-0" />
            <span>
              Menampilkan{" "}
              <strong className="text-[#384551]">
                {filteredLiveAlumni.length}
              </strong>{" "}
              entri
            </span>
          </div>
        </div>
      </div>

      {/* Duplicate Audit Banner */}
      <div
        className="rounded-lg px-4 py-3 flex items-start gap-2.5 text-xs border"
        style={{
          background: dedupeMode === "RAW" ? "#fff8ec" : "#f4f5ff",
          borderColor: dedupeMode === "RAW" ? "#ffe3b3" : "#dcdfff",
          color: "#384551",
        }}
      >
        <Info
          className="w-4 h-4 shrink-0 mt-0.5"
          style={{ color: dedupeMode === "RAW" ? "#d97706" : "#696cff" }}
        />
        <div className="space-y-1">
          <p>
            <strong>{filteredLiveAlumni.length} entri ditampilkan</strong> dari total{" "}
            <b>{alumni.length}</b> data alumni (Angkatan {liveCohorts[0] || 1}–
            {liveCohorts[liveCohorts.length - 1] || 10}, jalur PTN, PTS, Study Abroad, dan Kedinasan).{" "}
            <b>{liveDuplicateSummary.duplicateStudentCount}</b> siswa tercatat diterima di lebih dari 1 kampus
            (Multi-LoA)
            {liveDuplicateSummary.exactSameCampusRowsCount > 0
              ? `, ${liveDuplicateSummary.exactSameCampusRowsCount} baris duplikat persis disaring otomatis`
              : ""}
            .
          </p>
        </div>
      </div>

        <div className="space-y-6">
          {/* Row 1: Top 10 Campuses & Pathway Distribution (or Per-Cohort Trend when filtered by 1 Pathway) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title={`Sebaran Top 10 Kampus ${pathwayLabel}`}
              subtitle={`Nama kampus sudah diseragamkan · ${filteredLiveAlumni.length} entri`}
              option={liveTop10CampusesOpt}
              height={340}
              exportFileName="sebaran-top-10-kampus"
              badge={`${liveTopCampusesList.length} Kampus`}
            />
            {isAllPathways ? (
              <ChartCard
                title="Proporsi Jalur Kelulusan Alumni"
                subtitle="PTN, PTS, Luar Negeri (Study Abroad), dan Kedinasan"
                option={livePathwayPieOpt}
                height={340}
                exportFileName="proporsi-jalur-alumni"
                badge={`${filteredLiveAlumni.length} Entri`}
              />
            ) : (
              <ChartCard
                title={`Sebaran Alumni Jalur ${pathwayLabel} Per Angkatan`}
                subtitle={`Tren jumlah alumni jalur ${pathwayLabel} pada tiap angkatan`}
                option={liveAllByCohortOpt}
                height={340}
                exportFileName={`sebaran-${pathwayLabel.toLowerCase().replace(/\s+/g, "-")}-per-angkatan`}
                badge={`${filteredLiveAlumni.length} ${pathwayLabel}`}
              />
            )}
          </div>

          {/* Row 2: ALL-PATHWAYS Per Cohort (Only shown when viewing Semua Jalur) */}
          {isAllPathways && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ChartCard
                title="Sebaran Total Alumni Per Angkatan — Semua Jalur"
                subtitle="Gabungan seluruh jalur (PTN, PTS, Study Abroad, Kedinasan) tiap angkatan"
                option={liveAllByCohortOpt}
                height={330}
                exportFileName="total-alumni-per-angkatan"
                badge={`Akt ${liveCohorts[0] || 1}–${liveCohorts[liveCohorts.length - 1] || 10}`}
              />
              <ChartCard
                title="Komposisi Jalur Per Angkatan: PTN vs PTS vs Study Abroad"
                subtitle="Rincian distribusi jalur kelulusan pada masing-masing angkatan aktif"
                option={livePathwaysByCohortGroupedOpt}
                height={330}
                exportFileName="komposisi-jalur-per-angkatan"
              />
            </div>
          )}

          {/* Row 3: Dedicated Study Abroad (Hidden when filtering PTN / PTS / Kedinasan) */}
          {showLiveAbroadRow && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ChartCard
                title="Sebaran Negara Tujuan Study Abroad"
                subtitle={`${liveAbroadRecords.length} entri di ${liveAbroadCountriesList.length} negara/wilayah`}
                option={liveAbroadCountryOpt}
                height={350}
                exportFileName="negara-study-abroad"
                badge={`${liveAbroadRecords.length} Study Abroad`}
              />
              {isAbroadSelected ? (
                <ChartCard
                  title="Proporsi Negara Tujuan Study Abroad"
                  subtitle="Persentase sebaran negara tujuan kuliah luar negeri"
                  option={liveAbroadCountryPieOpt}
                  height={350}
                  exportFileName="proporsi-negara-study-abroad"
                  badge={`${liveAbroadCountriesList.length} Negara`}
                />
              ) : (
                <ChartCard
                  title="Top Universitas Study Abroad"
                  subtitle={`Peringkat kampus luar negeri tujuan alumni (${liveAbroadUnivsList.length} universitas LN terdata)`}
                  option={liveAbroadUnivsOpt}
                  height={350}
                  exportFileName="universitas-study-abroad"
                  badge={`${liveAbroadUnivsList.length} Kampus LN`}
                />
              )}
            </div>
          )}

          {/* Row 4: PTN Specific Cohort Charts (Hidden when filtering Luar Negeri / PTS / Kedinasan or 0 PTN) */}
          {showLivePtnRow && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {isPtnSelected ? (
                <>
                  <ChartCard
                    title="Perbandingan SNBP vs SNBT vs Mandiri PTN"
                    subtitle="Komparasi kanal seleksi nasional khusus jalur PTN dalam negeri"
                    option={livePtnGroupedOpt}
                    exportFileName="perbandingan-snbp-snbt-mandiri"
                  />
                  <ChartCard
                    title="Proporsi Kanal Penerimaan PTN"
                    subtitle="Persentase kontribusi jalur SNBP, SNBT, dan Mandiri / IUP"
                    option={livePtnChannelPieOpt}
                    exportFileName="proporsi-kanal-ptn"
                    badge={`${livePtnCount} PTN`}
                  />
                </>
              ) : (
                <>
                  <ChartCard
                    title="Penerimaan Khusus Jalur PTN Per Angkatan"
                    subtitle="Khusus alumni jalur PTN dalam negeri (jalur LN & PTS lihat grafik Semua Jalur di atas)"
                    option={livePtnByCohortOpt}
                    exportFileName="penerimaan-ptn-per-angkatan"
                    badge={`${livePtnCount} PTN`}
                  />
                  <ChartCard
                    title="Perbandingan SNBP vs SNBT vs Mandiri PTN"
                    subtitle="Komparasi kanal seleksi nasional khusus jalur PTN dalam negeri"
                    option={livePtnGroupedOpt}
                    exportFileName="perbandingan-snbp-snbt-mandiri"
                  />
                </>
              )}
            </div>
          )}

          {/* Row 5: Sub-Pathways & Popular Majors */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title={
                isAllPathways
                  ? "Sebaran Jalur Seleksi (SNBP / SNBT / Mandiri / Int'l / Beasiswa)"
                  : `Rincian Sub-Jalur Seleksi ${pathwayLabel}`
              }
              subtitle="Distribusi berdasarkan sub-jalur masuk perguruan tinggi & beasiswa"
              option={liveSubPathwayBarOpt}
              exportFileName="sebaran-subjalur-alumni"
            />
            <ChartCard
              title={`Program Studi / Bidang Terpopuler${isAllPathways ? "" : ` (${pathwayLabel})`}`}
              subtitle={`Peminatan jurusan alumni ${isAllPathways ? "lintas kampus dalam & luar negeri" : `jalur ${pathwayLabel}`}`}
              option={liveMajorBarOpt}
              exportFileName="program-studi-terpopuler"
            />
          </div>

          {/* Row 6: Live Interactive Campus Drilldown (Adapts panels for PTN vs Non-PTN campuses!) */}
          {liveTopCampusesList.length > 0 && (
            <div className="sneat-card p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-[#eceef1] pb-4">
                <div>
                  <h3 className="text-base font-bold flex items-center gap-2" style={{ color: "#384551" }}>
                    <GraduationCap className="w-4 h-4 text-[#696cff]" />
                    <span>Drilldown Kampus: {effectiveLiveCampus}</span>
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: "#8592a3" }}>
                    Total terdata di <b>{effectiveLiveCampus}</b>: {liveCampusDrilldown.total} entri alumni
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#d9dee3] bg-white">
                    <Globe className="w-3.5 h-3.5 text-[#696cff] shrink-0" />
                    <select
                      aria-label="Pilih Kampus Drilldown"
                      value={effectiveLiveCampus}
                      onChange={(e) => setSelectedLiveCampus(e.target.value)}
                      className="bg-transparent text-xs font-semibold text-[#384551] focus:outline-none cursor-pointer max-w-[240px]"
                    >
                      {liveTopCampusesList.map((c, idx) => (
                        <option key={c.name} value={c.name}>
                          #{idx + 1} {c.name} ({c.value})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {liveTopCampusesList.slice(0, 10).map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedLiveCampus(c.name)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      effectiveLiveCampus === c.name
                        ? "bg-[#696cff] text-white"
                        : "bg-[#f5f5f9] text-[#566a7f] hover:bg-[#e7e7ff] hover:text-[#696cff]"
                    }`}
                  >
                    {c.name} ({c.value})
                  </button>
                ))}
              </div>

              {liveCampusDrilldown.hasPtn ? (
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
                    title={`Jalur Mandiri / IUP / PPKB — ${effectiveLiveCampus}`}
                    option={liveCampusDrilldown.mandiriOpt}
                    height={270}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <ChartCard
                    title={`Sebaran Per Angkatan — ${effectiveLiveCampus}`}
                    subtitle="Distribusi angkatan alumni di kampus ini"
                    option={liveCampusDrilldown.allOpt}
                    height={280}
                  />
                  <ChartCard
                    title={`Program Studi Pilihan — ${effectiveLiveCampus}`}
                    subtitle="Jurusan terpopuler alumni di kampus ini"
                    option={liveCampusDrilldown.majorsOpt}
                    height={280}
                  />
                </div>
              )}
            </div>
          )}

          {/* Row 7: Rank 11-25 Chart (only if >10 campuses) & Searchable Full Campus Leaderboard */}
          <div
            className={`grid grid-cols-1 ${
              liveTopCampusesList.length > 10 ? "lg:grid-cols-2" : ""
            } gap-5`}
          >
            {liveTopCampusesList.length > 10 && (
              <ChartCard
                title={`Sebaran Kampus ${isAllPathways ? "" : `${pathwayLabel} `}Peringkat 11–${Math.min(25, liveTopCampusesList.length)}`}
                subtitle={`Kampus ${isAllPathways ? "PTN, PTS, dan Study Abroad" : pathwayLabel} populer di luar Top 10`}
                option={liveRank11To25CampusesOpt}
                height={360}
                exportFileName="sebaran-kampus-rank-11-25"
              />
            )}
            <div className="sneat-card overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-[#eceef1] bg-[#f9fafb] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: "#384551" }}>
                    Peringkat Lengkap Kampus {isAllPathways ? "Semua Jalur" : pathwayLabel} ({liveTopCampusesList.length} Kampus)
                  </h4>
                  <p className="text-[11px] text-[#8592a3]">
                    Klik nama kampus untuk melihat grafik drilldown per angkatan
                  </p>
                </div>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#a1acb8]" />
                  <input
                    type="text"
                    value={liveCampusTableSearch}
                    onChange={(e) => setLiveCampusTableSearch(e.target.value)}
                    placeholder="Cari kampus..."
                    className="sneat-input pl-8 pr-2.5 py-1 text-xs w-full sm:w-44"
                  />
                </div>
              </div>
              <div className="overflow-y-auto max-h-[325px]">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-white border-b border-[#eceef1]">
                    <tr>
                      <th className="px-4 py-2 font-semibold w-16" style={{ color: "#566a7f" }}>Rank</th>
                      <th className="px-4 py-2 font-semibold" style={{ color: "#566a7f" }}>Kampus</th>
                      <th className="px-4 py-2 font-semibold text-right" style={{ color: "#566a7f" }}>Alumni</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eceef1]">
                    {filteredLiveCampusesLeaderboard.map((c) => {
                      const trueRank = liveTopCampusesList.findIndex((x) => x.name === c.name) + 1;
                      const isSelected = effectiveLiveCampus === c.name;
                      return (
                        <tr
                          key={c.name}
                          onClick={() => setSelectedLiveCampus(c.name)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? "bg-[#e7e7ff]/60" : "hover:bg-[#f5f5f9]/70"
                          }`}
                        >
                          <td className="px-4 py-2 font-bold" style={{ color: trueRank <= 10 ? "#696cff" : "#8592a3" }}>
                            #{trueRank}
                          </td>
                          <td className="px-4 py-2 font-medium" style={{ color: "#384551" }}>
                            {c.name}
                          </td>
                          <td className="px-4 py-2 text-right font-bold" style={{ color: "#4285F4" }}>
                            {c.value}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}
