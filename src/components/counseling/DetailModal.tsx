"use client";

import React, { useState } from "react";
import { CounselingReport } from "@/types";
import { X, Calendar, User, BookOpen, FileText, AlertTriangle, CheckCircle2, Image as ImageIcon, ZoomIn } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface DetailModalProps {
  report: CounselingReport | null;
  onClose: () => void;
}

export function DetailModal({ report, onClose }: DetailModalProps) {
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);

  if (!report) return null;

  const levelBadgeClass: Record<string, string> = {
    RINGAN: "bg-label-success",
    SEDANG: "bg-label-warning",
    BERAT: "bg-label-danger",
    KHUSUS: "bg-label-primary",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{ background: "rgba(67, 89, 113, 0.45)" }}
    >
      <div
        className="relative w-full max-w-2xl rounded-xl bg-white overflow-hidden flex flex-col max-h-[90vh]"
        style={{ boxShadow: "0 8px 32px rgba(67, 89, 113, 0.25)" }}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#eceef1] flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-xs font-mono px-2 py-0.5 rounded font-semibold bg-label-primary">
                {report.reportNumber}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded font-semibold ${
                  levelBadgeClass[report.problemLevel] || "bg-label-success"
                }`}
              >
                {report.problemLevel}
              </span>
              {report.programType && (
                <span className="text-[11px] px-2 py-0.5 rounded font-semibold bg-label-info">
                  {report.programType}
                </span>
              )}
            </div>
            <h2 className="text-lg font-semibold" style={{ color: "#384551" }}>
              {report.studentName}
              <span className="font-normal text-sm ml-2" style={{ color: "#a1acb8" }}>
                {report.className}
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#697a8d] hover:bg-[#f5f5f9] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {/* Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-[#f5f5f9]">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold mb-0.5 flex items-center" style={{ color: "#a1acb8" }}>
                <Calendar className="w-3.5 h-3.5 mr-1" /> Tanggal
              </p>
              <p className="text-xs font-semibold" style={{ color: "#384551" }}>
                {formatDate(report.counselingDate)}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold mb-0.5 flex items-center" style={{ color: "#a1acb8" }}>
                <User className="w-3.5 h-3.5 mr-1" /> Wali Kelas
              </p>
              <p className="text-xs font-semibold truncate" style={{ color: "#384551" }}>
                {report.homeroomTeacher}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold mb-0.5 flex items-center" style={{ color: "#a1acb8" }}>
                <BookOpen className="w-3.5 h-3.5 mr-1" /> Konselor
              </p>
              <p className="text-xs font-semibold truncate" style={{ color: "#384551" }}>
                {report.counselorName}
              </p>
            </div>
          </div>

          {/* Klasifikasi */}
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: "#a1acb8" }}>
              Klasifikasi Masalah
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-md border border-[#eceef1]">
                <span style={{ color: "#697a8d" }}>Aspek: </span>
                <span className="font-semibold" style={{ color: "#384551" }}>
                  {report.aspect}
                </span>
              </div>
              <div className="p-3 rounded-md border border-[#eceef1]">
                <span style={{ color: "#697a8d" }}>Indikator: </span>
                <span className="font-semibold" style={{ color: "#384551" }}>
                  {report.indicator}
                </span>
              </div>
              <div className="p-3 rounded-md border border-[#eceef1] sm:col-span-2">
                <span style={{ color: "#697a8d" }}>Item Perilaku: </span>
                <span className="font-semibold" style={{ color: "#384551" }}>
                  {report.behaviorItem}
                </span>
              </div>
            </div>
          </div>

          {/* BAP */}
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-2 flex items-center" style={{ color: "#a1acb8" }}>
              <FileText className="w-3.5 h-3.5 mr-1" style={{ color: "#696cff" }} /> BAP / Kronologi Pemeriksaan
            </h4>
            <div className="p-4 rounded-lg bg-[#f5f5f9] text-xs leading-relaxed whitespace-pre-line" style={{ color: "#384551" }}>
              {report.bapContent}
            </div>
          </div>

          {/* Advice */}
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-2 flex items-center" style={{ color: "#a1acb8" }}>
              <AlertTriangle className="w-3.5 h-3.5 mr-1" style={{ color: "#ffab00" }} /> Arahan Konselor
            </h4>
            <div className="p-4 rounded-lg bg-[#fff2d6]/60 text-xs leading-relaxed whitespace-pre-line mb-3" style={{ color: "#384551" }}>
              {report.counselorAdvice}
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex items-center px-3 py-1.5 rounded-md text-xs bg-label-primary font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                Status: {report.status}
              </div>
              <div className="flex items-center px-3 py-1.5 rounded-md text-xs bg-label-warning font-semibold">
                Tindakan: {report.action}
              </div>
            </div>
          </div>

          {/* Bukti Konseling (Foto) */}
          {report.evidencePhotos && report.evidencePhotos.length > 0 && (
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-2 flex items-center" style={{ color: "#a1acb8" }}>
                <ImageIcon className="w-3.5 h-3.5 mr-1" style={{ color: "#696cff" }} /> Bukti Konseling ({report.evidencePhotos.length} Foto)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {report.evidencePhotos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setPreviewPhotoUrl(photo.dataUrl)}
                    className="group relative rounded-lg border border-[#eceef1] overflow-hidden text-left"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#f5f5f9]">
                      <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                      <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="px-2.5 py-1.5 text-[11px] truncate bg-white border-t border-[#eceef1]" style={{ color: "#697a8d" }}>
                      {photo.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#eceef1] flex justify-end bg-[#f9fafb]">
          <button
            type="button"
            onClick={onClose}
            className="sneat-btn-primary px-5 py-2 text-xs font-medium rounded-md"
          >
            Tutup
          </button>
        </div>
      </div>

      {/* Lightbox Preview */}
      {previewPhotoUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.75)" }}
          onClick={() => setPreviewPhotoUrl(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewPhotoUrl(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white text-gray-800 shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewPhotoUrl}
            alt="Preview bukti konseling"
            className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
