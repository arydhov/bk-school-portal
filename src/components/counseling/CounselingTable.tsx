"use client";

import React, { useState } from "react";
import { CounselingReport, UserRole } from "@/types";
import { normalizeStatusLabel } from "@/lib/taxonomy";
import { Search, Plus, Eye, Calendar, Pencil, Trash2, Image as ImageIcon } from "lucide-react";

interface CounselingTableProps {
  reports: CounselingReport[];
  userRole: UserRole;
  onOpenNewForm?: () => void;
  onSelectReport: (report: CounselingReport) => void;
  onEditReport?: (report: CounselingReport) => void;
  onDeleteReport?: (reportId: string) => void;
}

export function CounselingTable({
  reports,
  userRole,
  onOpenNewForm,
  onSelectReport,
  onEditReport,
  onDeleteReport,
}: CounselingTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [classFilter, setClassFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const uniqueClasses = Array.from(new Set(reports.map((r) => r.className)));

  const filteredReports = reports.filter((r) => {
    const matchSearch =
      r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.indicator.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.bapContent.toLowerCase().includes(searchTerm.toLowerCase());
    const matchLevel = levelFilter === "ALL" || r.problemLevel === levelFilter;
    const normStatus = normalizeStatusLabel(r.status);
    const matchStatus =
      statusFilter === "ALL" ||
      r.status === statusFilter ||
      normStatus === statusFilter;
    const matchClass = classFilter === "ALL" || r.className === classFilter;
    return matchSearch && matchLevel && matchStatus && matchClass;
  });

  const totalCases = reports.length;
  const criticalCases = reports.filter(
    (r) => r.problemLevel === "BERAT" || r.problemLevel === "KHUSUS"
  ).length;
  const monitoringCases = reports.filter((r) => r.status === "MONITORING").length;

  const levelBadgeClass: Record<string, string> = {
    RINGAN: "bg-label-success",
    SEDANG: "bg-label-warning",
    BERAT: "bg-label-danger",
    KHUSUS: "bg-label-primary",
  };

  const handleRowClick = (reportId: string) => {
    setSelectedId((prev) => (prev === reportId ? null : reportId));
    setShowDeleteConfirm(false);
  };

  const handleDelete = (reportId: string) => {
    if (onDeleteReport) {
      onDeleteReport(reportId);
      setSelectedId(null);
      setShowDeleteConfirm(false);
    }
  };

  const renderActionButtons = (r: CounselingReport) => (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelectReport(r);
        }}
        className="sneat-btn-primary flex items-center px-3 py-1.5 rounded-md text-xs font-medium"
      >
        <Eye className="w-3.5 h-3.5 mr-1" /> Detail
      </button>
      {userRole === "BK" && onEditReport && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEditReport(r);
          }}
          className="flex items-center px-3 py-1.5 rounded-md bg-white text-xs font-medium border border-[#d9dee3] hover:bg-[#f5f5f9]"
          style={{ color: "#384551" }}
        >
          <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
        </button>
      )}
      {userRole === "BK" && onDeleteReport && (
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
                  handleDelete(r.id);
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
            {userRole === "WALI_MURID"
              ? "Riwayat Bimbingan Konseling Anak"
              : "Jurnal Kasus & Bimbingan Konseling"}
          </h2>
          <p className="text-sm mt-0.5" style={{ color: "#697a8d" }}>
            {userRole === "BK" && "Kelola seluruh pencatatan kasus bimbingan konseling siswa."}
            {userRole === "BOD" && "Rekapitulasi pemantauan eksekutif kedisiplinan siswa se-sekolah."}
            {userRole === "WALI_MURID" && "Detail riwayat bimbingan dan catatan konselor untuk anak Anda."}
          </p>
        </div>
        {userRole === "BK" && onOpenNewForm && (
          <button
            type="button"
            onClick={onOpenNewForm}
            className="sneat-btn-primary flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-md shrink-0"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Input Laporan Baru
          </button>
        )}
      </div>

      {/* BOD KPI Cards */}
      {userRole === "BOD" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="sneat-card p-5">
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
              Total Kasus
            </p>
            <p className="text-2xl font-semibold mt-1" style={{ color: "#384551" }}>
              {totalCases}
            </p>
          </div>
          <div className="sneat-card p-5">
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
              Level Berat
            </p>
            <p className="text-2xl font-semibold mt-1" style={{ color: "#ff3e1d" }}>
              {criticalCases}
            </p>
          </div>
          <div className="sneat-card p-5">
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
              Monitoring Aktif
            </p>
            <p className="text-2xl font-semibold mt-1" style={{ color: "#696cff" }}>
              {monitoringCases}
            </p>
          </div>
        </div>
      )}

      {/* Main DataTable Card */}
      <div className="sneat-card overflow-hidden">
        {/* Card Header: Search & Filters */}
        <div className="p-4 sm:p-5 border-b border-[#eceef1] flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "#a1acb8" }}
            />
            <input
              type="text"
              placeholder="Cari siswa, kelas, atau indikator..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="sneat-input pl-10 pr-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Level</option>
              <option value="RINGAN">Ringan</option>
              <option value="SEDANG">Sedang</option>
              <option value="BERAT">Berat</option>
              <option value="KHUSUS">Khusus</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Status</option>
              <option value="MONITORING">Monitoring</option>
              <option value="CASE CLOSED">Case Closed</option>
              <option value="REFERRAL">Referral</option>
            </select>
            {uniqueClasses.length > 0 && (
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
              >
                <option value="ALL">Semua Kelas</option>
                {uniqueClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* MOBILE CARD VIEW (< md): 0 horizontal scroll, full inline buttons */}
        <div className="md:hidden divide-y divide-[#eceef1]">
          {filteredReports.length > 0 ? (
            filteredReports.map((r) => {
              const isSelected = selectedId === r.id;
              return (
                <div
                  key={r.id}
                  onClick={() => handleRowClick(r.id)}
                  className="p-4 cursor-pointer transition-colors"
                  style={{
                    background: isSelected ? "#e8fadf" : undefined,
                    boxShadow: isSelected ? "inset 3px 0 0 #71dd37" : "none",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-label-primary flex items-center justify-center text-xs font-bold shrink-0">
                        {r.studentName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate" style={{ color: "#384551" }}>
                          {r.studentName}
                        </p>
                        <p className="text-xs" style={{ color: "#a1acb8" }}>
                          {r.className} &middot; {r.counselingDate}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                        levelBadgeClass[r.problemLevel] || "bg-label-success"
                      }`}
                    >
                      {r.problemLevel}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-xs">
                    <p style={{ color: "#696cff" }} className="font-semibold">
                      {r.aspect} &middot;{" "}
                      <span className="font-normal" style={{ color: "#697a8d" }}>
                        {r.indicator}
                      </span>
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-medium truncate" style={{ color: "#384551" }}>
                        {r.action} ({r.status})
                      </span>
                      {r.evidencePhotos && r.evidencePhotos.length > 0 && (
                        <span className="inline-flex items-center text-[10px] font-semibold px-1.5 py-0.5 rounded bg-label-info shrink-0">
                          <ImageIcon className="w-2.5 h-2.5 mr-0.5" /> {r.evidencePhotos.length}
                        </span>
                      )}
                    </div>
                  </div>

                  {isSelected && (
                    <div className="mt-3 pt-3 border-t border-[#c3eeaa] space-y-2">
                      <span className="block text-[11px] font-semibold" style={{ color: "#52a822" }}>
                        ✓ Terpilih
                      </span>
                      {renderActionButtons(r)}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs" style={{ color: "#a1acb8" }}>
              Tidak ada data yang sesuai filter.
            </div>
          )}
        </div>

        {/* DESKTOP & TABLET TABLE VIEW (md+): fits cleanly inside 768px tablet */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#eceef1] bg-[#f9fafb]">
                <th className="hidden xl:table-cell px-4 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Tanggal
                </th>
                <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Siswa / Kelas
                </th>
                <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Aspek &amp; Indikator
                </th>
                <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Level
                </th>
                <th className="hidden lg:table-cell px-4 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Konselor
                </th>
                <th className="px-4 lg:px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Tindakan
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.length > 0 ? (
                filteredReports.map((r, i) => {
                  const isSelected = selectedId === r.id;
                  return (
                    <React.Fragment key={r.id}>
                      <tr
                        onClick={() => handleRowClick(r.id)}
                        className="transition-colors cursor-pointer"
                        style={{
                          borderBottom: isSelected
                            ? "none"
                            : i < filteredReports.length - 1
                              ? "1px solid #eceef1"
                              : "none",
                          background: isSelected ? "#e8fadf" : undefined,
                          boxShadow: isSelected ? "inset 3px 0 0 #71dd37" : "none",
                        }}
                      >
                        <td className="hidden xl:table-cell px-4 py-3.5 whitespace-nowrap text-xs" style={{ color: "#697a8d" }}>
                          <span className="flex items-center">
                            <Calendar className="w-3.5 h-3.5 mr-1.5" style={{ color: "#a1acb8" }} />
                            {r.counselingDate}
                          </span>
                        </td>
                        <td className="px-4 lg:px-5 py-3.5">
                          <div className="flex items-center space-x-2.5">
                            <div className="w-8 h-8 rounded-md bg-label-primary flex items-center justify-center text-xs font-bold shrink-0">
                              {r.studentName.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-sm leading-snug" style={{ color: "#384551" }}>
                                {r.studentName}
                              </p>
                              <p className="text-xs" style={{ color: "#a1acb8" }}>
                                {r.className}
                                <span className="xl:hidden"> &middot; {r.counselingDate}</span>
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 lg:px-5 py-3.5 max-w-[190px]">
                          <p className="text-xs font-semibold" style={{ color: "#696cff" }}>
                            {r.aspect}
                          </p>
                          <p className="text-xs truncate" style={{ color: "#697a8d" }}>
                            {r.indicator}
                          </p>
                        </td>
                        <td className="px-4 lg:px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                              levelBadgeClass[r.problemLevel] || "bg-label-success"
                            }`}
                          >
                            {r.problemLevel}
                          </span>
                        </td>
                        <td className="hidden lg:table-cell px-4 py-3.5 whitespace-nowrap text-xs" style={{ color: "#697a8d" }}>
                          {r.counselorName}
                        </td>
                        <td className="px-4 lg:px-5 py-3.5">
                          <p className="text-xs font-semibold" style={{ color: "#384551" }}>
                            {r.action}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px]" style={{ color: "#a1acb8" }}>
                              {r.status}
                            </span>
                            {r.evidencePhotos && r.evidencePhotos.length > 0 && (
                              <span className="inline-flex items-center text-[10px] font-semibold px-1.5 py-0.5 rounded bg-label-info">
                                <ImageIcon className="w-2.5 h-2.5 mr-0.5" /> {r.evidencePhotos.length}
                              </span>
                            )}
                          </div>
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
                                i < filteredReports.length - 1 ? "1px solid #c3eeaa" : "none",
                            }}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold" style={{ color: "#52a822" }}>
                                ✓ Terpilih — {r.studentName}
                              </span>
                              {renderActionButtons(r)}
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
                    Tidak ada data yang sesuai filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-[#eceef1] flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: "#a1acb8" }}>
          <span>
            Menampilkan {filteredReports.length} dari {reports.length} laporan
          </span>
          <span>Tap / klik item untuk melihat Detail / Edit / Hapus</span>
        </div>
      </div>
    </div>
  );
}
