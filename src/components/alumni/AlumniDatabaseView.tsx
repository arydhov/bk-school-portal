"use client";

import React, { useMemo, useState } from "react";
import { AlumniRecord, AlumniPathway, UserRole, DropdownOptions } from "@/types";
import { CreatableCombobox } from "@/components/ui/CreatableCombobox";
import { AlumniAnalyticsSection } from "@/components/alumni/AlumniAnalyticsSection";
import { AlumniCampusMapSection } from "@/components/alumni/AlumniCampusMapSection";
import { ScholarshipCatalogSection } from "@/components/alumni/ScholarshipCatalogSection";
import {
  SUB_PATHWAY_OPTIONS,
  analyzeAlumniDuplicates,
  cohortToGraduationYear,
  getAlumniCohort,
  getAlumniSubPathway,
  graduationYearToCohort,
  normalizeCampusShortName,
  normalizePtnBucket,
  normalizeStudentNameKey,
} from "@/lib/alumni-analytics";
import {
  Search,
  Plus,
  GraduationCap,
  MapPin,
  Building2,
  Pencil,
  Trash2,
  Eye,
  X,
  Check,
  Mail,
  BarChart3,
  Table2,
  Globe,
  Download,
  Upload,
  FileSpreadsheet,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

interface AlumniDatabaseViewProps {
  alumni: AlumniRecord[];
  userRole: UserRole;
  options: DropdownOptions;
  onAddNewOption: (category: keyof DropdownOptions, val: string) => void;
  onRefreshData?: () => void;
  isRefreshing?: boolean;
  onSaveAlumni: (
    record: AlumniRecord,
    isNew: boolean
  ) => Promise<AlumniRecord | null | void> | void;
  onBulkImportAlumni?: (
    records: Partial<AlumniRecord>[],
    skipDuplicates?: boolean
  ) => Promise<boolean> | boolean;
  onDeleteAlumni: (id: string) => void;
}

type AlumniViewTab = "ANALYTICS" | "MAP" | "TABLE" | "SCHOLARSHIPS";

const PATHWAYS: AlumniPathway[] = [
  "PTN",
  "PTS",
  "Luar Negeri",
  "Kedinasan",
];

const pathwayBadgeClass: Record<AlumniPathway, string> = {
  PTN: "bg-label-primary",
  PTS: "bg-label-secondary",
  "Luar Negeri": "bg-label-success",
  Kedinasan: "bg-label-warning",
  "Bekerja / Wirausaha": "bg-label-info",
};

function parseCsvLines(text: string): Partial<AlumniRecord>[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const splitRow = (line: string): string[] => {
    const delimiter = line.includes("\t") ? "\t" : ",";
    const cols: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        cols.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cols.push(current.trim());
    return cols;
  };

  const firstCols = splitRow(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCols.some((c) => c.includes("nama")) ||
    firstCols.some((c) => c.includes("kampus") || c.includes("institusi"));
  const dataLines = hasHeader ? lines.slice(1) : lines;

  return dataLines
    .map((line): Partial<AlumniRecord> | null => {
      const c = splitRow(line);
      if (c.length < 4 || !c[0]) return null;
      const rawYearOrCohort = c[1] || "2026";
      const yrNum = Number(rawYearOrCohort);
      let graduationYear = "2026";
      let cohort: number | undefined;
      if (yrNum >= 1 && yrNum <= 30) {
        cohort = yrNum;
        graduationYear = cohortToGraduationYear(yrNum);
      } else if (yrNum >= 2000) {
        graduationYear = String(yrNum);
        cohort = graduationYearToCohort(yrNum) ?? undefined;
      }

      if (c.length <= 6) {
        return {
          fullName: c[0],
          graduationYear,
          cohort,
          lastClass: "XII F1",
          pathway: "PTN",
          institution: c[2] || "",
          subPathway: c[3] || "SNBT",
          majorOrRole: c[4] || "-",
          location: c[5] || "Indonesia",
        };
      }

      return {
        fullName: c[0],
        graduationYear,
        cohort,
        lastClass: c[2] || "XII F1",
        pathway: (c[3] as AlumniPathway) || "PTN",
        subPathway: c[4] || "SNBT",
        institution: c[5] || "",
        majorOrRole: c[6] || "-",
        location: c[7] || "Indonesia",
        contact: c[8] || undefined,
        notes: c[9] || undefined,
      };
    })
    .filter((r): r is Partial<AlumniRecord> => Boolean(r && r.fullName && r.institution));
}

export function AlumniDatabaseView({
  alumni,
  userRole,
  options,
  onAddNewOption,
  onRefreshData,
  isRefreshing = false,
  onSaveAlumni,
  onBulkImportAlumni,
  onDeleteAlumni,
}: AlumniDatabaseViewProps) {
  const [activeTab, setActiveTab] = useState<AlumniViewTab>("ANALYTICS");
  const [searchTerm, setSearchTerm] = useState("");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [pathwayFilter, setPathwayFilter] = useState("ALL");
  const [subPathwayFilter, setSubPathwayFilter] = useState("ALL");
  const [duplicateFilter, setDuplicateFilter] = useState<"ALL" | "UNIQUE" | "DUPLICATES_ONLY">("ALL");
  const [pageSize, setPageSize] = useState<number>(50);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [detailAlumni, setDetailAlumni] = useState<AlumniRecord | null>(null);
  const [lastSavedAlumni, setLastSavedAlumni] = useState<AlumniRecord | null>(null);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState<AlumniRecord | null>(null);
  const [formName, setFormName] = useState("");
  const [formYear, setFormYear] = useState("2026");
  const [formCohort, setFormCohort] = useState<number>(10);
  const [formClass, setFormClass] = useState("XII F1");
  const [formPathway, setFormPathway] = useState<AlumniPathway>("PTN");
  const [formSubPathway, setFormSubPathway] = useState("SNBP");
  const [formInstitution, setFormInstitution] = useState("");
  const [formMajorOrRole, setFormMajorOrRole] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formContact, setFormContact] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const [showImportModal, setShowImportModal] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [skipCsvDuplicates, setSkipCsvDuplicates] = useState(true);
  const [isImporting, setIsImporting] = useState(false);

  const uniqueYears = useMemo(
    () =>
      Array.from(new Set(alumni.map((a) => a.graduationYear))).sort(
        (a, b) => Number(b) - Number(a)
      ),
    [alumni]
  );

  const getSubPathwayFilterBucket = (a: AlumniRecord): "SNBP" | "SNBT" | "MANDIRI" => {
    const b = normalizePtnBucket(getAlumniSubPathway(a));
    if (b === "SNBP") return "SNBP";
    if (b === "SNBT") return "SNBT";
    return "MANDIRI";
  };

  const duplicateSummary = useMemo(() => analyzeAlumniDuplicates(alumni), [alumni]);

  const parsedCsvPreview = useMemo(() => parseCsvLines(csvText), [csvText]);

  const csvDuplicateAudit = useMemo(() => {
    const existingKeys = new Set(
      alumni.map(
        (a) =>
          `${normalizeStudentNameKey(a.fullName)}::${normalizeCampusShortName(a.institution).toUpperCase()}`
      )
    );
    const seen = new Set<string>(existingKeys);
    let uniqueCount = 0;
    let duplicateCount = 0;
    for (const row of parsedCsvPreview) {
      const key = `${normalizeStudentNameKey(String(row.fullName || ""))}::${normalizeCampusShortName(String(row.institution || "")).toUpperCase()}`;
      if (seen.has(key)) {
        duplicateCount++;
      } else {
        seen.add(key);
        uniqueCount++;
      }
    }
    return { uniqueCount, duplicateCount };
  }, [parsedCsvPreview, alumni]);

  const filteredAlumni = useMemo(() => {
    const seenUniqueNames = new Set<string>();
    return alumni.filter((a) => {
      const sub = getAlumniSubPathway(a);
      const nameKey = normalizeStudentNameKey(a.fullName);
      const dupInfo = duplicateSummary.byStudentName.get(nameKey);
      const matchSearch =
        a.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.institution.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.majorOrRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.toLowerCase().includes(searchTerm.toLowerCase());
      const matchYear = yearFilter === "ALL" || a.graduationYear === yearFilter;
      const matchPathway = pathwayFilter === "ALL" || a.pathway === pathwayFilter;
      const matchSubPathway =
        subPathwayFilter === "ALL" || getSubPathwayFilterBucket(a) === subPathwayFilter;

      if (!(matchSearch && matchYear && matchPathway && matchSubPathway)) {
        return false;
      }

      if (duplicateFilter === "DUPLICATES_ONLY") {
        return Boolean(dupInfo && dupInfo.totalEntries > 1);
      }
      if (duplicateFilter === "UNIQUE") {
        if (seenUniqueNames.has(nameKey)) return false;
        seenUniqueNames.add(nameKey);
      }
      return true;
    });
  }, [
    alumni,
    duplicateSummary,
    searchTerm,
    yearFilter,
    pathwayFilter,
    subPathwayFilter,
    duplicateFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAlumni.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIdx = (safePage - 1) * pageSize;
  const paginatedAlumni = filteredAlumni.slice(pageStartIdx, pageStartIdx + pageSize);

  const totalAlumni = alumni.length;
  const ptnKedinasanCount = alumni.filter(
    (a) => a.pathway === "PTN" || a.pathway === "Kedinasan"
  ).length;
  const abroadCount = alumni.filter((a) => a.pathway === "Luar Negeri").length;
  const workPtsCount = alumni.filter(
    (a) => a.pathway === "Bekerja / Wirausaha" || a.pathway === "PTS"
  ).length;

  const openNewModal = () => {
    setEditingAlumni(null);
    setFormName("");
    setFormYear("2026");
    setFormCohort(10);
    setFormClass(options.classes.find((c) => c.startsWith("XII")) || "XII F1");
    setFormPathway("PTN");
    setFormSubPathway("SNBP");
    setFormInstitution("");
    setFormMajorOrRole("");
    setFormLocation("");
    setFormContact("");
    setFormNotes("");
    setShowFormModal(true);
  };

  const openEditModal = (record: AlumniRecord) => {
    const parsedCohort = getAlumniCohort(record) || 10;
    const bucket = normalizePtnBucket(getAlumniSubPathway(record));
    const normalizedSub =
      bucket === "SNBP" ? "SNBP" : bucket === "SNBT" ? "SNBT" : "Mandiri";
    setEditingAlumni(record);
    setFormName(record.fullName);
    setFormYear(record.graduationYear);
    setFormCohort(parsedCohort);
    setFormClass(record.lastClass);
    setFormPathway(record.pathway);
    setFormSubPathway(normalizedSub);
    setFormInstitution(record.institution);
    setFormMajorOrRole(record.majorOrRole);
    setFormLocation(record.location);
    setFormContact(record.contact || "");
    setFormNotes(record.notes || "");
    setShowFormModal(true);
  };

  const handleCohortChange = (newCohort: number) => {
    setFormCohort(newCohort);
    setFormYear(cohortToGraduationYear(newCohort));
  };

  const handleYearChange = (newYear: string) => {
    setFormYear(newYear);
    const derived = graduationYearToCohort(newYear);
    if (derived) setFormCohort(derived);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formInstitution.trim() || !formMajorOrRole.trim()) return;

    const record: AlumniRecord = {
      id: editingAlumni?.id || "alm-" + Date.now(),
      fullName: formName.trim(),
      graduationYear: formYear.trim(),
      cohort: formCohort,
      lastClass: formClass.trim(),
      pathway: formPathway,
      subPathway: formSubPathway.trim() || "Mandiri",
      institution: formInstitution.trim(),
      majorOrRole: formMajorOrRole.trim(),
      location: formLocation.trim() || "Indonesia",
      contact: formContact.trim(),
      notes: formNotes.trim(),
    };

    const saved = await onSaveAlumni(record, !editingAlumni);
    if (saved === null) return;
    setLastSavedAlumni(saved || record);
    setShowFormModal(false);
    setEditingAlumni(null);
  };

  const handleExportCsv = () => {
    const headers = [
      "Nama Alumni",
      "Angkatan",
      "Tahun Lulus",
      "Kelas Terakhir",
      "Jalur Utama",
      "Sub-Jalur Seleksi",
      "Institusi / Kampus",
      "Jurusan / Posisi",
      "Lokasi",
      "Kontak",
      "Catatan",
    ];
    const escapeCell = (val: string) => `"${String(val || "").replace(/"/g, '""')}"`;
    const rows = filteredAlumni.map((a) => [
      a.fullName,
      String(getAlumniCohort(a) ?? "-"),
      a.graduationYear,
      a.lastClass,
      a.pathway,
      getAlumniSubPathway(a),
      a.institution,
      a.majorOrRole,
      a.location,
      a.contact || "",
      a.notes || "",
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `database-alumni-sac-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTemplate = () => {
    const template =
      "\uFEFF" +
      [
        "Nama Alumni,Tahun Lulus,Kelas Terakhir,Jalur,Sub-Jalur,Institusi / Kampus,Program Studi / Posisi,Lokasi,Kontak,Catatan",
        "Contoh Alumni,2026,XII F1,PTN,SNBP,Universitas Indonesia (UI),S1 Ilmu Komputer,Depok,alumni@contoh.sch.id,Juara Olimpiade",
      ].join("\r\n");
    const blob = new Blob([template], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "template-import-alumni-sac.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkSubmit = async () => {
    if (!onBulkImportAlumni || parsedCsvPreview.length === 0) return;
    setIsImporting(true);
    try {
      const ok = await onBulkImportAlumni(parsedCsvPreview, skipCsvDuplicates);
      if (ok) {
        setCsvText("");
        setShowImportModal(false);
        setActiveTab("TABLE");
      }
    } finally {
      setIsImporting(false);
    }
  };

  const handleRowClick = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
    setShowDeleteConfirm(false);
  };

  const renderActionButtons = (a: AlumniRecord) => (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setDetailAlumni(a);
        }}
        className="sneat-btn-primary flex items-center px-3 py-1.5 rounded-md text-xs font-medium"
      >
        <Eye className="w-3.5 h-3.5 mr-1" /> Detail
      </button>
      {userRole === "BK" && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openEditModal(a);
          }}
          className="flex items-center px-3 py-1.5 rounded-md bg-white text-xs font-medium border border-[#d9dee3] hover:bg-[#f5f5f9]"
          style={{ color: "#384551" }}
        >
          <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
        </button>
      )}
      {userRole === "BK" && (
        <>
          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteConfirm(true);
              }}
              className="flex items-center px-3 py-1.5 rounded-md bg-white text-xs font-medium border border-[#ff3e1d]/30 text-[#ff3e1d] hover:bg-[#ffe0db]"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" /> Hapus
            </button>
          ) : (
            <div className="flex items-center gap-2 pl-2 border-l border-[#ff3e1d]/30">
              <span className="text-xs font-semibold text-[#ff3e1d]">Yakin?</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteAlumni(a.id);
                  setSelectedId(null);
                  setShowDeleteConfirm(false);
                }}
                className="px-2.5 py-1.5 rounded-md text-xs font-semibold text-white bg-[#ff3e1d]"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(false);
                }}
                className="px-2 py-1.5 rounded text-xs font-medium text-[#697a8d]"
              >
                Batal
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: "#384551" }}>
            Database Alumni &amp; Rekam Jejak Angkatan
          </h2>
          <p className="text-sm mt-0.5" style={{ color: "#697a8d" }}>
            Rekam jejak lulusan lintas angkatan, grafik penerimaan PTN/SNBP/SNBT/Study Abroad, serta katalog beasiswa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          {onRefreshData && (
            <button
              type="button"
              onClick={onRefreshData}
              disabled={isRefreshing}
              className="flex items-center justify-center px-3.5 py-2 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold disabled:opacity-60 cursor-pointer"
              style={{ color: "#566a7f" }}
              title="Muat ulang data terbaru"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 ${isRefreshing ? "animate-spin text-[#696cff]" : ""}`}
              />
              <span>{isRefreshing ? "Menyinkronkan..." : "Sinkronkan Data"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center justify-center px-3.5 py-2 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold"
            style={{ color: "#566a7f" }}
          >
            <Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV
          </button>

          {userRole === "BK" && onBulkImportAlumni && (
            <button
              type="button"
              onClick={() => setShowImportModal(true)}
              className="flex items-center justify-center px-3.5 py-2 rounded-md border border-[#696cff]/40 bg-[#f4f5ff] hover:bg-[#e7e7ff] text-xs font-semibold text-[#696cff]"
            >
              <Upload className="w-3.5 h-3.5 mr-1.5" /> Import CSV
            </button>
          )}

          {userRole === "BK" && (
            <button
              type="button"
              onClick={openNewModal}
              className="sneat-btn-primary flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-medium rounded-md"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Tambah Data Alumni
            </button>
          )}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sneat-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            Total Alumni Terdata
          </p>
          <p className="text-2xl font-semibold mt-1" style={{ color: "#384551" }}>
            {totalAlumni}
          </p>
        </div>
        <div className="sneat-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            PTN &amp; Kedinasan
          </p>
          <p className="text-2xl font-semibold mt-1" style={{ color: "#696cff" }}>
            {ptnKedinasanCount}
          </p>
        </div>
        <div className="sneat-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            Study Abroad (LN)
          </p>
          <p className="text-2xl font-semibold mt-1" style={{ color: "#52a822" }}>
            {abroadCount}
          </p>
        </div>
        <div className="sneat-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            PTS (Swasta)
          </p>
          <p className="text-2xl font-semibold mt-1" style={{ color: "#03a9d4" }}>
            {workPtsCount}
          </p>
        </div>
      </div>

      {/* Section Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#eceef1] pb-3 print:hidden">
        <button
          type="button"
          onClick={() => setActiveTab("ANALYTICS")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "ANALYTICS"
              ? "text-white"
              : "bg-white border border-[#d9dee3] text-[#566a7f] hover:bg-[#f5f5f9]"
          }`}
          style={
            activeTab === "ANALYTICS"
              ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
              : undefined
          }
        >
          <BarChart3 className="w-4 h-4" />
          <span>Grafik Sebaran Alumni</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("MAP")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "MAP"
              ? "text-white"
              : "bg-white border border-[#d9dee3] text-[#566a7f] hover:bg-[#f5f5f9]"
          }`}
          style={
            activeTab === "MAP"
              ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
              : undefined
          }
        >
          <MapPin className="w-4 h-4" />
          <span>Peta Sebaran Kampus</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("TABLE")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "TABLE"
              ? "text-white"
              : "bg-white border border-[#d9dee3] text-[#566a7f] hover:bg-[#f5f5f9]"
          }`}
          style={
            activeTab === "TABLE"
              ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
              : undefined
          }
        >
          <Table2 className="w-4 h-4" />
          <span>Data Tabel Alumni ({alumni.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("SCHOLARSHIPS")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "SCHOLARSHIPS"
              ? "text-white"
              : "bg-white border border-[#d9dee3] text-[#566a7f] hover:bg-[#f5f5f9]"
          }`}
          style={
            activeTab === "SCHOLARSHIPS"
              ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
              : undefined
          }
        >
          <Globe className="w-4 h-4" />
          <span>Scholarship Database</span>
        </button>
      </div>

      {/* TAB 1: GRAFIK SEBARAN ALUMNI */}
      {activeTab === "ANALYTICS" && (
        <AlumniAnalyticsSection alumni={alumni} />
      )}

      {/* TAB 2: PETA SEBARAN KAMPUS */}
      {activeTab === "MAP" && (
        <AlumniCampusMapSection
          alumni={alumni}
          focusAlumni={lastSavedAlumni}
          onInspectAlumni={(rec) => setDetailAlumni(rec)}
        />
      )}

      {/* TAB 3: DATA TABLE ALUMNI */}
      {activeTab === "TABLE" && (
        <div className="sneat-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#eceef1] flex flex-col xl:flex-row gap-3 items-stretch xl:items-center justify-between">
            <div className="relative flex-1 xl:max-w-sm">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "#a1acb8" }}
              />
              <input
                type="text"
                placeholder="Cari nama alumni, kampus, jurusan, atau sub-jalur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="sneat-input pl-10 pr-3 py-2 text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
              >
                <option value="ALL">Semua Angkatan</option>
                {uniqueYears.map((yr) => {
                  const cohort = graduationYearToCohort(yr);
                  return (
                    <option key={yr} value={yr}>
                      {cohort ? `Angkatan ${cohort} (${yr})` : `Lulusan ${yr}`}
                    </option>
                  );
                })}
              </select>
              <select
                value={pathwayFilter}
                onChange={(e) => setPathwayFilter(e.target.value)}
                className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
              >
                <option value="ALL">Semua Jalur</option>
                {PATHWAYS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                value={subPathwayFilter}
                onChange={(e) => setSubPathwayFilter(e.target.value)}
                className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
              >
                <option value="ALL">Semua Sub-Jalur</option>
                <option value="SNBP">SNBP</option>
                <option value="SNBT">SNBT</option>
                <option value="MANDIRI">Mandiri</option>
              </select>
              <select
                value={duplicateFilter}
                onChange={(e) =>
                  setDuplicateFilter(e.target.value as "ALL" | "UNIQUE" | "DUPLICATES_ONLY")
                }
                className="sneat-input !w-auto px-3 py-2 text-xs font-semibold cursor-pointer"
              >
                <option value="ALL">Semua Baris ({alumni.length})</option>
                <option value="UNIQUE">Bebas Duplikat (Nama Unik)</option>
                <option value="DUPLICATES_ONLY">
                  Khusus Nama Ganda ({duplicateSummary.duplicateStudentCount})
                </option>
              </select>
            </div>
          </div>

          {/* Duplicate Audit Strip */}
          <div
            className="px-4 sm:px-5 py-2.5 border-b border-[#eceef1] flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{
              background: duplicateSummary.duplicateStudentCount > 0 ? "#fff8ec" : "#edfbf3",
              color: "#384551",
            }}
          >
            <div className="flex items-center gap-2">
              {duplicateSummary.duplicateStudentCount > 0 ? (
                <AlertTriangle className="w-4 h-4 text-[#d97706] shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#52a822] shrink-0" />
              )}
              <span>
                {duplicateSummary.duplicateStudentCount > 0 ? (
                  <>
                    Terdeteksi <b>{duplicateSummary.duplicateStudentCount}</b> nama alumni terdata &gt;1x (
                    <b>{duplicateSummary.exactSameCampusRowsCount}</b> duplikat kampus sama).
                  </>
                ) : (
                  <>
                    Audit Duplikat Aktif: <b>0 nama ganda</b> ditemukan pada database aktif (
                    {alumni.length} siswa unik).
                  </>
                )}
              </span>
            </div>
            {duplicateSummary.duplicateStudentCount > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDuplicateFilter((prev) =>
                      prev === "DUPLICATES_ONLY" ? "UNIQUE" : "DUPLICATES_ONLY"
                    )
                  }
                  className="px-2.5 py-1 rounded bg-white border border-[#d97706]/40 text-[#d97706] font-semibold hover:bg-[#fff3db]"
                >
                  {duplicateFilter === "DUPLICATES_ONLY"
                    ? "Terapkan Bebas Duplikat"
                    : "Cek Nama Ganda"}
                </button>
              </div>
            )}
          </div>

          {/* MOBILE CARD VIEW (< md) */}
          <div className="md:hidden divide-y divide-[#eceef1]">
            {paginatedAlumni.length > 0 ? (
              paginatedAlumni.map((a, idx) => {
                const rowNo = pageStartIdx + idx + 1;
                const isSelected = selectedId === a.id;
                const cohort = getAlumniCohort(a);
                const subPathway = getAlumniSubPathway(a);
                const dupInfo = duplicateSummary.byStudentName.get(
                  normalizeStudentNameKey(a.fullName)
                );
                return (
                  <div
                    key={a.id}
                    onClick={() => handleRowClick(a.id)}
                    className="p-4 cursor-pointer transition-colors"
                    style={{
                      background: isSelected ? "#e8fadf" : undefined,
                      boxShadow: isSelected ? "inset 3px 0 0 #71dd37" : "none",
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-bold text-[#a1acb8]">#{rowNo}</span>
                          <p className="font-semibold text-sm truncate" style={{ color: "#384551" }}>
                            {a.fullName}
                          </p>
                          {dupInfo && dupInfo.totalEntries > 1 && (
                            <span className="px-1.5 py-0.5 rounded bg-[#fff8ec] border border-[#ffe3b3] text-[10px] font-bold text-[#d97706]">
                              {dupInfo.hasSameCampusDupe
                                ? `Duplikat (${dupInfo.totalEntries}x)`
                                : `Multi-Kampus (${dupInfo.totalEntries}x)`}
                            </span>
                          )}
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: "#a1acb8" }}>
                          {cohort ? `Angkatan ${cohort} (${a.graduationYear})` : `Tahun ${a.graduationYear}`} &middot; Eks {a.lastClass}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            pathwayBadgeClass[a.pathway] || "bg-label-primary"
                          }`}
                        >
                          {a.pathway}
                        </span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#f5f5f9] text-[#566a7f]">
                          {subPathway}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 space-y-0.5 text-xs">
                      <p className="font-semibold" style={{ color: "#696cff" }}>
                        {a.institution}
                      </p>
                      <p style={{ color: "#697a8d" }}>
                        {a.majorOrRole} &middot; {a.location}
                      </p>
                    </div>

                    {isSelected && (
                      <div className="mt-3 pt-3 border-t border-[#c3eeaa] space-y-2">
                        <span className="block text-[11px] font-semibold" style={{ color: "#52a822" }}>
                          ✓ Terpilih
                        </span>
                        {renderActionButtons(a)}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs" style={{ color: "#a1acb8" }}>
                Tidak ada data alumni yang sesuai filter.
              </div>
            )}
          </div>

          {/* DESKTOP & TABLET TABLE VIEW (md+) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#eceef1] bg-[#f9fafb]">
                  <th className="px-3 lg:px-4 py-3.5 text-[11px] font-semibold uppercase tracking-wider w-12 text-center" style={{ color: "#566a7f" }}>
                    No
                  </th>
                  <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                    Angkatan
                  </th>
                  <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                    Nama Alumni
                  </th>
                  <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                    Jalur / Seleksi
                  </th>
                  <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                    Institusi / Jurusan
                  </th>
                  <th className="hidden xl:table-cell px-4 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                    Lokasi
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedAlumni.length > 0 ? (
                  paginatedAlumni.map((a, i) => {
                    const isSelected = selectedId === a.id;
                    const rowNo = pageStartIdx + i + 1;
                    const cohort = getAlumniCohort(a);
                    const subPathway = getAlumniSubPathway(a);
                    const dupInfo = duplicateSummary.byStudentName.get(
                      normalizeStudentNameKey(a.fullName)
                    );
                    const cohortStyle =
                      cohort === 10
                        ? { bg: "#fff0e1", text: "#d95d16", border: "#ffd3b6" }
                        : cohort === 9
                          ? { bg: "#fef9c3", text: "#a16207", border: "#fde047" }
                          : { bg: "#e7e7ff", text: "#5f61e6", border: "#d0d1ff" };
                    return (
                      <React.Fragment key={a.id}>
                        <tr
                          onClick={() => handleRowClick(a.id)}
                          className="transition-colors cursor-pointer"
                          style={{
                            borderBottom: isSelected
                              ? "none"
                              : i < paginatedAlumni.length - 1
                                ? "1px solid #eceef1"
                                : "none",
                            background: isSelected ? "#e8fadf" : undefined,
                            boxShadow: isSelected ? "inset 3px 0 0 #71dd37" : "none",
                          }}
                        >
                          <td className="px-3 lg:px-4 py-3.5 text-center text-xs font-semibold tabular-nums" style={{ color: "#8592a3" }}>
                            {rowNo}
                          </td>
                          <td className="px-4 lg:px-5 py-3.5 whitespace-nowrap">
                            <span
                              className="inline-flex items-center px-2 py-0.5 rounded border font-semibold text-xs"
                              style={{
                                background: cohortStyle.bg,
                                color: cohortStyle.text,
                                borderColor: cohortStyle.border,
                              }}
                            >
                              <GraduationCap className="w-3.5 h-3.5 mr-1" />
                              {cohort ? `Akt ${cohort}` : a.graduationYear}
                            </span>
                            <span className="text-[11px] block mt-0.5 pl-1" style={{ color: "#a1acb8" }}>
                              {a.graduationYear}
                            </span>
                          </td>
                          <td className="px-4 lg:px-5 py-3.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-semibold text-sm" style={{ color: "#384551" }}>
                                {a.fullName}
                              </p>
                              {dupInfo && dupInfo.totalEntries > 1 && (
                                <span className="px-1.5 py-0.5 rounded bg-[#fff8ec] border border-[#ffe3b3] text-[10px] font-bold text-[#d97706]">
                                  {dupInfo.hasSameCampusDupe
                                    ? `Duplikat (${dupInfo.totalEntries}x)`
                                    : `Multi-Kampus (${dupInfo.totalEntries}x)`}
                                </span>
                              )}
                            </div>
                            <p className="text-xs" style={{ color: "#a1acb8" }}>
                              Eks {a.lastClass}
                            </p>
                          </td>
                          <td className="px-4 lg:px-5 py-3.5 whitespace-nowrap">
                            <div className="flex flex-col items-start gap-1">
                              <span
                                className={`px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                                  pathwayBadgeClass[a.pathway] || "bg-label-primary"
                                }`}
                              >
                                {a.pathway}
                              </span>
                              <span className="text-[10px] font-semibold text-[#566a7f]">
                                {subPathway}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 lg:px-5 py-3.5">
                            <p className="font-semibold text-xs" style={{ color: "#384551" }}>
                              {a.institution}
                            </p>
                            <p className="text-xs" style={{ color: "#697a8d" }}>
                              {a.majorOrRole}
                              <span className="xl:hidden"> &middot; {a.location}</span>
                            </p>
                          </td>
                          <td className="hidden xl:table-cell px-4 py-3.5 whitespace-nowrap text-xs" style={{ color: "#697a8d" }}>
                            <span className="flex items-center">
                              <MapPin className="w-3.5 h-3.5 mr-1" style={{ color: "#a1acb8" }} />
                              {a.location}
                            </span>
                          </td>
                        </tr>

                        {/* Inline Action Bar */}
                        {isSelected && (
                          <tr style={{ background: "#daf7c8", boxShadow: "inset 3px 0 0 #71dd37" }}>
                            <td
                              colSpan={6}
                              className="px-4 lg:px-5 py-2.5"
                              style={{
                                borderBottom:
                                  i < paginatedAlumni.length - 1 ? "1px solid #c3eeaa" : "none",
                              }}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold" style={{ color: "#52a822" }}>
                                  ✓ Terpilih — {a.fullName}
                                </span>
                                {renderActionButtons(a)}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm" style={{ color: "#a1acb8" }}>
                      Tidak ada data alumni yang sesuai filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {filteredAlumni.length > 0 && (
            <div className="px-4 lg:px-5 py-3.5 border-t border-[#eceef1] bg-[#fafbfc] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: "#697a8d" }}>
                <span>
                  Menampilkan{" "}
                  <strong style={{ color: "#384551" }}>
                    {pageStartIdx + 1}–{Math.min(pageStartIdx + paginatedAlumni.length, filteredAlumni.length)}
                  </strong>{" "}
                  dari <strong style={{ color: "#384551" }}>{filteredAlumni.length}</strong> baris
                </span>
                <select
                  aria-label="Jumlah baris per halaman"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1 rounded-md border border-[#d9dee3] bg-white text-xs font-medium outline-none focus:border-[#696cff]"
                  style={{ color: "#566a7f" }}
                >
                  <option value={50}>50 / hal</option>
                  <option value={100}>100 / hal</option>
                  <option value={250}>250 / hal</option>
                  <option value={9999}>Semua ({filteredAlumni.length})</option>
                </select>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2">
                <span className="text-xs font-medium mr-1" style={{ color: "#697a8d" }}>
                  Halaman <strong style={{ color: "#384551" }}>{safePage}</strong> / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold border border-[#d9dee3] bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f5f5f9]"
                  style={{ color: "#566a7f" }}
                >
                  &larr; Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold border border-[#d9dee3] bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f5f5f9]"
                  style={{ color: "#566a7f" }}
                >
                  Berikutnya &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SCHOLARSHIP DATABASE */}
      {activeTab === "SCHOLARSHIPS" && <ScholarshipCatalogSection />}

      {/* Detail Alumni Modal */}
      {detailAlumni && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(67, 89, 113, 0.45)" }}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white overflow-hidden"
            style={{ boxShadow: "0 8px 32px rgba(67, 89, 113, 0.25)" }}
          >
            <div className="px-6 py-4 border-b border-[#eceef1] flex items-center justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${pathwayBadgeClass[detailAlumni.pathway]}`}>
                    {detailAlumni.pathway} &middot; {getAlumniSubPathway(detailAlumni)}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#f5f5f9] text-[#566a7f]">
                    {getAlumniCohort(detailAlumni)
                      ? `Angkatan ${getAlumniCohort(detailAlumni)} (${detailAlumni.graduationYear})`
                      : detailAlumni.graduationYear}
                  </span>
                </div>
                <h3 className="text-lg font-semibold mt-1.5" style={{ color: "#384551" }}>
                  {detailAlumni.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailAlumni(null)}
                className="p-1.5 rounded-md text-[#697a8d] hover:bg-[#f5f5f9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3.5 text-xs">
              <div className="p-4 rounded-lg bg-[#f5f5f9]">
                <p className="text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center" style={{ color: "#a1acb8" }}>
                  <Building2 className="w-3.5 h-3.5 mr-1" /> Institusi / Perusahaan
                </p>
                <p className="font-semibold text-sm" style={{ color: "#696cff" }}>
                  {detailAlumni.institution}
                </p>
                <p className="mt-0.5" style={{ color: "#384551" }}>
                  {detailAlumni.majorOrRole}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg border border-[#eceef1]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: "#a1acb8" }}>
                    Kelas Terakhir
                  </p>
                  <p className="font-semibold" style={{ color: "#384551" }}>
                    {detailAlumni.lastClass}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg border border-[#eceef1]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: "#a1acb8" }}>
                    Lokasi
                  </p>
                  <p className="font-semibold" style={{ color: "#384551" }}>
                    {detailAlumni.location}
                  </p>
                </div>
              </div>

              {detailAlumni.contact && (
                <div className="p-3.5 rounded-lg border border-[#eceef1]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-0.5 flex items-center" style={{ color: "#a1acb8" }}>
                    <Mail className="w-3.5 h-3.5 mr-1" /> Kontak
                  </p>
                  <p className="font-medium" style={{ color: "#384551" }}>
                    {detailAlumni.contact}
                  </p>
                </div>
              )}

              {detailAlumni.notes && (
                <div className="p-3.5 rounded-lg bg-[#f5f5f9]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "#a1acb8" }}>
                    Catatan BK
                  </p>
                  <p className="leading-relaxed" style={{ color: "#384551" }}>
                    {detailAlumni.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-[#eceef1] flex justify-end bg-[#f9fafb]">
              <button
                type="button"
                onClick={() => setDetailAlumni(null)}
                className="sneat-btn-primary px-5 py-2 rounded-md text-xs font-medium"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Alumni Modal */}
      {showFormModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(67, 89, 113, 0.45)" }}
        >
          <div
            className="w-full max-w-xl rounded-xl bg-white overflow-hidden flex flex-col max-h-[90vh]"
            style={{ boxShadow: "0 8px 32px rgba(67, 89, 113, 0.25)" }}
          >
            <div className="px-6 py-4 border-b border-[#eceef1] flex items-center justify-between">
              <h3 className="text-base font-semibold" style={{ color: "#384551" }}>
                {editingAlumni ? `Edit Alumni: ${editingAlumni.fullName}` : "Tambah Data Alumni Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="p-1.5 rounded-md text-[#697a8d] hover:bg-[#f5f5f9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Nama Lengkap Alumni *
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    placeholder="Nama lengkap alumni"
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Angkatan Ke- *
                  </label>
                  <select
                    value={formCohort}
                    onChange={(e) => handleCohortChange(Number(e.target.value))}
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  >
                    {Array.from({ length: 15 }, (_, idx) => idx + 1).map((n) => (
                      <option key={n} value={n}>
                        Angkatan {n} (Lulus {cohortToGraduationYear(n)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Tahun Lulus *
                  </label>
                  <input
                    type="text"
                    value={formYear}
                    onChange={(e) => handleYearChange(e.target.value)}
                    required
                    placeholder="2026"
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CreatableCombobox
                  label="Kelas Terakhir"
                  options={options.classes}
                  value={formClass}
                  onChange={setFormClass}
                  onAddNew={(v) => onAddNewOption("classes", v)}
                  required
                />
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Jalur Karir / Studi *
                  </label>
                  <select
                    value={formPathway}
                    onChange={(e) => setFormPathway(e.target.value as AlumniPathway)}
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  >
                    {PATHWAYS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Sub-Jalur Seleksi *
                  </label>
                  <select
                    value={formSubPathway}
                    onChange={(e) => setFormSubPathway(e.target.value)}
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  >
                    {SUB_PATHWAY_OPTIONS.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Kota / Negara
                  </label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="Contoh: Depok, Jawa Barat"
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Nama Universitas / Institusi / Perusahaan *
                </label>
                <input
                  type="text"
                  value={formInstitution}
                  onChange={(e) => setFormInstitution(e.target.value)}
                  required
                  placeholder="Contoh: Universitas Indonesia (UI) / Universiti Malaya"
                  className="sneat-input px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Jurusan / Program Studi / Posisi *
                  </label>
                  <input
                    type="text"
                    value={formMajorOrRole}
                    onChange={(e) => setFormMajorOrRole(e.target.value)}
                    required
                    placeholder="Contoh: S1 Kedokteran / Software Engineer"
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Email / No. HP Alumni
                  </label>
                  <input
                    type="text"
                    value={formContact}
                    onChange={(e) => setFormContact(e.target.value)}
                    placeholder="email@alumni.sch.id"
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Catatan Tambahan
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Detail jalur (SIMAK UI / SMUP / Talent Scouting), prestasi, dll."
                  className="sneat-input px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end space-x-2.5 pt-3 border-t border-[#eceef1]">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 rounded-md border border-[#d9dee3] text-xs font-medium text-[#566a7f] hover:bg-[#f5f5f9]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="sneat-btn-primary flex items-center px-4 py-2 rounded-md text-xs font-medium"
                >
                  <Check className="w-3.5 h-3.5 mr-1" /> Simpan Data Alumni
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk CSV Import Modal (BK Only) */}
      {showImportModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(67, 89, 113, 0.45)" }}
        >
          <div
            className="w-full max-w-2xl rounded-xl bg-white overflow-hidden flex flex-col max-h-[90vh]"
            style={{ boxShadow: "0 8px 32px rgba(67, 89, 113, 0.25)" }}
          >
            <div className="px-6 py-4 border-b border-[#eceef1] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#696cff]" />
                <h3 className="text-base font-semibold" style={{ color: "#384551" }}>
                  Import Massal Data Alumni (CSV / Google Sheets)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="p-1.5 rounded-md text-[#697a8d] hover:bg-[#f5f5f9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-3.5 rounded-lg bg-[#f4f5ff] border border-[#dcdfff] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p style={{ color: "#384551" }}>
                  Unduh template CSV atau tempel baris dari Google Sheets (format:{" "}
                  <code>Nama, Tahun Lulus, Kelas, Jalur, Sub-Jalur, Kampus, Prodi, Lokasi</code>).
                </p>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="px-3 py-1.5 rounded-md bg-white border border-[#696cff]/40 text-[#696cff] font-semibold shrink-0 hover:bg-[#e7e7ff]"
                >
                  Unduh Template CSV
                </button>
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Unggah File .CSV atau Tempel Teks CSV / Tab-Separated
                </label>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setCsvText(String(reader.result || ""));
                    reader.readAsText(file);
                  }}
                  className="block w-full text-xs text-[#566a7f] mb-2 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-[#d9dee3] file:bg-[#f5f5f9] file:font-semibold"
                />
                <textarea
                  rows={7}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  placeholder="Nama Alumni,2026,XII F1,PTN,SNBP,Universitas Indonesia (UI),S1 Kedokteran,Depok"
                  className="sneat-input px-3.5 py-2.5 text-xs font-mono"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#384551] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={skipCsvDuplicates}
                  onChange={(e) => setSkipCsvDuplicates(e.target.checked)}
                  className="rounded border-[#d9dee3] text-[#696cff]"
                />
                <span>
                  Otomatis filter &amp; lewati entri ganda (nama + kampus sudah ada) saat impor
                </span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#eceef1]">
                <div className="text-xs">
                  {parsedCsvPreview.length > 0 ? (
                    <span className="font-semibold" style={{ color: "#52a822" }}>
                      ✓ {skipCsvDuplicates ? csvDuplicateAudit.uniqueCount : parsedCsvPreview.length}{" "}
                      baris siap diimpor
                      {csvDuplicateAudit.duplicateCount > 0 && (
                        <span className="ml-1.5 text-[#d97706]">
                          ({csvDuplicateAudit.duplicateCount} duplikat terdeteksi
                          {skipCsvDuplicates ? ", akan dilewati" : ""})
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="font-semibold" style={{ color: "#8592a3" }}>
                      Menunggu input CSV yang valid...
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImportModal(false)}
                    className="px-4 py-2 rounded-md border border-[#d9dee3] font-medium text-[#566a7f] hover:bg-[#f5f5f9]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={
                      parsedCsvPreview.length === 0 ||
                      (skipCsvDuplicates && csvDuplicateAudit.uniqueCount === 0) ||
                      isImporting
                    }
                    onClick={handleBulkSubmit}
                    className="sneat-btn-primary px-4 py-2 rounded-md font-semibold disabled:opacity-50"
                  >
                    {isImporting
                      ? "Mengimpor..."
                      : `Import ${
                          skipCsvDuplicates
                            ? csvDuplicateAudit.uniqueCount
                            : parsedCsvPreview.length
                        } Alumni`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
