"use client";

import React, { useState } from "react";
import {
  CaseConferenceRecord,
  CounselingReport,
  DropdownOptions,
  HomeVisitReport,
  ProgramCategory,
  Student,
  UserRole,
} from "@/types";
import { CreatableCombobox } from "@/components/ui/CreatableCombobox";
import { CaseConferenceView } from "@/components/profiling/CaseConferenceView";
import { HomeVisitView } from "@/components/profiling/HomeVisitView";
import {
  Search,
  UserPlus,
  Pencil,
  BookOpen,
  Compass,
  Award,
  FileText,
  User as UserIcon,
  X,
  Check,
  Phone,
  ClipboardList,
  Gavel,
  Home,
} from "lucide-react";

interface IndividualProfilingViewProps {
  students: Student[];
  reports: CounselingReport[];
  caseConferences: CaseConferenceRecord[];
  homeVisits: HomeVisitReport[];
  userRole: UserRole;
  defaultCounselorName: string;
  options: DropdownOptions;
  onAddNewOption: (category: keyof DropdownOptions, val: string) => void;
  onSaveStudent: (student: Student, isNew: boolean) => Promise<Student | null> | Student | void;
  onSelectReport: (report: CounselingReport) => void;
  onSaveCaseConference: (
    payload: Omit<CaseConferenceRecord, "id" | "createdAt"> & { id?: string },
    isNew: boolean
  ) => Promise<boolean>;
  onDeleteCaseConference: (id: string) => Promise<void>;
  onSaveHomeVisit: (
    payload: Omit<HomeVisitReport, "id" | "createdAt"> & { id?: string },
    isNew: boolean
  ) => Promise<boolean>;
  onDeleteHomeVisit: (id: string) => Promise<void>;
}

type ProfilingTab = "PROFILE" | "CONFERENCES" | "HOME_VISITS";

export function IndividualProfilingView({
  students,
  reports,
  caseConferences,
  homeVisits,
  userRole,
  defaultCounselorName,
  options,
  onAddNewOption,
  onSaveStudent,
  onSelectReport,
  onSaveCaseConference,
  onDeleteCaseConference,
  onSaveHomeVisit,
  onDeleteHomeVisit,
}: IndividualProfilingViewProps) {
  const [activeTab, setActiveTab] = useState<ProfilingTab>("PROFILE");
  const [searchTerm, setSearchTerm] = useState("");
  const [classFilter, setClassFilter] = useState("ALL");
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || "");
  const [showFormModal, setShowFormModal] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const [formNis, setFormNis] = useState("");
  const [formName, setFormName] = useState("");
  const [formClass, setFormClass] = useState("");
  const [formProgramType, setFormProgramType] = useState<ProgramCategory>("FULLDAY");
  const [formTeacher, setFormTeacher] = useState("");
  const [formLearningStyle, setFormLearningStyle] = useState<Student["learningStyle"]>("Visual");
  const [formInterests, setFormInterests] = useState("");
  const [formCareerGoal, setFormCareerGoal] = useState("");
  const [formPersonalityNotes, setFormPersonalityNotes] = useState("");
  const [formAchievements, setFormAchievements] = useState("");
  const [formParentPhone, setFormParentPhone] = useState("");

  const uniqueClasses = Array.from(new Set(students.map((s) => s.className)));

  const filteredStudents = students.filter((s) => {
    const matchSearch =
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.nis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.careerGoal || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchClass = classFilter === "ALL" || s.className === classFilter;
    return matchSearch && matchClass;
  });

  const activeStudent =
    students.find((s) => s.id === selectedStudentId) || filteredStudents[0] || null;

  const studentReports = activeStudent
    ? reports.filter(
        (r) =>
          r.studentId === activeStudent.id ||
          r.studentName.toLowerCase() === activeStudent.fullName.toLowerCase()
      )
    : [];

  const openNewModal = () => {
    setIsCreatingNew(true);
    setFormNis(String(Math.floor(20260000 + Math.random() * 9999)));
    setFormName("");
    setFormClass(options.classes[0] || "");
    setFormProgramType("FULLDAY");
    setFormTeacher(options.homeroomTeachers[0] || "");
    setFormLearningStyle("Visual");
    setFormInterests("");
    setFormCareerGoal("");
    setFormPersonalityNotes("");
    setFormAchievements("");
    setFormParentPhone("");
    setShowFormModal(true);
  };

  const openEditModal = (student: Student) => {
    setIsCreatingNew(false);
    setFormNis(student.nis);
    setFormName(student.fullName);
    setFormClass(student.className);
    setFormProgramType(student.programType || "FULLDAY");
    setFormTeacher(student.homeroomTeacher);
    setFormLearningStyle(student.learningStyle || "Visual");
    setFormInterests(student.interests || "");
    setFormCareerGoal(student.careerGoal || "");
    setFormPersonalityNotes(student.personalityNotes || "");
    setFormAchievements(student.achievements || "");
    setFormParentPhone(student.parentPhone || "");
    setShowFormModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formClass.trim() || !formTeacher.trim()) return;

    const payload: Student = {
      id: isCreatingNew ? "std-" + Date.now() : activeStudent!.id,
      nis: formNis.trim() || String(Math.floor(20260000 + Math.random() * 9999)),
      fullName: formName.trim(),
      className: formClass.trim(),
      programType: formProgramType,
      homeroomTeacher: formTeacher.trim(),
      parentId: isCreatingNew ? undefined : activeStudent?.parentId,
      learningStyle: formLearningStyle,
      interests: formInterests.trim(),
      careerGoal: formCareerGoal.trim(),
      personalityNotes: formPersonalityNotes.trim(),
      achievements: formAchievements.trim(),
      parentPhone: formParentPhone.trim(),
    };

    const saved = await onSaveStudent(payload, isCreatingNew);
    if (saved) {
      setSelectedStudentId(saved.id);
    } else {
      setSelectedStudentId(payload.id);
    }
    setShowFormModal(false);
  };

  const levelBadgeClass: Record<string, string> = {
    RINGAN: "bg-label-success",
    SEDANG: "bg-label-warning",
    BERAT: "bg-label-danger",
    KHUSUS: "bg-label-primary",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: "#384551" }}>
            Individual Profiling &amp; Follow Up Kasus
          </h2>
          <p className="text-sm mt-0.5" style={{ color: "#697a8d" }}>
            {userRole === "WALI_MURID"
              ? "Profil perkembangan akademik, minat karir, riwayat bimbingan, dan laporan kunjungan rumah anak Anda."
              : "Rekam profil siswa, berita acara rapat penanganan kasus (Case Conference), dan laporan Home Visit."}
          </p>
        </div>
        {userRole === "BK" && activeTab === "PROFILE" && (
          <button
            type="button"
            onClick={openNewModal}
            className="sneat-btn-primary flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-md shrink-0"
          >
            <UserPlus className="w-4 h-4 mr-1.5" /> Tambah Profil Siswa
          </button>
        )}
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#eceef1] pb-3 print:hidden">
        <button
          type="button"
          onClick={() => setActiveTab("PROFILE")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "PROFILE"
              ? "text-white"
              : "bg-white border border-[#d9dee3] text-[#566a7f] hover:bg-[#f5f5f9]"
          }`}
          style={
            activeTab === "PROFILE"
              ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
              : undefined
          }
        >
          <UserIcon className="w-4 h-4" />
          <span>Profil Siswa ({students.length})</span>
        </button>

        {userRole !== "WALI_MURID" && (
          <button
            type="button"
            onClick={() => setActiveTab("CONFERENCES")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
              activeTab === "CONFERENCES"
                ? "text-white"
                : "bg-white border border-[#d9dee3] text-[#566a7f] hover:bg-[#f5f5f9]"
            }`}
            style={
              activeTab === "CONFERENCES"
                ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
                : undefined
            }
          >
            <Gavel className="w-4 h-4" />
            <span>Rapat Kasus &amp; Follow Up ({caseConferences.length})</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveTab("HOME_VISITS")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "HOME_VISITS"
              ? "text-white"
              : "bg-white border border-[#d9dee3] text-[#566a7f] hover:bg-[#f5f5f9]"
          }`}
          style={
            activeTab === "HOME_VISITS"
              ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
              : undefined
          }
        >
          <Home className="w-4 h-4" />
          <span>Laporan Home Visit ({homeVisits.length})</span>
        </button>
      </div>

      {/* TAB 2: CASE CONFERENCE & FOLLOW UP */}
      {activeTab === "CONFERENCES" && userRole !== "WALI_MURID" && (
        <CaseConferenceView
          records={caseConferences}
          userRole={userRole}
          defaultCounselorName={defaultCounselorName}
          onSaveRecord={onSaveCaseConference}
          onDeleteRecord={onDeleteCaseConference}
        />
      )}

      {/* TAB 3: LAPORAN HOME VISIT */}
      {activeTab === "HOME_VISITS" && (
        <HomeVisitView
          reports={homeVisits}
          students={students}
          userRole={userRole}
          onSaveReport={onSaveHomeVisit}
          onDeleteReport={onDeleteHomeVisit}
        />
      )}

      {/* TAB 1: Main Split Grid */}
      {activeTab === "PROFILE" && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Student List */}
        {students.length > 1 && (
          <div className="lg:col-span-4 space-y-4">
            <div className="sneat-card p-4 space-y-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: "#a1acb8" }}
                />
                <input
                  type="text"
                  placeholder="Cari nama, NIS, atau target karir..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="sneat-input pl-10 pr-3 py-2 text-sm"
                />
              </div>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="sneat-input px-3 py-2 text-xs font-medium cursor-pointer"
              >
                <option value="ALL">Semua Kelas ({students.length} Siswa)</option>
                {uniqueClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    Kelas {cls}
                  </option>
                ))}
              </select>
            </div>

            <div className="sneat-card divide-y divide-[#eceef1] max-h-[540px] overflow-y-auto">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s) => {
                  const isSelected = activeStudent?.id === s.id;
                  const caseCount = reports.filter(
                    (r) =>
                      r.studentId === s.id ||
                      r.studentName.toLowerCase() === s.fullName.toLowerCase()
                  ).length;

                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedStudentId(s.id)}
                      className="w-full text-left px-4 py-3.5 transition-colors hover:bg-[#f5f5f9]"
                      style={{
                        background: isSelected ? "#e7e7ff" : undefined,
                        boxShadow: isSelected ? "inset 3px 0 0 #696cff" : "none",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            className="text-sm font-semibold truncate"
                            style={{ color: isSelected ? "#696cff" : "#384551" }}
                          >
                            {s.fullName}
                          </p>
                          <p className="text-xs mt-0.5" style={{ color: "#a1acb8" }}>
                            {s.className} &middot; NIS {s.nis}
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded shrink-0 ${
                            caseCount > 0 ? "bg-label-primary" : "bg-label-secondary"
                          }`}
                        >
                          {caseCount} Sesi
                        </span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs" style={{ color: "#a1acb8" }}>
                  Siswa tidak ditemukan.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right: Active Student Profile Detail */}
        <div className={students.length > 1 ? "lg:col-span-8" : "lg:col-span-12"}>
          {activeStudent ? (
            <div className="sneat-card overflow-hidden">
              {/* Profile Header */}
              <div className="p-6 border-b border-[#eceef1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center space-x-4">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold text-white shrink-0"
                    style={{ background: "#696cff" }}
                  >
                    {activeStudent.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="text-lg font-semibold" style={{ color: "#384551" }}>
                        {activeStudent.fullName}
                      </h3>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-label-primary">
                        {activeStudent.className}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-label-info">
                        {activeStudent.programType || "FULLDAY"}
                      </span>
                    </div>
                    <p className="text-xs mt-1" style={{ color: "#697a8d" }}>
                      NIS: {activeStudent.nis} &middot; Wali Kelas: {activeStudent.homeroomTeacher}
                    </p>
                  </div>
                </div>
                {userRole === "BK" && (
                  <button
                    type="button"
                    onClick={() => openEditModal(activeStudent)}
                    className="inline-flex items-center px-3.5 py-2 rounded-md border border-[#d9dee3] text-xs font-semibold bg-white hover:bg-[#f5f5f9] transition-colors self-start sm:self-auto"
                    style={{ color: "#384551" }}
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit Profil
                  </button>
                )}
              </div>

              {/* Profile Content */}
              <div className="p-6 space-y-6 text-sm">
                {/* Quick Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-[#f5f5f9] flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-label-primary flex items-center justify-center shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
                        Gaya Belajar
                      </p>
                      <p className="font-semibold text-sm" style={{ color: "#384551" }}>
                        {activeStudent.learningStyle || "Belum Dipetakan"}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-[#f5f5f9] flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-label-info flex items-center justify-center shrink-0">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
                        Total Sesi BK
                      </p>
                      <p className="font-semibold text-sm" style={{ color: "#384551" }}>
                        {studentReports.length} Laporan
                      </p>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-[#f5f5f9] flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-label-success flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "#a1acb8" }}>
                        Kontak Wali
                      </p>
                      <p className="font-semibold text-sm" style={{ color: "#384551" }}>
                        {activeStudent.parentPhone || "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Minat & Target Karir */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border border-[#eceef1]">
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 flex items-center" style={{ color: "#a1acb8" }}>
                      <UserIcon className="w-3.5 h-3.5 mr-1.5" style={{ color: "#696cff" }} /> Minat &amp; Bakat
                    </h4>
                    <p className="text-xs leading-relaxed" style={{ color: "#384551" }}>
                      {activeStudent.interests || "Belum ada catatan minat & bakat."}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border border-[#eceef1]">
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 flex items-center" style={{ color: "#a1acb8" }}>
                      <Compass className="w-3.5 h-3.5 mr-1.5" style={{ color: "#03c3ec" }} /> Rencana Studi / Karir
                    </h4>
                    <p className="text-xs leading-relaxed font-semibold" style={{ color: "#696cff" }}>
                      {activeStudent.careerGoal || "Belum ditentukan."}
                    </p>
                  </div>
                </div>

                {/* Catatan Karakter & Prestasi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border border-[#eceef1]">
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 flex items-center" style={{ color: "#a1acb8" }}>
                      <FileText className="w-3.5 h-3.5 mr-1.5" style={{ color: "#696cff" }} /> Catatan Kepribadian &amp; Karakter
                    </h4>
                    <p className="text-xs leading-relaxed" style={{ color: "#384551" }}>
                      {activeStudent.personalityNotes || "Belum ada catatan observasi karakter."}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border border-[#eceef1]">
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 flex items-center" style={{ color: "#a1acb8" }}>
                      <Award className="w-3.5 h-3.5 mr-1.5" style={{ color: "#ffab00" }} /> Prestasi &amp; Ekstrakurikuler
                    </h4>
                    <p className="text-xs leading-relaxed" style={{ color: "#384551" }}>
                      {activeStudent.achievements || "Belum ada catatan prestasi."}
                    </p>
                  </div>
                </div>

                {/* Quick Links ke Dokumen Rapat & Home Visit jika tersedia */}
                {(() => {
                  const matchedVisits = homeVisits.filter(
                    (hv) =>
                      hv.studentId === activeStudent.id ||
                      hv.studentName.toLowerCase() === activeStudent.fullName.toLowerCase()
                  );
                  const matchedConfs =
                    userRole !== "WALI_MURID"
                      ? caseConferences.filter((cc) =>
                          cc.studentNames
                            .toLowerCase()
                            .includes(activeStudent.fullName.toLowerCase())
                        )
                      : [];
                  if (matchedVisits.length === 0 && matchedConfs.length === 0) return null;
                  return (
                    <div className="flex flex-wrap items-center gap-2 p-3.5 rounded-lg bg-[#f4f5ff] border border-[#dcdfff]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#696cff] mr-1">
                        Dokumen Terkait Siswa:
                      </span>
                      {matchedConfs.map((cc) => (
                        <button
                          key={cc.id}
                          type="button"
                          onClick={() => setActiveTab("CONFERENCES")}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white border border-[#696cff]/30 text-xs font-semibold text-[#696cff] hover:bg-[#e7e7ff]"
                        >
                          <Gavel className="w-3.5 h-3.5" />
                          <span>Rapat Kasus {cc.recordNumber} →</span>
                        </button>
                      ))}
                      {matchedVisits.map((hv) => (
                        <button
                          key={hv.id}
                          type="button"
                          onClick={() => setActiveTab("HOME_VISITS")}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white border border-[#03c3ec]/40 text-xs font-semibold text-[#0284c7] hover:bg-[#d7f5fc]"
                        >
                          <Home className="w-3.5 h-3.5" />
                          <span>Home Visit {hv.visitNumber} →</span>
                        </button>
                      ))}
                    </div>
                  );
                })()}

                {/* Riwayat Konseling Terintegrasi */}
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-2.5" style={{ color: "#a1acb8" }}>
                    Riwayat Sesi Konseling ({studentReports.length})
                  </h4>
                  {studentReports.length > 0 ? (
                    <div className="rounded-lg border border-[#eceef1] divide-y divide-[#eceef1]">
                      {studentReports.map((rep) => (
                        <div
                          key={rep.id}
                          onClick={() => onSelectReport(rep)}
                          className="p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#f5f5f9] transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-xs font-semibold" style={{ color: "#696cff" }}>
                                {rep.counselingDate}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                  levelBadgeClass[rep.problemLevel] || "bg-label-success"
                                }`}
                              >
                                {rep.problemLevel}
                              </span>
                              <span className="text-xs font-semibold truncate" style={{ color: "#384551" }}>
                                {rep.aspect} — {rep.behaviorItem}
                              </span>
                            </div>
                            <p className="text-xs truncate mt-1" style={{ color: "#697a8d" }}>
                              Tindakan: {rep.action} &middot; Konselor: {rep.counselorName}
                            </p>
                          </div>
                          <span className="text-xs font-semibold shrink-0" style={{ color: "#696cff" }}>
                            Detail →
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-5 rounded-lg bg-[#f5f5f9] text-center text-xs" style={{ color: "#a1acb8" }}>
                      Belum ada riwayat laporan konseling untuk siswa ini.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="sneat-card p-10 text-center text-sm" style={{ color: "#a1acb8" }}>
              Pilih siswa untuk melihat Individual Profiling Record.
            </div>
          )}
        </div>
      </div>
      )}

      {/* Add / Edit Student Profiling Modal */}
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
                {isCreatingNew ? "Tambah Profil Siswa Baru" : `Edit Profil: ${activeStudent?.fullName}`}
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
                    NIS *
                  </label>
                  <input
                    type="text"
                    value={formNis}
                    onChange={(e) => setFormNis(e.target.value)}
                    required
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Nama Lengkap Siswa *
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    placeholder="Nama lengkap siswa"
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CreatableCombobox
                  label="Kelas"
                  options={options.classes}
                  value={formClass}
                  onChange={setFormClass}
                  onAddNew={(v) => onAddNewOption("classes", v)}
                  required
                />
                <CreatableCombobox
                  label="Wali Kelas"
                  options={options.homeroomTeachers}
                  value={formTeacher}
                  onChange={setFormTeacher}
                  onAddNew={(v) => onAddNewOption("homeroomTeachers", v)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Kategori Program Siswa
                </label>
                <div className="grid grid-cols-2 gap-3 max-w-sm">
                  {(["FULLDAY", "BOARDING"] as ProgramCategory[]).map((cat) => {
                    const active = formProgramType === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFormProgramType(cat)}
                        className="py-2 px-3 rounded-md border text-xs font-semibold transition-all text-center"
                        style={{
                          background: active ? "#696cff" : "#ffffff",
                          color: active ? "#ffffff" : "#566a7f",
                          borderColor: active ? "#696cff" : "#d9dee3",
                        }}
                      >
                        {cat === "FULLDAY" ? "FULLDAY" : "BOARDING (Ma'had)"}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    Gaya Belajar
                  </label>
                  <select
                    value={formLearningStyle}
                    onChange={(e) => setFormLearningStyle(e.target.value as Student["learningStyle"])}
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  >
                    <option value="Visual">Visual</option>
                    <option value="Auditori">Auditori</option>
                    <option value="Kinestetik">Kinestetik</option>
                    <option value="Campuran">Campuran</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                    No. HP Wali Murid
                  </label>
                  <input
                    type="text"
                    value={formParentPhone}
                    onChange={(e) => setFormParentPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="sneat-input px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Minat &amp; Bakat
                </label>
                <input
                  type="text"
                  value={formInterests}
                  onChange={(e) => setFormInterests(e.target.value)}
                  placeholder="Contoh: Bioteknologi, Debat Bahasa Inggris, Futsal"
                  className="sneat-input px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Rencana Studi Lanjut / Target Karir
                </label>
                <input
                  type="text"
                  value={formCareerGoal}
                  onChange={(e) => setFormCareerGoal(e.target.value)}
                  placeholder="Contoh: ITB — Teknik Informatika / Study Abroad"
                  className="sneat-input px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Catatan Kepribadian &amp; Observasi BK
                </label>
                <textarea
                  rows={3}
                  value={formPersonalityNotes}
                  onChange={(e) => setFormPersonalityNotes(e.target.value)}
                  placeholder="Karakter, kekuatan, atau hal yang perlu didampingi..."
                  className="sneat-input px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Prestasi / Ekstrakurikuler
                </label>
                <input
                  type="text"
                  value={formAchievements}
                  onChange={(e) => setFormAchievements(e.target.value)}
                  placeholder="Contoh: Juara 1 Lomba Karya Ilmiah 2025"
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
                  <Check className="w-3.5 h-3.5 mr-1" /> Simpan Profil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
