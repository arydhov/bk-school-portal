"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlumniRecord } from "@/types";
import {
  DedupeFilterMode,
  HISTORICAL_ALL_CAMPUSES_1_10,
  HISTORICAL_CAMPUS_DRILLDOWNS,
  HISTORICAL_COHORT_ACCEPTANCE,
  HISTORICAL_DUPLICATE_AUDIT,
  HISTORICAL_PTN_BY_COHORT,
  HISTORICAL_PTS_ANGKATAN_9,
  HISTORICAL_STUDY_ABROAD_COUNTRIES,
  HISTORICAL_STUDY_ABROAD_UNIVS,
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
  buildMultiSeriesLineOption,
  buildPieOption,
  buildVerticalBarOption,
  countByKey,
} from "@/lib/chart-builders";
import { ChartCard } from "@/components/charts/EChartCanvas";
import {
  Archive,
  Award,
  Building2,
  Database,
  Filter,
  Globe,
  GraduationCap,
  Info,
  Printer,
  Search,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

interface AlumniAnalyticsSectionProps {
  alumni: AlumniRecord[];
}

type AnalyticsSourceMode = "ARCHIVE" | "LIVE";
type AbPtsView = "ABROAD_UNIV" | "PTS_UNIV";

export function AlumniAnalyticsSection({
  alumni,
}: AlumniAnalyticsSectionProps) {
  const [sourceMode, setSourceMode] = useState<AnalyticsSourceMode>("LIVE");
  const [dedupeMode, setDedupeMode] = useState<DedupeFilterMode>("EXACT_CAMPUS");
  const [selectedCampusCode, setSelectedCampusCode] = useState<string>("UI");
  const [selectedLiveCampus, setSelectedLiveCampus] = useState<string>("");
  const [abPtsView, setAbPtsView] = useState<AbPtsView>("ABROAD_UNIV");
  const [liveCohortFilter, setLiveCohortFilter] = useState<string>("ALL");
  const [livePathwayFilter, setLivePathwayFilter] = useState<string>("ALL");
  const [campusSearch, setCampusSearch] = useState<string>("");
  const [liveCampusTableSearch, setLiveCampusTableSearch] = useState<string>("");
  const [showAllCampusesTable, setShowAllCampusesTable] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // ========================== ARCHIVE DATA COMPUTATION ==========================
  const archiveTopCampusesSorted = useMemo(() => {
    return [...HISTORICAL_ALL_CAMPUSES_1_10]
      .map((c) => ({
        ...c,
        activeCount:
          dedupeMode === "RAW"
            ? c.raw
            : dedupeMode === "STRICT_STUDENT"
              ? c.uniqueStudent
              : c.clean,
      }))
      .sort((a, b) => b.activeCount - a.activeCount || a.rank - b.rank);
  }, [dedupeMode]);

  const filteredArchiveCampusTable = useMemo(() => {
    const q = campusSearch.toLowerCase().trim();
    const base = q
      ? archiveTopCampusesSorted.filter((c) => c.name.toLowerCase().includes(q))
      : archiveTopCampusesSorted;
    return showAllCampusesTable || q ? base : base.slice(0, 15);
  }, [archiveTopCampusesSorted, campusSearch, showAllCampusesTable]);

  const archiveTop10Option = useMemo(
    () =>
      buildHorizontalBarOption({
        data: archiveTopCampusesSorted.slice(0, 10).map((item, i) => ({
          name: `#${i + 1} ${item.name}`,
          value: item.activeCount,
          color: GS_PALETTE[i % GS_PALETTE.length],
        })),
        xAxisTitle: "JUMLAH ALUMNI",
        isMobile,
      }),
    [archiveTopCampusesSorted, isMobile]
  );

  const archiveLongTailCampusesOption = useMemo(
    () =>
      buildHorizontalBarOption({
        data: archiveTopCampusesSorted.slice(10, 26).map((item, i) => ({
          name: `#${i + 11} ${item.name}`,
          value: item.activeCount,
          color: GS_PALETTE[(i + 2) % GS_PALETTE.length],
        })),
        xAxisTitle: "JUMLAH ALUMNI",
        isMobile,
      }),
    [archiveTopCampusesSorted, isMobile]
  );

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
    const ptsData = HISTORICAL_PTS_ANGKATAN_9.map((d) =>
      d.name === "BINUS University" && dedupeMode !== "RAW" ? { ...d, value: 7 } : d
    );
    const source = abPtsView === "ABROAD_UNIV" ? HISTORICAL_STUDY_ABROAD_UNIVS : ptsData;
    return buildHorizontalBarOption({
      data: source.slice(0, 12).map((d, i) => ({
        name: d.name,
        value: d.value,
        color: abPtsView === "ABROAD_UNIV" ? GS_PALETTE[(i + 2) % GS_PALETTE.length] : "#5C6BC0",
      })),
      xAxisTitle: "JUMLAH ALUMNI",
      isMobile,
    });
  }, [abPtsView, dedupeMode, isMobile]);

  const archiveAcceptancePctOpt = useMemo(
    () =>
      buildMultiSeriesLineOption({
        xLabels: HISTORICAL_COHORT_ACCEPTANCE.map(
          (r) => `Akt ${r.angkatan.replace("Angkatan ", "")}`
        ),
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
    const withTrack = HISTORICAL_COHORT_ACCEPTANCE.filter(
      (r) => r.ipa !== null && r.ips !== null
    );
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

  const archiveTotalDisplayed =
    dedupeMode === "RAW"
      ? HISTORICAL_DUPLICATE_AUDIT.rawParsedRows
      : dedupeMode === "STRICT_STUDENT"
        ? HISTORICAL_DUPLICATE_AUDIT.uniqueStudentsTotal
        : HISTORICAL_DUPLICATE_AUDIT.cleanSeatsTotal;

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
        {/* Baris 1: Segmented Source Switcher & Cetak Grafik */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3.5 border-b border-[#eceef1]">
          <div className="inline-flex flex-wrap sm:flex-nowrap items-center p-1 rounded-lg bg-[#f5f5f9] gap-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setSourceMode("LIVE")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                sourceMode === "LIVE"
                  ? "bg-white text-[#696cff] shadow-sm"
                  : "text-[#697a8d] hover:text-[#384551]"
              }`}
            >
              <Database className="w-3.5 h-3.5 shrink-0" />
              <span>Data Live Portal ({alumni.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSourceMode("ARCHIVE")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                sourceMode === "ARCHIVE"
                  ? "bg-white text-[#696cff] shadow-sm"
                  : "text-[#697a8d] hover:text-[#384551]"
              }`}
            >
              <Archive className="w-3.5 h-3.5 shrink-0" />
              <span>Arsip Sheet Awal (Akt 1–10)</span>
            </button>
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
                  Mode: Semua Baris Mentah ({alumni.length})
                </option>
              </select>
            </div>

            {sourceMode === "LIVE" && (
              <>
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
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#8592a3]">
            <Filter className="w-3.5 h-3.5 text-[#a1acb8] shrink-0" />
            <span>
              Menampilkan{" "}
              <strong className="text-[#384551]">
                {sourceMode === "LIVE" ? filteredLiveAlumni.length : archiveTotalDisplayed}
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
          {sourceMode === "ARCHIVE" ? (
            <>
              <p>
                <strong>Audit Data Ganda Arsip Angkatan 1–10:</strong> Dari{" "}
                <b>{HISTORICAL_DUPLICATE_AUDIT.rawParsedRows}</b> baris tabel sebaran, terdeteksi{" "}
                <b>{HISTORICAL_DUPLICATE_AUDIT.exactDuplicatesRemoved} entri duplikat persis</b>{" "}
                (nama + kampus sama terinput 2x, mayoritas di Angkatan 5),{" "}
                <b>{HISTORICAL_DUPLICATE_AUDIT.multiCampusStudentsCount} alumni diterima di &gt;1 kampus</b>,
                serta penyatuan alias kampus (<i>Udayana/UNUD, UNES/UNNES, UTM, Univ. Malaya, Ritsumeikan APU</i>) dan{" "}
                <b>1 nama ganda</b> di sheet PTS.
              </p>
                <p style={{ color: "#566a7f" }}>
                  <strong>Catatan Penting:</strong> Tab ini merupakan <b>arsip statis file Excel awal (Angkatan 1–10)</b>.
                  Seluruh penambahan &amp; pembaruan data alumni terbaru di sistem (termasuk{" "}
                  <b>Angkatan {liveCohorts[liveCohorts.length - 1] || 11}</b> &amp; update <b>Study Abroad</b>) tampil
                  real-time di{" "}
                  <button
                    type="button"
                    onClick={() => setSourceMode("LIVE")}
                    className="font-bold underline cursor-pointer"
                    style={{ color: "#696cff" }}
                  >
                    Data Live Portal ({alumni.length} entri) &rarr;
                  </button>
                </p>
            </>
          ) : (
            <p>
              <strong>Mode Data Live Portal ({filteredLiveAlumni.length} Entri Aktif):</strong>{" "}
              Terhubung real-time ke database Supabase (total <b>{alumni.length}</b> baris;{" "}
              <b>{liveDuplicateSummary.duplicateStudentCount}</b>{" "}
              siswa memiliki Multi-LoA / &gt;1 entri kampus, dan{" "}
              <b>{liveDuplicateSummary.exactSameCampusRowsCount}</b> baris duplikat kampus persis otomatis
              tersaring pada mode default). Mencakup seluruh angkatan aktif (
              <b>
                Angkatan {liveCohorts[0] || 1}–{liveCohorts[liveCohorts.length - 1] || 10}
              </b>
              ) lintas jalur PTN, PTS, Study Abroad, dan Kedinasan.
            </p>
          )}
        </div>
      </div>

      {sourceMode === "ARCHIVE" ? (
        <div className="space-y-6">
          {/* Archive KPI Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              {
                label:
                  dedupeMode === "RAW"
                    ? "Total Rekap PTN Sheet (Akt 1–10)"
                    : dedupeMode === "STRICT_STUDENT"
                      ? "Alumni Unik Terfilter (Akt 1–10)"
                      : "Kursi Kampus Terfilter (Akt 1–10)",
                value: dedupeMode === "RAW" ? "322" : String(archiveTotalDisplayed),
                accent: "#696cff",
              },
              { label: "Total Kampus Tujuan (1–10)", value: `${HISTORICAL_ALL_CAMPUSES_1_10.length}`, accent: "#4285F4" },
              { label: "Jalur SNBP (Rapor)", value: "29", accent: "#34A853" },
              { label: "Jalur SNBT (UTBK)", value: "96", accent: "#00ACC1" },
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

          {/* Dedicated TOP KAMPUS ANGKATAN 1-10 Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Sebaran Top 10 Kampus Alumni (Angkatan 1–10)"
              subtitle={
                dedupeMode === "RAW"
                  ? "Hitungan mentah Excel sebelum deduplikasi"
                  : dedupeMode === "STRICT_STUDENT"
                    ? "Terfilter ketat: tepat 1 alumni = 1 entri kampus utama"
                    : "Terfilter bebas duplikat persis + penyatuan alias kampus"
              }
              option={archiveTop10Option}
              height={370}
              exportFileName="sebaran-top-10-kampus-1-10"
              badge={
                dedupeMode === "RAW"
                  ? "Mentah Excel"
                  : dedupeMode === "STRICT_STUDENT"
                    ? "298 Siswa Unik"
                    : "302 Terfilter"
              }
            />
            <ChartCard
              title="Sebaran Kampus Peringkat 11–26 (Angkatan 1–10)"
              subtitle="Kampus PTN/Kedinasan/LN lanjutan di luar Top 10"
              option={archiveLongTailCampusesOption}
              height={370}
              exportFileName="sebaran-kampus-rank-11-26"
              badge="45 Kampus Total"
            />
          </div>

          {/* Complete 45-Campus Leaderboard Table */}
          <div className="sneat-card overflow-hidden">
            <div className="p-4 sm:px-5 border-b border-[#eceef1] flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-[#f9fafb]">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: "#384551" }}>
                  <Award className="w-4 h-4 text-[#696cff]" />
                  <span>Peringkat Lengkap Sebaran Kampus Angkatan 1–10 (45 Kampus)</span>
                </h3>
                <p className="text-xs mt-0.5" style={{ color: "#8592a3" }}>
                  Menampilkan perbandingan jumlah terfilter (tanpa nama ganda) vs data mentah asli Excel
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#a1acb8]" />
                  <input
                    type="text"
                    placeholder="Cari nama kampus..."
                    value={campusSearch}
                    onChange={(e) => setCampusSearch(e.target.value)}
                    className="sneat-input pl-8 pr-3 py-1.5 text-xs w-44 sm:w-52"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllCampusesTable((v) => !v)}
                  className="px-3 py-1.5 rounded-md border border-[#d9dee3] bg-white hover:bg-[#e7e7ff] hover:text-[#696cff] text-xs font-semibold text-[#566a7f]"
                >
                  {showAllCampusesTable ? "Tampilkan Top 15" : "Lihat Semua 45 Kampus"}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#eceef1] bg-[#fcfcfd]">
                    <th className="px-4 py-2.5 font-semibold w-14" style={{ color: "#566a7f" }}>
                      Rank
                    </th>
                    <th className="px-4 py-2.5 font-semibold" style={{ color: "#566a7f" }}>
                      Perguruan Tinggi / Institusi
                    </th>
                    <th className="px-4 py-2.5 font-semibold text-right" style={{ color: "#566a7f" }}>
                      Bebas Duplikat (Kursi)
                    </th>
                    <th className="px-4 py-2.5 font-semibold text-right" style={{ color: "#566a7f" }}>
                      Siswa Unik
                    </th>
                    <th className="px-4 py-2.5 font-semibold text-right" style={{ color: "#8592a3" }}>
                      Mentah Excel
                    </th>
                    <th className="px-4 py-2.5 font-semibold text-right" style={{ color: "#566a7f" }}>
                      Porsi Aktif
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {filteredArchiveCampusTable.map((c, idx) => {
                    const pct =
                      archiveTotalDisplayed > 0
                        ? ((c.activeCount / archiveTotalDisplayed) * 100).toFixed(1)
                        : "0.0";
                    const hasDupeDiff = c.raw !== c.clean;
                    return (
                      <tr key={c.name} className="hover:bg-[#f5f5f9]/70">
                        <td className="px-4 py-2.5 font-bold" style={{ color: idx < 10 ? "#696cff" : "#8592a3" }}>
                          #{idx + 1}
                        </td>
                        <td className="px-4 py-2.5 font-semibold" style={{ color: "#384551" }}>
                          <span>{c.name}</span>
                          {hasDupeDiff && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-[#fff8ec] text-[#d97706] text-[10px] font-semibold">
                              -{c.raw - c.clean} duplikat
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold" style={{ color: "#4285F4" }}>
                          {c.clean}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold" style={{ color: "#34A853" }}>
                          {c.uniqueStudent}
                        </td>
                        <td className="px-4 py-2.5 text-right" style={{ color: "#a1acb8" }}>
                          {c.raw}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold" style={{ color: "#566a7f" }}>
                          {pct}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Row 1: Overall PTN & Grouped Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Grafik Penerimaan Alumni Jalur PTN Keseluruhan (Angkatan 1–10)"
              subtitle="Rekap perkembangan jumlah alumni diterima PTN across 10 angkatan"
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

          {/* Row 4: Proporsi Kanal & Study Abroad / PTS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <ChartCard
              title="Proporsi Kanal Penerimaan PTN"
              subtitle="Perbandingan kontribusi SNBP, SNBT, dan Mandiri"
              option={archiveChannelPieOption}
              height={330}
              exportFileName="proporsi-kanal-ptn"
            />
            <ChartCard
              title="Negara Study Abroad (Akt 1–9)"
              subtitle="Total 29 alumni kuliah di luar negeri (0 duplikat)"
              option={archiveAbroadCountriesOpt}
              height={330}
              exportFileName="sebaran-negara-study-abroad"
            />
            <ChartCard
              title={
                abPtsView === "ABROAD_UNIV"
                  ? "Universitas Study Abroad"
                  : `PTS Populer (${dedupeMode === "RAW" ? "17 Entri" : "16 Unik"})`
              }
              subtitle={
                abPtsView === "ABROAD_UNIV"
                  ? "Sebaran kampus luar negeri pilihan alumni"
                  : "Distribusi PTS (otomatis filter nama ganda)"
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
                    LN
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

          {/* Row 5: Rasio Penerimaan & Rumpun IPA/IPS */}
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
          {/* Row 1: Top 10 Campuses & Pathway Distribution (or Per-Cohort Trend when filtered by 1 Pathway) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title={`Sebaran Top 10 Kampus ${pathwayLabel} (Database Live)`}
              subtitle={`Otomatis ternormalisasi & terfilter (${filteredLiveAlumni.length} entri aktif)`}
              option={liveTop10CampusesOpt}
              height={340}
              exportFileName="live-top-10-kampus"
              badge={`${liveTopCampusesList.length} Kampus`}
            />
            {isAllPathways ? (
              <ChartCard
                title="Proporsi Jalur Kelulusan Alumni (Database Live)"
                subtitle="PTN, PTS, Luar Negeri (Study Abroad), dan Kedinasan"
                option={livePathwayPieOpt}
                height={340}
                exportFileName="live-proporsi-jalur-alumni"
                badge={`${filteredLiveAlumni.length} Entri`}
              />
            ) : (
              <ChartCard
                title={`Sebaran Alumni Jalur ${pathwayLabel} Per Angkatan (Live)`}
                subtitle={`Tren jumlah alumni jalur ${pathwayLabel} pada tiap angkatan`}
                option={liveAllByCohortOpt}
                height={340}
                exportFileName={`live-${pathwayLabel.toLowerCase().replace(/\s+/g, "-")}-per-angkatan`}
                badge={`${filteredLiveAlumni.length} ${pathwayLabel}`}
              />
            )}
          </div>

          {/* Row 2: ALL-PATHWAYS Per Cohort (Only shown when viewing Semua Jalur) */}
          {isAllPathways && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ChartCard
                title="Sebaran Total Alumni Per Angkatan — Semua Jalur (Live)"
                subtitle="Gabungan seluruh jalur (PTN, PTS, Study Abroad, Kedinasan) tiap angkatan"
                option={liveAllByCohortOpt}
                height={330}
                exportFileName="live-total-alumni-per-angkatan"
                badge={`Akt ${liveCohorts[0] || 1}–${liveCohorts[liveCohorts.length - 1] || 10}`}
              />
              <ChartCard
                title="Komposisi Jalur Per Angkatan: PTN vs PTS vs Study Abroad (Live)"
                subtitle="Rincian distribusi jalur kelulusan pada masing-masing angkatan aktif"
                option={livePathwaysByCohortGroupedOpt}
                height={330}
                exportFileName="live-komposisi-jalur-per-angkatan"
              />
            </div>
          )}

          {/* Row 3: Dedicated Live Study Abroad (Hidden when filtering PTN / PTS / Kedinasan) */}
          {showLiveAbroadRow && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ChartCard
                title="Sebaran Negara Tujuan Study Abroad (Database Live)"
                subtitle={`Otomatis terupdate dari data jalur Luar Negeri (${liveAbroadRecords.length} entri di ${liveAbroadCountriesList.length} negara/wilayah)`}
                option={liveAbroadCountryOpt}
                height={350}
                exportFileName="live-negara-study-abroad"
                badge={`${liveAbroadRecords.length} Study Abroad`}
              />
              {isAbroadSelected ? (
                <ChartCard
                  title="Proporsi Negara Tujuan Study Abroad (Database Live)"
                  subtitle="Persentase sebaran negara tujuan kuliah luar negeri"
                  option={liveAbroadCountryPieOpt}
                  height={350}
                  exportFileName="live-proporsi-negara-study-abroad"
                  badge={`${liveAbroadCountriesList.length} Negara`}
                />
              ) : (
                <ChartCard
                  title="Top Universitas Study Abroad (Database Live)"
                  subtitle={`Peringkat kampus luar negeri tujuan alumni (${liveAbroadUnivsList.length} universitas LN terdata)`}
                  option={liveAbroadUnivsOpt}
                  height={350}
                  exportFileName="live-universitas-study-abroad"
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
                    title="Perbandingan SNBP vs SNBT vs Mandiri PTN (Database Live)"
                    subtitle="Komparasi kanal seleksi nasional khusus jalur PTN dalam negeri"
                    option={livePtnGroupedOpt}
                    exportFileName="live-snbp-snbt-mandiri"
                  />
                  <ChartCard
                    title="Proporsi Kanal Penerimaan PTN (Database Live)"
                    subtitle="Persentase kontribusi jalur SNBP, SNBT, dan Mandiri / IUP"
                    option={livePtnChannelPieOpt}
                    exportFileName="live-proporsi-kanal-ptn"
                    badge={`${livePtnCount} PTN`}
                  />
                </>
              ) : (
                <>
                  <ChartCard
                    title="Penerimaan Khusus Jalur PTN Per Angkatan (Database Live)"
                    subtitle="Khusus alumni jalur PTN dalam negeri (jalur LN & PTS lihat grafik Semua Jalur di atas)"
                    option={livePtnByCohortOpt}
                    exportFileName="live-ptn-per-angkatan"
                    badge={`${livePtnCount} PTN`}
                  />
                  <ChartCard
                    title="Perbandingan SNBP vs SNBT vs Mandiri PTN (Database Live)"
                    subtitle="Komparasi kanal seleksi nasional khusus jalur PTN dalam negeri"
                    option={livePtnGroupedOpt}
                    exportFileName="live-snbp-snbt-mandiri"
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
                  : `Rincian Sub-Jalur Seleksi ${pathwayLabel} (Database Live)`
              }
              subtitle="Distribusi berdasarkan sub-jalur masuk perguruan tinggi & beasiswa"
              option={liveSubPathwayBarOpt}
              exportFileName="live-subjalur-alumni"
            />
            <ChartCard
              title={`Program Studi / Bidang Terpopuler ${isAllPathways ? "" : `(${pathwayLabel}) `}(Live)`}
              subtitle={`Peminatan jurusan alumni ${isAllPathways ? "lintas kampus dalam & luar negeri" : `jalur ${pathwayLabel}`}`}
              option={liveMajorBarOpt}
              exportFileName="live-prodi-alumni"
            />
          </div>

          {/* Row 6: Live Interactive Campus Drilldown (Adapts panels for PTN vs Non-PTN campuses!) */}
          {liveTopCampusesList.length > 0 && (
            <div className="sneat-card p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-[#eceef1] pb-4">
                <div>
                  <h3 className="text-base font-bold flex items-center gap-2" style={{ color: "#384551" }}>
                    <GraduationCap className="w-4 h-4 text-[#696cff]" />
                    <span>Drilldown Kampus (Database Live): {effectiveLiveCampus}</span>
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: "#8592a3" }}>
                    Total terdata di <b>{effectiveLiveCampus}</b>: {liveCampusDrilldown.total} entri alumni
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#d9dee3] bg-white">
                    <Globe className="w-3.5 h-3.5 text-[#696cff] shrink-0" />
                    <select
                      aria-label="Pilih Semua Kampus Live"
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
                title={`Sebaran Kampus ${isAllPathways ? "" : `${pathwayLabel} `}Peringkat 11–${Math.min(25, liveTopCampusesList.length)} (Live)`}
                subtitle={`Kampus ${isAllPathways ? "PTN, PTS, dan Study Abroad" : pathwayLabel} populer di luar Top 10`}
                option={liveRank11To25CampusesOpt}
                height={360}
                exportFileName="live-kampus-rank-11-25"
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
      )}
    </div>
  );
}
