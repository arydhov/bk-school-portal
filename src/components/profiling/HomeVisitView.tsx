"use client";

import React, { useMemo, useRef, useState } from "react";
import { EvidencePhoto, HomeVisitReport, Student, UserRole } from "@/types";
import { compressImageFile, formatDate } from "@/lib/utils";
import {
  Calendar,
  Check,
  Clock,
  FileText,
  Home,
  Image as ImageIcon,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  User,
  Users,
  X,
  ZoomIn,
} from "lucide-react";

interface HomeVisitViewProps {
  reports: HomeVisitReport[];
  students: Student[];
  userRole: UserRole;
  onSaveReport: (
    payload: Omit<HomeVisitReport, "id" | "createdAt"> & { id?: string },
    isNew: boolean
  ) => Promise<boolean>;
  onDeleteReport: (id: string) => Promise<void>;
}

const MAX_PHOTOS = 5;

export function HomeVisitView({
  reports,
  students,
  userRole,
  onSaveReport,
  onDeleteReport,
}: HomeVisitViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedId, setSelectedId] = useState<string>(reports[0]?.id || "");
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [visitNumber, setVisitNumber] = useState("");
  const [studentName, setStudentName] = useState("");
  const [classSemester, setClassSemester] = useState("");
  const [nisNisn, setNisNisn] = useState("");
  const [gender, setGender] = useState("Laki-laki");
  const [homeAddress, setHomeAddress] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [serviceField, setServiceField] = useState("Pribadi / Sosial");
  const [serviceFunction, setServiceFunction] = useState(
    "Pengentasan / Pemahaman / Pencegahan / Perbaikan"
  );
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split("T")[0]);
  const [duration, setDuration] = useState("2 jam");
  const [participants, setParticipants] = useState("Wali Kelas, Guru BK");
  const [familyMet, setFamilyMet] = useState("Orang Tua / Wali");
  const [problemOverview, setProblemOverview] = useState("");
  const [studentCounselingNotes, setStudentCounselingNotes] = useState("");
  const [parentResponse, setParentResponse] = useState("");
  const [processEvaluation, setProcessEvaluation] = useState("");
  const [followUpPlan, setFollowUpPlan] = useState("");
  const [evidencePhotos, setEvidencePhotos] = useState<EvidencePhoto[]>([]);
  const [documentLocation, setDocumentLocation] = useState("Tangerang Selatan");
  const [principalName, setPrincipalName] = useState("Dwi Kurniawati, S.Pd., Gr.");
  const [counselorName, setCounselorName] = useState("Janice Omar Javier, S.Psi.");

  const filteredReports = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter(
      (r) =>
        r.visitNumber.toLowerCase().includes(q) ||
        r.studentName.toLowerCase().includes(q) ||
        r.classSemester.toLowerCase().includes(q) ||
        r.parentName.toLowerCase().includes(q) ||
        r.homeAddress.toLowerCase().includes(q)
    );
  }, [reports, searchTerm]);

  const activeReport =
    filteredReports.find((r) => r.id === selectedId) || filteredReports[0] || null;

  const handleSelectStudentQuick = (name: string) => {
    setStudentName(name);
    const match = students.find(
      (s) => s.fullName.toLowerCase() === name.trim().toLowerCase()
    );
    if (match) {
      if (!classSemester || classSemester === "-") setClassSemester(`${match.className} / 1`);
      if (!nisNisn) setNisNisn(match.nis);
      if (!parentPhone && match.parentPhone) setParentPhone(match.parentPhone);
    }
  };

  const openCreateModal = () => {
    const today = new Date().toISOString().split("T")[0];
    setEditingId(null);
    setVisitNumber("");
    setStudentName("");
    setClassSemester("");
    setNisNisn("");
    setGender("Laki-laki");
    setHomeAddress("");
    setParentName("");
    setParentPhone("");
    setServiceField("Pribadi / Sosial");
    setServiceFunction("Pengentasan / Pemahaman / Pencegahan / Perbaikan");
    setVisitDate(today);
    setDuration("2 jam");
    setParticipants("Wali Kelas, Guru BK");
    setFamilyMet("Orang Tua / Wali");
    setProblemOverview("");
    setStudentCounselingNotes("");
    setParentResponse("");
    setProcessEvaluation("");
    setFollowUpPlan("");
    setEvidencePhotos([]);
    setDocumentLocation("Tangerang Selatan");
    setPrincipalName("Dwi Kurniawati, S.Pd., Gr.");
    setCounselorName("Janice Omar Javier, S.Psi.");
    setShowModal(true);
  };

  const openEditModal = (rec: HomeVisitReport) => {
    setEditingId(rec.id);
    setVisitNumber(rec.visitNumber);
    setStudentName(rec.studentName);
    setClassSemester(rec.classSemester);
    setNisNisn(rec.nisNisn || "");
    setGender(rec.gender || "Laki-laki");
    setHomeAddress(rec.homeAddress);
    setParentName(rec.parentName);
    setParentPhone(rec.parentPhone || "");
    setServiceField(rec.serviceField);
    setServiceFunction(rec.serviceFunction);
    setVisitDate(rec.visitDate);
    setDuration(rec.duration);
    setParticipants(rec.participants);
    setFamilyMet(rec.familyMet);
    setProblemOverview(rec.problemOverview);
    setStudentCounselingNotes(rec.studentCounselingNotes);
    setParentResponse(rec.parentResponse);
    setProcessEvaluation(rec.processEvaluation);
    setFollowUpPlan(rec.followUpPlan);
    setEvidencePhotos(rec.evidencePhotos || []);
    setDocumentLocation(rec.documentLocation || "Tangerang Selatan");
    setPrincipalName(rec.principalName || "Dwi Kurniawati, S.Pd., Gr.");
    setCounselorName(rec.counselorName || "Janice Omar Javier, S.Psi.");
    setShowModal(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const remaining = MAX_PHOTOS - evidencePhotos.length;
    const selected = files.slice(0, Math.max(0, remaining));
    const compressed = await Promise.all(
      selected.map(async (f, idx) => ({
        id: `hv-photo-${Date.now()}-${idx}`,
        name: f.name,
        dataUrl: await compressImageFile(f),
      }))
    );
    setEvidencePhotos((prev) => [...prev, ...compressed]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !problemOverview.trim()) return;
    setSaving(true);
    try {
      const matched = students.find(
        (s) => s.fullName.toLowerCase() === studentName.trim().toLowerCase()
      );
      const ok = await onSaveReport(
        {
          id: editingId || undefined,
          visitNumber: visitNumber.trim(),
          studentId: matched?.id,
          studentName: studentName.trim(),
          classSemester: classSemester.trim() || "-",
          nisNisn: nisNisn.trim() || undefined,
          gender,
          homeAddress: homeAddress.trim() || "-",
          parentName: parentName.trim() || "-",
          parentPhone: parentPhone.trim() || undefined,
          serviceField: serviceField.trim() || "Pribadi / Sosial",
          serviceFunction:
            serviceFunction.trim() ||
            "Pengentasan / Pemahaman / Pencegahan / Perbaikan",
          visitDate,
          duration: duration.trim() || "2 jam",
          participants: participants.trim() || "Wali Kelas, Guru BK",
          familyMet: familyMet.trim() || "Orang Tua / Wali",
          problemOverview: problemOverview.trim(),
          studentCounselingNotes: studentCounselingNotes.trim() || "-",
          parentResponse: parentResponse.trim() || "-",
          processEvaluation: processEvaluation.trim() || "-",
          followUpPlan: followUpPlan.trim() || "-",
          evidencePhotos,
          documentLocation: documentLocation.trim() || "Tangerang Selatan",
          principalName: principalName.trim() || "Dwi Kurniawati, S.Pd., Gr.",
          counselorName: counselorName.trim() || "Janice Omar Javier, S.Psi.",
        },
        !editingId
      );
      if (ok) {
        if (!editingId) setSelectedId("");
        setShowModal(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Control Toolbar */}
      <div className="sneat-card p-4 space-y-3 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="relative flex-1 lg:max-w-sm">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "#a1acb8" }}
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari siswa, orang tua, alamat, atau nomor visit..."
              className="sneat-input pl-10 pr-3 py-2 text-xs sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeReport && (
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold text-[#566a7f]"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Laporan Home Visit</span>
              </button>
            )}

            {userRole === "BK" && activeReport && (
              <>
                <button
                  type="button"
                  onClick={() => openEditModal(activeReport)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold text-[#384551]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {confirmDeleteId !== activeReport.id ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeReport.id)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#ff3e1d]/30 bg-white hover:bg-[#ffe0db]/50 text-xs font-semibold text-[#ff3e1d]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#ffe0db] border border-[#ff3e1d]/40">
                    <span className="text-xs font-semibold text-[#d9381e]">Yakin?</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteReport(activeReport.id);
                        setConfirmDeleteId(null);
                      }}
                      className="px-2 py-1 rounded text-[11px] font-semibold bg-[#ff3e1d] text-white"
                    >
                      Ya, Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1 rounded text-[11px] font-medium text-[#566a7f]"
                    >
                      Batal
                    </button>
                  </div>
                )}
              </>
            )}

            {userRole === "BK" && (
              <button
                type="button"
                onClick={openCreateModal}
                className="sneat-btn-primary flex items-center gap-1.5 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Laporan Home Visit</span>
              </button>
            )}
          </div>
        </div>

        {/* Saved visits selector */}
        {filteredReports.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#eceef1]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#a1acb8]">
              Laporan Home Visit ({filteredReports.length}):
            </span>
            {filteredReports.map((rec) => {
              const isSelected = activeReport?.id === rec.id;
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(rec.id);
                    setConfirmDeleteId(null);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all border ${
                    isSelected
                      ? "bg-[#e7e7ff] text-[#696cff] border-[#696cff]/40"
                      : "bg-[#f9fafb] text-[#566a7f] border-[#eceef1] hover:bg-[#f5f5f9]"
                  }`}
                >
                  {rec.visitNumber} &middot; {rec.studentName} ({rec.visitDate})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Formal Document View */}
      {activeReport ? (
        <div className="sneat-card overflow-hidden print:shadow-none print:border print:border-gray-300">
          {/* Header */}
          <div className="p-6 border-b border-[#eceef1] bg-[#fafbfc] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#e7e7ff] text-[#696cff]">
                {activeReport.visitNumber}
              </span>
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#384551] uppercase mt-2 flex items-center gap-2">
                <Home className="w-5 h-5 text-[#696cff]" />
                <span>Laporan Pelaksanaan Kunjungan Rumah (Home Visit)</span>
              </h3>
            </div>
            <div className="text-left sm:text-right text-xs text-[#697a8d]">
              <p className="font-semibold text-[#384551]">{formatDate(activeReport.visitDate)}</p>
              <p>Durasi: {activeReport.duration}</p>
            </div>
          </div>

          <div className="p-6 space-y-6 text-sm">
            {/* Section 1 & 2: Identitas & Deskripsi Layanan */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="p-4 rounded-lg border border-[#eceef1] bg-white space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#696cff] flex items-center gap-1.5 pb-1.5 border-b border-[#eceef1]">
                  <User className="w-3.5 h-3.5" /> A. Identitas Konseli / Peserta Didik
                </h4>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <span className="text-[#697a8d]">Nama Siswa</span>
                  <span className="col-span-2 font-bold text-[#384551]">{activeReport.studentName}</span>

                  <span className="text-[#697a8d]">Kelas / Semester</span>
                  <span className="col-span-2 font-semibold text-[#384551]">{activeReport.classSemester}</span>

                  <span className="text-[#697a8d]">NIS / NISN</span>
                  <span className="col-span-2 font-mono text-[#384551]">{activeReport.nisNisn || "—"}</span>

                  <span className="text-[#697a8d]">Jenis Kelamin</span>
                  <span className="col-span-2 text-[#384551]">{activeReport.gender}</span>

                  <span className="text-[#697a8d]">Alamat Rumah</span>
                  <span className="col-span-2 text-[#384551] flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#a1acb8] shrink-0 mt-0.5" />
                    <span>{activeReport.homeAddress}</span>
                  </span>

                  <span className="text-[#697a8d]">Nama Orang Tua</span>
                  <span className="col-span-2 font-semibold text-[#384551]">{activeReport.parentName}</span>

                  <span className="text-[#697a8d]">No. HP Orang Tua</span>
                  <span className="col-span-2 text-[#384551] flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#a1acb8]" />
                    <span>{activeReport.parentPhone || "—"}</span>
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-lg border border-[#eceef1] bg-white space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#03a9d4] flex items-center gap-1.5 pb-1.5 border-b border-[#eceef1]">
                  <Calendar className="w-3.5 h-3.5" /> B. Deskripsi Layanan
                </h4>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <span className="text-[#697a8d]">Bidang Layanan</span>
                  <span className="col-span-2 font-semibold text-[#384551]">{activeReport.serviceField}</span>

                  <span className="text-[#697a8d]">Fungsi Layanan</span>
                  <span className="col-span-2 text-[#384551]">{activeReport.serviceFunction}</span>

                  <span className="text-[#697a8d]">Hari / Tanggal</span>
                  <span className="col-span-2 font-semibold text-[#384551]">{formatDate(activeReport.visitDate)}</span>

                  <span className="text-[#697a8d]">Waktu / Durasi</span>
                  <span className="col-span-2 font-semibold text-[#384551] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#696cff]" />
                    <span>{activeReport.duration}</span>
                  </span>

                  <span className="text-[#697a8d]">Pihak Turut Serta</span>
                  <span className="col-span-2 text-[#384551] flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#a1acb8]" />
                    <span>{activeReport.participants}</span>
                  </span>

                  <span className="text-[#697a8d]">Keluarga Ditemui</span>
                  <span className="col-span-2 font-semibold text-[#384551]">{activeReport.familyMet}</span>
                </div>
              </div>
            </div>

            {/* Gambaran Umum Permasalahan */}
            <div className="p-4 rounded-lg bg-[#fff2d6]/55 border border-[#ffe3b3]">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#b45309] mb-2">
                C. Gambaran Umum Permasalahan
              </h4>
              <p className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                {activeReport.problemOverview}
              </p>
            </div>

            {/* Hasil Kunjungan Rumah */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#566a7f] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#696cff]" /> D. Hasil Kunjungan Rumah (Home Visit)
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border border-[#eceef1] bg-[#f9fafb]">
                  <p className="text-xs font-bold text-[#384551] mb-2">Konseling Siswa</p>
                  <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                    {activeReport.studentCounselingNotes}
                  </div>
                </div>
                <div className="p-4 rounded-lg border border-[#c3eeaa] bg-[#f4fdf0]">
                  <p className="text-xs font-bold text-[#52a822] mb-2">Keterangan / Tanggapan Orang Tua</p>
                  <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                    {activeReport.parentResponse}
                  </div>
                </div>
              </div>
            </div>

            {/* Evaluasi & Rencana Tindak Lanjut */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#566a7f]">
                E. Evaluasi dan Rencana Tindak Lanjut (RTL)
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border border-[#eceef1] bg-white">
                  <p className="text-xs font-bold text-[#696cff] mb-2">Evaluasi Proses &amp; Hasil</p>
                  <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                    {activeReport.processEvaluation}
                  </div>
                </div>
                <div className="p-4 rounded-lg border border-[#dcdfff] bg-[#f4f5ff]">
                  <p className="text-xs font-bold text-[#696cff] mb-2">Rencana Tindak Lanjut (RTL)</p>
                  <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                    {activeReport.followUpPlan}
                  </div>
                </div>
              </div>
            </div>

            {/* Lampiran Foto Home Visit */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#566a7f] mb-2.5 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#696cff]" /> F. Lampiran Foto Home Visit (
                {activeReport.evidencePhotos?.length || 0})
              </h4>
              {activeReport.evidencePhotos && activeReport.evidencePhotos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {activeReport.evidencePhotos.map((photo) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setPreviewPhotoUrl(photo.dataUrl)}
                      className="group relative rounded-lg border border-[#eceef1] overflow-hidden text-left bg-white"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#f5f5f9]">
                        <img
                          src={photo.dataUrl}
                          alt={photo.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center print:hidden">
                        <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="px-2.5 py-1.5 text-[11px] truncate bg-white border-t border-[#eceef1] text-[#697a8d]">
                        {photo.name}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-[#f9fafb] border border-dashed border-[#d9dee3] text-xs text-[#a1acb8]">
                  Belum ada foto dokumentasi home visit yang dilampirkan.
                </div>
              )}
            </div>

            {/* Official Signature Block */}
            <div className="pt-6 mt-4 border-t border-[#eceef1] grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs text-[#384551]">
              <div>
                <p className="text-[#697a8d]">Mengetahui,</p>
                <p className="font-semibold mt-0.5">Kepala Sekolah</p>
                <div className="h-14" />
                <p className="font-bold">( {activeReport.principalName} )</p>
              </div>
              <div className="sm:text-right">
                <p className="text-[#697a8d]">
                  {activeReport.documentLocation}, {formatDate(activeReport.visitDate)}
                </p>
                <p className="font-semibold mt-0.5">Guru Bimbingan dan Konseling</p>
                <div className="h-14" />
                <p className="font-bold">( {activeReport.counselorName} )</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="sneat-card p-10 text-center text-sm text-[#a1acb8]">
          Belum ada laporan kunjungan rumah (Home Visit) yang tercatat.
        </div>
      )}

      {/* Lightbox Photo Preview */}
      {previewPhotoUrl && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4"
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
            alt="Lampiran Home Visit"
            className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(67, 89, 113, 0.45)" }}
        >
          <div
            className="w-full max-w-4xl rounded-xl bg-white overflow-hidden flex flex-col max-h-[92vh]"
            style={{ boxShadow: "0 8px 32px rgba(67, 89, 113, 0.25)" }}
          >
            <div className="px-6 py-4 border-b border-[#eceef1] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#384551]">
                {editingId ? "Edit Laporan Home Visit" : "Buat Laporan Home Visit Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-md text-[#697a8d] hover:bg-[#f5f5f9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Nomor Home Visit
                  </label>
                  <input
                    type="text"
                    value={visitNumber}
                    onChange={(e) => setVisitNumber(e.target.value)}
                    disabled={Boolean(editingId)}
                    placeholder="Otomatis jika dikosongkan"
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Nama Peserta Didik *
                  </label>
                  <input
                    type="text"
                    list="hv-student-list"
                    value={studentName}
                    onChange={(e) => handleSelectStudentQuick(e.target.value)}
                    required
                    placeholder="Pilih atau ketik nama siswa"
                    className="sneat-input px-3 py-2 text-xs"
                  />
                  <datalist id="hv-student-list">
                    {students.map((s) => (
                      <option key={s.id} value={s.fullName} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Kelas / Semester
                  </label>
                  <input
                    type="text"
                    value={classSemester}
                    onChange={(e) => setClassSemester(e.target.value)}
                    placeholder="Contoh: XI F4 / 1"
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    NIS / NISN
                  </label>
                  <input
                    type="text"
                    value={nisNisn}
                    onChange={(e) => setNisNisn(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Nama Orang Tua / Wali
                  </label>
                  <input
                    type="text"
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    No. HP Orang Tua
                  </label>
                  <input
                    type="text"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                  Alamat Rumah
                </label>
                <input
                  type="text"
                  value={homeAddress}
                  onChange={(e) => setHomeAddress(e.target.value)}
                  className="sneat-input px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Tanggal Kunjungan *
                  </label>
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    required
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Waktu / Durasi
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="Contoh: 4 jam"
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Pihak yang Turut Serta
                  </label>
                  <input
                    type="text"
                    value={participants}
                    onChange={(e) => setParticipants(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Keluarga Ditemui
                  </label>
                  <input
                    type="text"
                    value={familyMet}
                    onChange={(e) => setFamilyMet(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Bidang Layanan
                  </label>
                  <input
                    type="text"
                    value={serviceField}
                    onChange={(e) => setServiceField(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Fungsi Layanan
                  </label>
                  <input
                    type="text"
                    value={serviceFunction}
                    onChange={(e) => setServiceFunction(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                  Gambaran Umum Permasalahan *
                </label>
                <textarea
                  rows={3}
                  value={problemOverview}
                  onChange={(e) => setProblemOverview(e.target.value)}
                  required
                  className="sneat-input px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Hasil Konseling Siswa
                  </label>
                  <textarea
                    rows={4}
                    value={studentCounselingNotes}
                    onChange={(e) => setStudentCounselingNotes(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Keterangan / Tanggapan Orang Tua
                  </label>
                  <textarea
                    rows={4}
                    value={parentResponse}
                    onChange={(e) => setParentResponse(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Evaluasi Proses &amp; Hasil
                  </label>
                  <textarea
                    rows={3}
                    value={processEvaluation}
                    onChange={(e) => setProcessEvaluation(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Rencana Tindak Lanjut (RTL)
                  </label>
                  <textarea
                    rows={3}
                    value={followUpPlan}
                    onChange={(e) => setFollowUpPlan(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Photo Attachment Section */}
              <div className="p-3.5 rounded-lg border border-[#eceef1] bg-[#f9fafb] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#384551]">
                    Lampiran Foto Dokumentasi Home Visit (Maks. {MAX_PHOTOS} Foto — R2 Storage)
                  </span>
                  {evidencePhotos.length < MAX_PHOTOS && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#e7e7ff] text-[#696cff] text-xs font-semibold hover:bg-[#d8d9ff]"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Foto</span>
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>
                {evidencePhotos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {evidencePhotos.map((p, idx) => (
                      <div
                        key={p.id || idx}
                        className="relative rounded border border-[#eceef1] bg-white overflow-hidden"
                      >
                        <img
                          src={p.dataUrl}
                          alt={p.name}
                          className="w-full h-24 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEvidencePhotos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1 right-1 p-1 rounded-full bg-white/90 text-[#ff3e1d] shadow"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <p className="px-2 py-1 text-[10px] truncate text-[#697a8d]">
                          {p.name}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Lokasi Dokumen
                  </label>
                  <input
                    type="text"
                    value={documentLocation}
                    onChange={(e) => setDocumentLocation(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Kepala Sekolah
                  </label>
                  <input
                    type="text"
                    value={principalName}
                    onChange={(e) => setPrincipalName(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Guru BK
                  </label>
                  <input
                    type="text"
                    value={counselorName}
                    onChange={(e) => setCounselorName(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#eceef1]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-md border border-[#d9dee3] text-xs font-medium text-[#566a7f] hover:bg-[#f5f5f9]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="sneat-btn-primary flex items-center px-4 py-2 rounded-md text-xs font-medium disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5 mr-1" />
                  {saving ? "Menyimpan..." : "Simpan Home Visit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
