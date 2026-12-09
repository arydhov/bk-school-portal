"use client";

import React, { useState } from "react";
import { AlumniRecord, AlumniPathway, UserRole, DropdownOptions } from "@/types";
import { CreatableCombobox } from "@/components/ui/CreatableCombobox";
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
} from "lucide-react";

interface AlumniDatabaseViewProps {
  alumni: AlumniRecord[];
  userRole: UserRole;
  options: DropdownOptions;
  onAddNewOption: (category: keyof DropdownOptions, val: string) => void;
  onSaveAlumni: (record: AlumniRecord, isNew: boolean) => void;
  onDeleteAlumni: (id: string) => void;
}

const PATHWAYS: AlumniPathway[] = [
  "PTN",
  "PTS",
  "Luar Negeri",
  "Kedinasan",
  "Bekerja / Wirausaha",
];

const pathwayStyle: Record<AlumniPathway, { bg: string; color: string }> = {
  PTN: { bg: "#e8edf4", color: "#1e3a5f" },
  PTS: { bg: "#eef2f7", color: "#475569" },
  "Luar Negeri": { bg: "#dff0e5", color: "#2d5a3f" },
  Kedinasan: { bg: "#fef3cd", color: "#8a6d1b" },
  "Bekerja / Wirausaha": { bg: "#f3e8ff", color: "#6b21a8" },
};

export function AlumniDatabaseView({
  alumni,
  userRole,
  options,
  onAddNewOption,
  onSaveAlumni,
  onDeleteAlumni,
}: AlumniDatabaseViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [pathwayFilter, setPathwayFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [detailAlumni, setDetailAlumni] = useState<AlumniRecord | null>(null);

  // Modal state
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState<AlumniRecord | null>(null);
  const [formName, setFormName] = useState("");
  const [formYear, setFormYear] = useState("2025");
  const [formClass, setFormClass] = useState("XII F1");
  const [formPathway, setFormPathway] = useState<AlumniPathway>("PTN");
  const [formInstitution, setFormInstitution] = useState("");
  const [formMajorOrRole, setFormMajorOrRole] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formContact, setFormContact] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const uniqueYears = Array.from(new Set(alumni.map((a) => a.graduationYear))).sort(
    (a, b) => Number(b) - Number(a)
  );

  const filteredAlumni = alumni.filter((a) => {
    const matchSearch =
      a.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.institution.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.majorOrRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchYear = yearFilter === "ALL" || a.graduationYear === yearFilter;
    const matchPathway = pathwayFilter === "ALL" || a.pathway === pathwayFilter;
    return matchSearch && matchYear && matchPathway;
  });

  // KPI metrics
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
    setFormYear("2025");
    setFormClass(options.classes[0] || "XII F1");
    setFormPathway("PTN");
    setFormInstitution("");
    setFormMajorOrRole("");
    setFormLocation("");
    setFormContact("");
    setFormNotes("");
    setShowFormModal(true);
  };

  const openEditModal = (record: AlumniRecord) => {
    setEditingAlumni(record);
    setFormName(record.fullName);
    setFormYear(record.graduationYear);
    setFormClass(record.lastClass);
    setFormPathway(record.pathway);
    setFormInstitution(record.institution);
    setFormMajorOrRole(record.majorOrRole);
    setFormLocation(record.location);
    setFormContact(record.contact || "");
    setFormNotes(record.notes || "");
    setShowFormModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formInstitution.trim() || !formMajorOrRole.trim()) return;

    const record: AlumniRecord = {
      id: editingAlumni?.id || "alm-" + Date.now(),
      fullName: formName.trim(),
      graduationYear: formYear.trim(),
      lastClass: formClass.trim(),
      pathway: formPathway,
      institution: formInstitution.trim(),
      majorOrRole: formMajorOrRole.trim(),
      location: formLocation.trim() || "Indonesia",
      contact: formContact.trim(),
      notes: formNotes.trim(),
    };

    onSaveAlumni(record, !editingAlumni);
    setShowFormModal(false);
    setEditingAlumni(null);
  };

  const handleRowClick = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
    setShowDeleteConfirm(false);
  };

  const selectStyle =
    "px-2.5 py-2 rounded border text-[11px] font-medium outline-none appearance-none cursor-pointer";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
            Database Alumni
          </h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
            Rekam jejak lulusan, sebaran perguruan tinggi (PTN/PTS/Luar Negeri), kedinasan, dan karir alumni sekolah.
          </p>
        </div>
        {userRole === "BK" && (
          <button
            type="button"
            onClick={openNewModal}
            className="flex items-center justify-center px-4 py-2 text-xs font-semibold rounded text-white shrink-0 transition-opacity hover:opacity-90"
            style={{ background: "#1e3a5f" }}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Tambah Data Alumni
          </button>
        )}
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          className="p-4 rounded border"
          style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            Total Alumni Terdata
          </p>
          <p className="text-xl font-bold mt-1" style={{ color: "var(--foreground)" }}>
            {totalAlumni}
          </p>
        </div>
        <div
          className="p-4 rounded border"
          style={{ background: "#f3f6fb", borderColor: "#d0daea" }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "#1e3a5f" }}>
            PTN &amp; Kedinasan
          </p>
          <p className="text-xl font-bold mt-1" style={{ color: "#1e3a5f" }}>
            {ptnKedinasanCount}
          </p>
        </div>
        <div
          className="p-4 rounded border"
          style={{ background: "#f2fbf5", borderColor: "#c6ebd2" }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "#2d5a3f" }}>
            Study Abroad
          </p>
          <p className="text-xl font-bold mt-1" style={{ color: "#2d5a3f" }}>
            {abroadCount}
          </p>
        </div>
        <div
          className="p-4 rounded border"
          style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            PTS / Bekerja
          </p>
          <p className="text-xl font-bold mt-1" style={{ color: "var(--foreground)" }}>
            {workPtsCount}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div
        className="p-3 rounded border flex flex-col sm:flex-row gap-2.5"
        style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
      >
        <div className="relative flex-1">
          <Search
            className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "var(--muted-light)" }}
          />
          <input
            type="text"
            placeholder="Cari nama alumni, universitas, jurusan, atau lokasi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded border text-xs outline-none"
            style={{
              borderColor: "var(--card-border)",
              background: "var(--surface)",
              color: "var(--foreground)",
            }}
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className={selectStyle}
            style={{
              borderColor: "var(--card-border)",
              background: "var(--surface)",
              color: "var(--foreground)",
            }}
          >
            <option value="ALL">Semua Angkatan</option>
            {uniqueYears.map((yr) => (
              <option key={yr} value={yr}>
                Lulusan {yr}
              </option>
            ))}
          </select>
          <select
            value={pathwayFilter}
            onChange={(e) => setPathwayFilter(e.target.value)}
            className={selectStyle}
            style={{
              borderColor: "var(--card-border)",
              background: "var(--surface)",
              color: "var(--foreground)",
            }}
          >
            <option value="ALL">Semua Jalur</option>
            {PATHWAYS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded border overflow-hidden"
        style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr style={{ background: "var(--surface)" }}>
                <th
                  className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest border-b"
                  style={{ color: "var(--muted)", borderColor: "var(--card-border)" }}
                >
                  Angkatan
                </th>
                <th
                  className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest border-b"
                  style={{ color: "var(--muted)", borderColor: "var(--card-border)" }}
                >
                  Nama Alumni
                </th>
                <th
                  className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest border-b"
                  style={{ color: "var(--muted)", borderColor: "var(--card-border)" }}
                >
                  Jalur
                </th>
                <th
                  className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest border-b"
                  style={{ color: "var(--muted)", borderColor: "var(--card-border)" }}
                >
                  Institusi / Kampus
                </th>
                <th
                  className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest border-b"
                  style={{ color: "var(--muted)", borderColor: "var(--card-border)" }}
                >
                  Jurusan / Posisi
                </th>
                <th
                  className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest border-b"
                  style={{ color: "var(--muted)", borderColor: "var(--card-border)" }}
                >
                  Lokasi
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAlumni.length > 0 ? (
                filteredAlumni.map((a, i) => {
                  const ps = pathwayStyle[a.pathway] || pathwayStyle.PTN;
                  const isSelected = selectedId === a.id;
                  return (
                    <React.Fragment key={a.id}>
                      <tr
                        onClick={() => handleRowClick(a.id)}
                        className="transition-colors cursor-pointer"
                        style={{
                          borderBottom: isSelected
                            ? "none"
                            : i < filteredAlumni.length - 1
                              ? "1px solid var(--card-border)"
                              : "none",
                          background: isSelected ? "#e6f7ed" : "transparent",
                          boxShadow: isSelected ? "inset 3px 0 0 #22c55e" : "none",
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.background = "var(--surface)";
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.background = "transparent";
                        }}
                      >
                        <td className="px-4 py-3 whitespace-nowrap font-semibold" style={{ color: "#1e3a5f" }}>
                          <span className="flex items-center">
                            <GraduationCap className="w-3.5 h-3.5 mr-1.5" />
                            {a.graduationYear}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold" style={{ color: "var(--foreground)" }}>
                            {a.fullName}
                          </p>
                          <p className="text-[10px] mt-0.5" style={{ color: "var(--muted)" }}>
                            Eks {a.lastClass}
                          </p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-bold"
                            style={{ background: ps.bg, color: ps.color }}
                          >
                            {a.pathway}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium" style={{ color: "var(--foreground)" }}>
                          {a.institution}
                        </td>
                        <td className="px-4 py-3" style={{ color: "var(--muted)" }}>
                          {a.majorOrRole}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap" style={{ color: "var(--muted)" }}>
                          <span className="flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            {a.location}
                          </span>
                        </td>
                      </tr>

                      {/* Inline Action Bar */}
                      {isSelected && (
                        <tr style={{ background: "#d4f0de", boxShadow: "inset 3px 0 0 #22c55e" }}>
                          <td
                            colSpan={6}
                            className="px-4 py-2"
                            style={{
                              borderBottom:
                                i < filteredAlumni.length - 1 ? "1px solid #b8e6c8" : "none",
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-semibold" style={{ color: "#16a34a" }}>
                                ✓ Terpilih — {a.fullName}
                              </span>
                              <div className="flex items-center space-x-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDetailAlumni(a);
                                  }}
                                  className="flex items-center px-3 py-1.5 rounded text-[11px] font-semibold"
                                  style={{ background: "#1e3a5f", color: "#ffffff" }}
                                >
                                  <Eye className="w-3 h-3 mr-1" /> Detail
                                </button>
                                {userRole === "BK" && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openEditModal(a);
                                    }}
                                    className="flex items-center px-3 py-1.5 rounded border text-[11px] font-semibold bg-white"
                                    style={{ borderColor: "#b8e6c8", color: "var(--foreground)" }}
                                  >
                                    <Pencil className="w-3 h-3 mr-1" /> Edit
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
                                        className="flex items-center px-3 py-1.5 rounded border text-[11px] font-semibold bg-white"
                                        style={{ borderColor: "#f0d0d0", color: "#943030" }}
                                      >
                                        <Trash2 className="w-3 h-3 mr-1" /> Hapus
                                      </button>
                                    ) : (
                                      <div
                                        className="flex items-center space-x-1.5 ml-1 pl-2.5 border-l"
                                        style={{ borderColor: "#e0a0a0" }}
                                      >
                                        <span className="text-[10px] font-bold" style={{ color: "#943030" }}>
                                          Yakin hapus?
                                        </span>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteAlumni(a.id);
                                            setSelectedId(null);
                                            setShowDeleteConfirm(false);
                                          }}
                                          className="px-2.5 py-1.5 rounded text-[11px] font-bold text-white"
                                          style={{ background: "#dc2626" }}
                                        >
                                          Ya, Hapus
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setShowDeleteConfirm(false);
                                          }}
                                          className="px-2 py-1.5 rounded text-[11px] font-medium"
                                          style={{ color: "var(--muted)" }}
                                        >
                                          Batal
                                        </button>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-xs"
                    style={{ color: "var(--muted-light)" }}
                  >
                    Tidak ada data alumni yang sesuai filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Alumni Modal */}
      {detailAlumni && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.3)" }}
        >
          <div
            className="w-full max-w-lg rounded-lg shadow-xl border overflow-hidden"
            style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
          >
            <div
              className="px-5 py-4 border-b flex items-center justify-between"
              style={{ background: "var(--surface)", borderColor: "var(--card-border)" }}
            >
              <div>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded"
                  style={{
                    background: pathwayStyle[detailAlumni.pathway].bg,
                    color: pathwayStyle[detailAlumni.pathway].color,
                  }}
                >
                  {detailAlumni.pathway} &middot; Angkatan {detailAlumni.graduationYear}
                </span>
                <h3 className="text-base font-bold mt-1" style={{ color: "var(--foreground)" }}>
                  {detailAlumni.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailAlumni(null)}
                className="p-1 rounded"
                style={{ color: "var(--muted)" }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="p-3 rounded border" style={{ borderColor: "var(--card-border)" }}>
                <p className="text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center" style={{ color: "var(--muted-light)" }}>
                  <Building2 className="w-3 h-3 mr-1" /> Institusi / Perusahaan
                </p>
                <p className="font-bold text-sm" style={{ color: "#1e3a5f" }}>
                  {detailAlumni.institution}
                </p>
                <p className="mt-0.5" style={{ color: "var(--foreground)" }}>
                  {detailAlumni.majorOrRole}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded border" style={{ borderColor: "var(--card-border)" }}>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: "var(--muted-light)" }}>
                    Kelas Terakhir
                  </p>
                  <p className="font-semibold" style={{ color: "var(--foreground)" }}>
                    {detailAlumni.lastClass}
                  </p>
                </div>
                <div className="p-3 rounded border" style={{ borderColor: "var(--card-border)" }}>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: "var(--muted-light)" }}>
                    Lokasi
                  </p>
                  <p className="font-semibold" style={{ color: "var(--foreground)" }}>
                    {detailAlumni.location}
                  </p>
                </div>
              </div>

              {detailAlumni.contact && (
                <div className="p-3 rounded border" style={{ borderColor: "var(--card-border)" }}>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5 flex items-center" style={{ color: "var(--muted-light)" }}>
                    <Mail className="w-3 h-3 mr-1" /> Kontak
                  </p>
                  <p className="font-medium" style={{ color: "var(--foreground)" }}>
                    {detailAlumni.contact}
                  </p>
                </div>
              )}

              {detailAlumni.notes && (
                <div className="p-3 rounded border" style={{ borderColor: "var(--card-border)", background: "var(--surface)" }}>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: "var(--muted-light)" }}>
                    Catatan BK
                  </p>
                  <p className="leading-relaxed" style={{ color: "var(--foreground)" }}>
                    {detailAlumni.notes}
                  </p>
                </div>
              )}
            </div>

            <div
              className="px-5 py-3 border-t flex justify-end"
              style={{ background: "var(--surface)", borderColor: "var(--card-border)" }}
            >
              <button
                type="button"
                onClick={() => setDetailAlumni(null)}
                className="px-4 py-2 rounded text-xs font-semibold text-white"
                style={{ background: "#1e3a5f" }}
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.3)" }}
        >
          <div
            className="w-full max-w-xl rounded-lg shadow-xl border overflow-hidden flex flex-col max-h-[90vh]"
            style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
          >
            <div
              className="px-5 py-3.5 border-b flex items-center justify-between"
              style={{ background: "var(--surface)", borderColor: "var(--card-border)" }}
            >
              <h3 className="text-sm font-bold" style={{ color: "var(--foreground)" }}>
                {editingAlumni ? `Edit Alumni: ${editingAlumni.fullName}` : "Tambah Data Alumni Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="p-1 rounded"
                style={{ color: "var(--muted)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                    Nama Lengkap Alumni *
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    placeholder="Nama lengkap alumni"
                    className="w-full px-3 py-2 rounded border text-sm outline-none"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                    Tahun Lulus *
                  </label>
                  <input
                    type="text"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    required
                    placeholder="2025"
                    className="w-full px-3 py-2 rounded border text-sm outline-none"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <CreatableCombobox
                  label="Kelas Terakhir"
                  options={options.classes}
                  value={formClass}
                  onChange={setFormClass}
                  onAddNew={(v) => onAddNewOption("classes", v)}
                  required
                />
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                    Jalur Karir / Studi *
                  </label>
                  <select
                    value={formPathway}
                    onChange={(e) => setFormPathway(e.target.value as AlumniPathway)}
                    className="w-full px-3 py-2.5 rounded border text-sm outline-none bg-white"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  >
                    {PATHWAYS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                  Nama Universitas / Institusi / Perusahaan *
                </label>
                <input
                  type="text"
                  value={formInstitution}
                  onChange={(e) => setFormInstitution(e.target.value)}
                  required
                  placeholder="Contoh: Universitas Indonesia / Universiti Malaya / PT ..."
                  className="w-full px-3 py-2 rounded border text-sm outline-none"
                  style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                    Jurusan / Program Studi / Posisi *
                  </label>
                  <input
                    type="text"
                    value={formMajorOrRole}
                    onChange={(e) => setFormMajorOrRole(e.target.value)}
                    required
                    placeholder="Contoh: S1 Kedokteran / Software Engineer"
                    className="w-full px-3 py-2 rounded border text-sm outline-none"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                    Kota / Negara
                  </label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="Contoh: Depok, Jawa Barat"
                    className="w-full px-3 py-2 rounded border text-sm outline-none"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                  Email / No. HP Alumni
                </label>
                <input
                  type="text"
                  value={formContact}
                  onChange={(e) => setFormContact(e.target.value)}
                  placeholder="email@alumni.sch.id"
                  className="w-full px-3 py-2 rounded border text-sm outline-none"
                  style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                  Catatan Tambahan
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Jalur masuk (SNBP/SNBT/Beasiswa), prestasi, dll."
                  className="w-full px-3 py-2 rounded border text-sm outline-none"
                  style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t" style={{ borderColor: "var(--card-border)" }}>
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 rounded border text-xs font-semibold"
                  style={{ borderColor: "var(--card-border)", color: "var(--muted)" }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex items-center px-4 py-2 rounded text-xs font-semibold text-white"
                  style={{ background: "#1e3a5f" }}
                >
                  <Check className="w-3.5 h-3.5 mr-1" /> Simpan Data Alumni
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
