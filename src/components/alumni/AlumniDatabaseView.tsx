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

const pathwayBadgeClass: Record<AlumniPathway, string> = {
  PTN: "bg-label-primary",
  PTS: "bg-label-secondary",
  "Luar Negeri": "bg-label-success",
  Kedinasan: "bg-label-warning",
  "Bekerja / Wirausaha": "bg-label-info",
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: "#384551" }}>
            Database Alumni
          </h2>
          <p className="text-sm mt-0.5" style={{ color: "#697a8d" }}>
            Rekam jejak lulusan, sebaran perguruan tinggi (PTN/PTS/Luar Negeri), kedinasan, dan karir alumni sekolah.
          </p>
        </div>
        {userRole === "BK" && (
          <button
            type="button"
            onClick={openNewModal}
            className="sneat-btn-primary flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-md shrink-0"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Tambah Data Alumni
          </button>
        )}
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
            Study Abroad
          </p>
          <p className="text-2xl font-semibold mt-1" style={{ color: "#52a822" }}>
            {abroadCount}
          </p>
        </div>
        <div className="sneat-card p-5">
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
            PTS / Bekerja
          </p>
          <p className="text-2xl font-semibold mt-1" style={{ color: "#03a9d4" }}>
            {workPtsCount}
          </p>
        </div>
      </div>

      {/* DataTable Card */}
      <div className="sneat-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#eceef1] flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "#a1acb8" }}
            />
            <input
              type="text"
              placeholder="Cari nama alumni, kampus, jurusan, atau lokasi..."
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
              {uniqueYears.map((yr) => (
                <option key={yr} value={yr}>
                  Lulusan {yr}
                </option>
              ))}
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
          </div>
        </div>

        {/* MOBILE CARD VIEW (< md) */}
        <div className="md:hidden divide-y divide-[#eceef1]">
          {filteredAlumni.length > 0 ? (
            filteredAlumni.map((a) => {
              const isSelected = selectedId === a.id;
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
                      <p className="font-semibold text-sm truncate" style={{ color: "#384551" }}>
                        {a.fullName}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: "#a1acb8" }}>
                        Angkatan {a.graduationYear} &middot; Eks {a.lastClass}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                        pathwayBadgeClass[a.pathway] || "bg-label-primary"
                      }`}
                    >
                      {a.pathway}
                    </span>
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
                <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Angkatan
                </th>
                <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Nama Alumni
                </th>
                <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Jalur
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
              {filteredAlumni.length > 0 ? (
                filteredAlumni.map((a, i) => {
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
                              ? "1px solid #eceef1"
                              : "none",
                          background: isSelected ? "#e8fadf" : undefined,
                          boxShadow: isSelected ? "inset 3px 0 0 #71dd37" : "none",
                        }}
                      >
                        <td className="px-4 lg:px-5 py-3.5 whitespace-nowrap font-semibold text-xs" style={{ color: "#696cff" }}>
                          <span className="flex items-center">
                            <GraduationCap className="w-4 h-4 mr-1.5" />
                            {a.graduationYear}
                          </span>
                        </td>
                        <td className="px-4 lg:px-5 py-3.5">
                          <p className="font-semibold text-sm" style={{ color: "#384551" }}>
                            {a.fullName}
                          </p>
                          <p className="text-xs" style={{ color: "#a1acb8" }}>
                            Eks {a.lastClass}
                          </p>
                        </td>
                        <td className="px-4 lg:px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                              pathwayBadgeClass[a.pathway] || "bg-label-primary"
                            }`}
                          >
                            {a.pathway}
                          </span>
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
                            colSpan={5}
                            className="px-4 lg:px-5 py-2.5"
                            style={{
                              borderBottom:
                                i < filteredAlumni.length - 1 ? "1px solid #c3eeaa" : "none",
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
                  <td colSpan={5} className="px-5 py-10 text-center text-sm" style={{ color: "#a1acb8" }}>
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
          style={{ background: "rgba(67, 89, 113, 0.45)" }}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white overflow-hidden"
            style={{ boxShadow: "0 8px 32px rgba(67, 89, 113, 0.25)" }}
          >
            <div className="px-6 py-4 border-b border-[#eceef1] flex items-center justify-between">
              <div>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${pathwayBadgeClass[detailAlumni.pathway]}`}>
                  {detailAlumni.pathway} &middot; Angkatan {detailAlumni.graduationYear}
                </span>
                <h3 className="text-lg font-semibold mt-1" style={{ color: "#384551" }}>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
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
                <div>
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
                    Tahun Lulus *
                  </label>
                  <input
                    type="text"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    required
                    placeholder="2025"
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

              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Nama Universitas / Institusi / Perusahaan *
                </label>
                <input
                  type="text"
                  value={formInstitution}
                  onChange={(e) => setFormInstitution(e.target.value)}
                  required
                  placeholder="Contoh: Universitas Indonesia / Universiti Malaya / PT ..."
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

              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Catatan Tambahan
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Jalur masuk (SNBP/SNBT/Beasiswa), prestasi, dll."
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
    </div>
  );
}
