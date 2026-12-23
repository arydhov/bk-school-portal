"use client";

import React, { useMemo, useState } from "react";
import { BapSessionItem, CaseConferenceRecord, UserRole } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  FileCheck2,
  FileText,
  Gavel,
  Pencil,
  Plus,
  Printer,
  Scale,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from "lucide-react";

interface CaseConferenceViewProps {
  records: CaseConferenceRecord[];
  userRole: UserRole;
  defaultCounselorName: string;
  onSaveRecord: (
    payload: Omit<CaseConferenceRecord, "id" | "createdAt"> & { id?: string },
    isNew: boolean
  ) => Promise<boolean>;
  onDeleteRecord: (id: string) => Promise<void>;
}

const STATUS_BADGE: Record<string, { bg: string; text: string }> = {
  "ESKALASI HUKUM": { bg: "#ffe0db", text: "#d9381e" },
  "DIKEMBALIKAN KE ORANG TUA": { bg: "#fff2d6", text: "#b45309" },
  MONITORING: { bg: "#e7e7ff", text: "#696cff" },
  "CASE CLOSED": { bg: "#e8fadf", text: "#52a822" },
};

export function CaseConferenceView({
  records,
  userRole,
  defaultCounselorName,
  onSaveRecord,
  onDeleteRecord,
}: CaseConferenceViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedId, setSelectedId] = useState<string>(records[0]?.id || "");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form states
  const [recordNumber, setRecordNumber] = useState("");
  const [title, setTitle] = useState("Follow Up dan Pengembangan Tindakan Pelanggaran Siswa");
  const [meetingDates, setMeetingDates] = useState("");
  const [primaryDate, setPrimaryDate] = useState(new Date().toISOString().split("T")[0]);
  const [studentNames, setStudentNames] = useState("");
  const [classesInvolved, setClassesInvolved] = useState("");
  const [involvedParties, setInvolvedParties] = useState("");
  const [caseArticles, setCaseArticles] = useState("");
  const [examiner, setExaminer] = useState(defaultCounselorName);
  const [chronology, setChronology] = useState("");
  const [bapSessions, setBapSessions] = useState<BapSessionItem[]>([]);
  const [caseTimeline, setCaseTimeline] = useState("");
  const [psychologicalImpact, setPsychologicalImpact] = useState("");
  const [supportingEvidence, setSupportingEvidence] = useState("");
  const [preventiveActions, setPreventiveActions] = useState("");
  const [verdictAnalysis, setVerdictAnalysis] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [status, setStatus] = useState("MONITORING");
  const [documentLocation, setDocumentLocation] = useState("Tangerang Selatan");
  const [documentDate, setDocumentDate] = useState(new Date().toISOString().split("T")[0]);
  const [principalName, setPrincipalName] = useState("Dwi Kurniawati, S.Pd., Gr.");
  const [counselorName, setCounselorName] = useState("Janice Omar Javier, S.Psi.");

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.recordNumber.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.studentNames.toLowerCase().includes(q) ||
        r.classesInvolved.toLowerCase().includes(q) ||
        r.chronology.toLowerCase().includes(q)
    );
  }, [records, searchTerm]);

  const activeRecord =
    filteredRecords.find((r) => r.id === selectedId) || filteredRecords[0] || null;

  const openCreateModal = () => {
    const today = new Date().toISOString().split("T")[0];
    setEditingId(null);
    setRecordNumber("");
    setTitle("Follow Up dan Pengembangan Tindakan Pelanggaran Siswa");
    setMeetingDates("");
    setPrimaryDate(today);
    setStudentNames("");
    setClassesInvolved("");
    setInvolvedParties("");
    setCaseArticles("");
    setExaminer(defaultCounselorName || "Mr. Vier (Guru BK)");
    setChronology("");
    setBapSessions([
      {
        id: `bap-${Date.now()}`,
        title: "BAP Konseli Tahap I",
        date: today,
        studentsList: "",
        notes: "",
      },
    ]);
    setCaseTimeline("");
    setPsychologicalImpact("");
    setSupportingEvidence("");
    setPreventiveActions("");
    setVerdictAnalysis("");
    setConclusion("");
    setRecommendations("");
    setStatus("MONITORING");
    setDocumentLocation("Tangerang Selatan");
    setDocumentDate(today);
    setPrincipalName("Dwi Kurniawati, S.Pd., Gr.");
    setCounselorName("Janice Omar Javier, S.Psi.");
    setShowModal(true);
  };

  const openEditModal = (rec: CaseConferenceRecord) => {
    setEditingId(rec.id);
    setRecordNumber(rec.recordNumber);
    setTitle(rec.title);
    setMeetingDates(rec.meetingDates);
    setPrimaryDate(rec.primaryDate);
    setStudentNames(rec.studentNames);
    setClassesInvolved(rec.classesInvolved);
    setInvolvedParties(rec.involvedParties);
    setCaseArticles(rec.caseArticles);
    setExaminer(rec.examiner);
    setChronology(rec.chronology);
    setBapSessions(rec.bapSessions.length > 0 ? rec.bapSessions : []);
    setCaseTimeline(rec.caseTimeline);
    setPsychologicalImpact(rec.psychologicalImpact || "");
    setSupportingEvidence(rec.supportingEvidence || "");
    setPreventiveActions(rec.preventiveActions || "");
    setVerdictAnalysis(rec.verdictAnalysis);
    setConclusion(rec.conclusion);
    setRecommendations(rec.recommendations);
    setStatus(rec.status);
    setDocumentLocation(rec.documentLocation || "Tangerang Selatan");
    setDocumentDate(rec.documentDate || rec.primaryDate);
    setPrincipalName(rec.principalName || "Dwi Kurniawati, S.Pd., Gr.");
    setCounselorName(rec.counselorName || "Janice Omar Javier, S.Psi.");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingDates.trim() || !studentNames.trim() || !chronology.trim()) return;
    setSaving(true);
    try {
      const ok = await onSaveRecord(
        {
          id: editingId || undefined,
          recordNumber: recordNumber.trim(),
          title: title.trim() || "Follow Up dan Pengembangan Tindakan Pelanggaran Siswa",
          meetingDates: meetingDates.trim(),
          primaryDate,
          studentNames: studentNames.trim(),
          classesInvolved: classesInvolved.trim() || "-",
          involvedParties: involvedParties.trim() || "-",
          caseArticles: caseArticles.trim() || "-",
          examiner: examiner.trim() || defaultCounselorName,
          chronology: chronology.trim(),
          bapSessions: bapSessions.filter((s) => s.notes.trim() || s.title.trim()),
          caseTimeline: caseTimeline.trim() || "-",
          psychologicalImpact: psychologicalImpact.trim() || undefined,
          supportingEvidence: supportingEvidence.trim() || undefined,
          preventiveActions: preventiveActions.trim() || undefined,
          verdictAnalysis: verdictAnalysis.trim() || "-",
          conclusion: conclusion.trim() || "-",
          recommendations: recommendations.trim() || "-",
          status,
          documentLocation: documentLocation.trim() || "Tangerang Selatan",
          documentDate: documentDate || primaryDate,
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

  const addBapSession = () => {
    setBapSessions((prev) => [
      ...prev,
      {
        id: `bap-${Date.now()}`,
        title: `BAP Konseli Tahap ${prev.length + 1}`,
        date: primaryDate,
        studentsList: "",
        notes: "",
      },
    ]);
  };

  const updateBapSession = (idx: number, field: keyof BapSessionItem, val: string) => {
    setBapSessions((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const badgeStyle = activeRecord
    ? STATUS_BADGE[activeRecord.status] || STATUS_BADGE.MONITORING
    : STATUS_BADGE.MONITORING;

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
              placeholder="Cari nomor berita acara, siswa, atau kronologi..."
              className="sneat-input pl-10 pr-3 py-2 text-xs sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeRecord && (
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold text-[#566a7f]"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Berita Acara</span>
              </button>
            )}

            {userRole === "BK" && activeRecord && (
              <>
                <button
                  type="button"
                  onClick={() => openEditModal(activeRecord)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold text-[#384551]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {confirmDeleteId !== activeRecord.id ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeRecord.id)}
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
                        await onDeleteRecord(activeRecord.id);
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
                <span>Buat Berita Acara Rapat</span>
              </button>
            )}
          </div>
        </div>

        {/* Selector pills when multiple case conferences exist */}
        {filteredRecords.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#eceef1]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#a1acb8] w-full sm:w-auto">
              Dokumen Tersimpan ({filteredRecords.length}):
            </span>
            {filteredRecords.map((rec) => {
              const isSelected = activeRecord?.id === rec.id;
              const shortStudent = rec.studentNames
                .split("\n")[0]
                .replace(/^\d+\.\s*/, "")
                .replace(/\s*\([^)]*\)\s*/g, "")
                .trim();
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(rec.id);
                    setConfirmDeleteId(null);
                  }}
                  title={`${rec.recordNumber} · ${shortStudent} · ${rec.classesInvolved}`}
                  className={`max-w-full truncate px-3 py-1.5 rounded-md text-xs font-semibold transition-all border ${
                    isSelected
                      ? "bg-[#e7e7ff] text-[#696cff] border-[#696cff]/40"
                      : "bg-[#f9fafb] text-[#566a7f] border-[#eceef1] hover:bg-[#f5f5f9]"
                  }`}
                >
                  {rec.recordNumber} &middot; {shortStudent || rec.classesInvolved} ({rec.classesInvolved})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Formal Document View */}
      {activeRecord ? (
        <div className="sneat-card overflow-hidden print:shadow-none print:border print:border-gray-300">
          {/* Official Header Banner */}
          <div className="p-6 border-b border-[#eceef1] bg-[#fafbfc]">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#e7e7ff] text-[#696cff]">
                    {activeRecord.recordNumber}
                  </span>
                  <span
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded"
                    style={{ background: badgeStyle.bg, color: badgeStyle.text }}
                  >
                    {activeRecord.status}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#384551] uppercase pt-1">
                  {activeRecord.recordNumber.startsWith("BAP/")
                    ? "Berita Acara Laporan Pendalaman Kasus"
                    : "Rapat Bersama Kepala Sekolah, Kesiswaan, Wali Kelas dan BK"}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-[#696cff]">
                  {activeRecord.title}
                </p>
              </div>
              <div className="text-left sm:text-right text-xs text-[#697a8d] shrink-0">
                <p className="font-semibold text-[#384551]">Pemeriksa Kasus</p>
                <p>{activeRecord.examiner}</p>
              </div>
            </div>

            {/* Metadata Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-[#eceef1] text-xs">
              <div className="p-3 rounded-lg bg-white border border-[#eceef1]">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#a1acb8] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#696cff]" />{" "}
                  {activeRecord.recordNumber.startsWith("BAP/")
                    ? "Tanggal Pelaksanaan Konseling"
                    : "Tanggal Pelaksanaan Meeting"}
                </span>
                <p className="font-semibold text-[#384551] mt-1">{activeRecord.meetingDates}</p>
              </div>
              <div className="p-3 rounded-lg bg-white border border-[#eceef1]">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#a1acb8] flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#03c3ec]" /> Kelas Terlibat
                </span>
                <p className="font-semibold text-[#384551] mt-1">{activeRecord.classesInvolved}</p>
              </div>
              <div className="p-3 rounded-lg bg-white border border-[#eceef1]">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#a1acb8] flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-[#ffab00]" /> Kasus / Dugaan Pasal
                </span>
                <p className="font-semibold text-[#384551] mt-1 whitespace-pre-line">
                  {activeRecord.caseArticles}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6 text-sm">
            {/* Siswa & Pihak Terlibat */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-[#eceef1] bg-white">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#696cff] mb-2">
                  Nama Siswa / Siswi
                </h4>
                <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line font-medium">
                  {activeRecord.studentNames}
                </div>
              </div>
              <div className="p-4 rounded-lg border border-[#eceef1] bg-white">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#696cff] mb-2">
                  Pihak yang Terlibat
                </h4>
                <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                  {activeRecord.involvedParties}
                </div>
              </div>
            </div>

            {/* Kronologi Singkat */}
            <div className="p-4 rounded-lg bg-[#f5f5f9] border border-[#eceef1]">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#566a7f] mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#696cff]" /> Kronologi Kejadian Singkat
              </h4>
              <p className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                {activeRecord.chronology}
              </p>
            </div>

            {/* Keterangan Hasil Pemeriksaan (BAP Konseli Multi-Tahap) */}
            {activeRecord.bapSessions.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#566a7f] flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5 text-[#696cff]" /> Keterangan Hasil Pemeriksaan (BAP Konseli)
                </h4>
                <div className="space-y-3">
                  {activeRecord.bapSessions.map((ses, idx) => (
                    <div
                      key={ses.id || idx}
                      className="rounded-lg border border-[#eceef1] overflow-hidden"
                    >
                      <div className="px-4 py-2.5 bg-[#f9fafb] border-b border-[#eceef1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <span className="text-xs font-bold text-[#384551]">{ses.title}</span>
                        <span className="text-[11px] font-mono font-semibold text-[#696cff]">
                          Tanggal: {ses.date}
                        </span>
                      </div>
                      {ses.studentsList && (
                        <div className="px-4 py-2 bg-[#f4f5ff] border-b border-[#eceef1] text-[11px] text-[#384551] font-medium whitespace-pre-line">
                          <span className="text-[#696cff] font-semibold">Terperiksa: </span>
                          {ses.studentsList}
                        </div>
                      )}
                      <div className="p-4 text-xs leading-relaxed text-[#384551] whitespace-pre-line bg-white">
                        {ses.notes}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline Pengembangan Kasus */}
            <div className="p-4 rounded-lg border border-[#eceef1] bg-white">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#566a7f] mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#03c3ec]" /> Timeline Pengembangan Kasus
              </h4>
              <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                {activeRecord.caseTimeline}
              </div>
            </div>

            {/* Analisis Dampak Psikologis & Bukti Pendukung */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activeRecord.psychologicalImpact && (
                <div className="p-4 rounded-lg border border-[#eceef1] bg-white">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#566a7f] mb-2 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#ff3e1d]" /> Analisis Dampak Psikologis
                  </h4>
                  <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                    {activeRecord.psychologicalImpact}
                  </div>
                </div>
              )}

              {activeRecord.supportingEvidence && (
                <div className="p-4 rounded-lg border border-[#eceef1] bg-white">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#566a7f] mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#ffab00]" /> Bukti Pendukung
                  </h4>
                  <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                    {activeRecord.supportingEvidence}
                  </div>
                </div>
              )}
            </div>

            {/* Tindakan Preventif Sekolah */}
            {activeRecord.preventiveActions && (
              <div className="p-4 rounded-lg border border-[#eceef1] bg-[#f9fafb]">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#566a7f] mb-2">
                  Tindakan Preventif Sekolah
                </h4>
                <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                  {activeRecord.preventiveActions}
                </div>
              </div>
            )}

            {/* Analisa Putusan Final (Parents Handbook) */}
            <div className="p-4 sm:p-5 rounded-lg bg-[#fff8ec] border border-[#ffe3b3]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#b45309] mb-2.5 flex items-center gap-1.5">
                <Gavel className="w-4 h-4" /> Analisa Putusan Final Pelanggaran (Berdasarkan Parents Handbook)
              </h4>
              <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                {activeRecord.verdictAnalysis}
              </div>
            </div>

            {/* Kesimpulan & Rekomendasi */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-[#eceef1] bg-white">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#696cff] mb-2">
                  Kesimpulan
                </h4>
                <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                  {activeRecord.conclusion}
                </div>
              </div>
              <div className="p-4 rounded-lg border border-[#c3eeaa] bg-[#f4fdf0]">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#52a822] mb-2">
                  Rekomendasi &amp; Perbaikan Sistem
                </h4>
                <div className="text-xs leading-relaxed text-[#384551] whitespace-pre-line">
                  {activeRecord.recommendations}
                </div>
              </div>
            </div>

            {/* Official Signature Block */}
            <div className="pt-6 mt-4 border-t border-[#eceef1] grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs text-[#384551]">
              <div>
                <p className="text-[#697a8d]">Mengetahui,</p>
                <p className="font-semibold mt-0.5">Kepala Sekolah</p>
                <div className="h-14" />
                <p className="font-bold">( {activeRecord.principalName} )</p>
              </div>
              <div className="sm:text-right">
                <p className="text-[#697a8d]">
                  {activeRecord.documentLocation}, {formatDate(activeRecord.documentDate)}
                </p>
                <p className="font-semibold mt-0.5">Guru Bimbingan dan Konseling</p>
                <div className="h-14" />
                <p className="font-bold">( {activeRecord.counselorName} )</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="sneat-card p-10 text-center text-sm text-[#a1acb8]">
          Belum ada dokumen Berita Acara Rapat Kasus yang tersimpan.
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
                {editingId ? "Edit Berita Acara Rapat Kasus" : "Buat Berita Acara Rapat Kasus Baru"}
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
                    Nomor Dokumen
                  </label>
                  <input
                    type="text"
                    value={recordNumber}
                    onChange={(e) => setRecordNumber(e.target.value)}
                    disabled={Boolean(editingId)}
                    placeholder="Otomatis jika dikosongkan"
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Tanggal Utama *
                  </label>
                  <input
                    type="date"
                    value={primaryDate}
                    onChange={(e) => setPrimaryDate(e.target.value)}
                    required
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Status Penanganan
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  >
                    <option value="MONITORING">MONITORING</option>
                    <option value="ESKALASI HUKUM">ESKALASI HUKUM</option>
                    <option value="DIKEMBALIKAN KE ORANG TUA">DIKEMBALIKAN KE ORANG TUA</option>
                    <option value="CASE CLOSED">CASE CLOSED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Judul Sub-Rapat
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Tanggal Pelaksanaan Meeting *
                  </label>
                  <input
                    type="text"
                    value={meetingDates}
                    onChange={(e) => setMeetingDates(e.target.value)}
                    required
                    placeholder="Contoh: 20/07/2026, 21/07/2026, 23/07/2026"
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Kelas Terlibat
                  </label>
                  <input
                    type="text"
                    value={classesInvolved}
                    onChange={(e) => setClassesInvolved(e.target.value)}
                    placeholder="XI F1, XI F4, XII F1"
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Pemeriksa Kasus
                  </label>
                  <input
                    type="text"
                    value={examiner}
                    onChange={(e) => setExaminer(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Kasus / Dugaan Pasal
                  </label>
                  <input
                    type="text"
                    value={caseArticles}
                    onChange={(e) => setCaseArticles(e.target.value)}
                    placeholder="Dugaan Pasal..."
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Nama Siswa / Siswi *
                  </label>
                  <textarea
                    rows={3}
                    value={studentNames}
                    onChange={(e) => setStudentNames(e.target.value)}
                    required
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Pihak yang Terlibat
                  </label>
                  <textarea
                    rows={3}
                    value={involvedParties}
                    onChange={(e) => setInvolvedParties(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                  Kronologi Kejadian Singkat *
                </label>
                <textarea
                  rows={4}
                  value={chronology}
                  onChange={(e) => setChronology(e.target.value)}
                  required
                  className="sneat-input px-3 py-2 text-xs"
                />
              </div>

              {/* Dynamic BAP Sessions */}
              <div className="p-3.5 rounded-lg border border-[#eceef1] bg-[#f9fafb] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#384551]">
                    Sesi Keterangan Pemeriksaan (BAP Konseli)
                  </span>
                  <button
                    type="button"
                    onClick={addBapSession}
                    className="px-2.5 py-1 rounded bg-[#e7e7ff] text-[#696cff] text-xs font-semibold hover:bg-[#d8d9ff]"
                  >
                    + Tambah Sesi BAP
                  </button>
                </div>
                {bapSessions.map((ses, idx) => (
                  <div key={ses.id || idx} className="p-3 rounded bg-white border border-[#eceef1] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#696cff]">Sesi #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setBapSessions((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-[11px] text-[#ff3e1d] font-semibold"
                      >
                        Hapus Sesi
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={ses.title}
                        onChange={(e) => updateBapSession(idx, "title", e.target.value)}
                        placeholder="Judul Sesi (contoh: BAP Konseli Tahap I)"
                        className="sneat-input px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={ses.date}
                        onChange={(e) => updateBapSession(idx, "date", e.target.value)}
                        placeholder="Tanggal (2026-07-20)"
                        className="sneat-input px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      value={ses.studentsList}
                      onChange={(e) => updateBapSession(idx, "studentsList", e.target.value)}
                      placeholder="Siswa terperiksa pada sesi ini"
                      className="sneat-input px-2.5 py-1.5 text-xs"
                    />
                    <textarea
                      rows={3}
                      value={ses.notes}
                      onChange={(e) => updateBapSession(idx, "notes", e.target.value)}
                      placeholder="Hasil pemeriksaan / keterangan..."
                      className="sneat-input px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                  Timeline Pengembangan Kasus
                </label>
                <textarea
                  rows={4}
                  value={caseTimeline}
                  onChange={(e) => setCaseTimeline(e.target.value)}
                  className="sneat-input px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Analisis Dampak Psikologis
                  </label>
                  <textarea
                    rows={3}
                    value={psychologicalImpact}
                    onChange={(e) => setPsychologicalImpact(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Bukti Pendukung
                  </label>
                  <textarea
                    rows={3}
                    value={supportingEvidence}
                    onChange={(e) => setSupportingEvidence(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                  Tindakan Preventif Sekolah
                </label>
                <textarea
                  rows={2}
                  value={preventiveActions}
                  onChange={(e) => setPreventiveActions(e.target.value)}
                  className="sneat-input px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                  Analisa Putusan Final (Berdasarkan Parents Handbook)
                </label>
                <textarea
                  rows={4}
                  value={verdictAnalysis}
                  onChange={(e) => setVerdictAnalysis(e.target.value)}
                  className="sneat-input px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Kesimpulan
                  </label>
                  <textarea
                    rows={3}
                    value={conclusion}
                    onChange={(e) => setConclusion(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Rekomendasi
                  </label>
                  <textarea
                    rows={3}
                    value={recommendations}
                    onChange={(e) => setRecommendations(e.target.value)}
                    className="sneat-input px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#566a7f] mb-1">
                    Kota Dokumen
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
                    Tanggal TTD
                  </label>
                  <input
                    type="date"
                    value={documentDate}
                    onChange={(e) => setDocumentDate(e.target.value)}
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
                  {saving ? "Menyimpan..." : "Simpan Berita Acara"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
