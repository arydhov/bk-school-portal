"use client";

import React, { useState } from "react";
import { Student, CounselingReport, UserRole, DropdownOptions } from "@/types";
import { CreatableCombobox } from "@/components/ui/CreatableCombobox";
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
} from "lucide-react";

interface IndividualProfilingViewProps {
  students: Student[];
  reports: CounselingReport[];
  userRole: UserRole;
  options: DropdownOptions;
  onAddNewOption: (category: keyof DropdownOptions, val: string) => void;
  onSaveStudent: (student: Student, isNew: boolean) => Promise<Student | null> | Student | void;
  onSelectReport: (report: CounselingReport) => void;
}

export function IndividualProfilingView({
  students,
  reports,
  userRole,
  options,
  onAddNewOption,
  onSaveStudent,
  onSelectReport,
}: IndividualProfilingViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [classFilter, setClassFilter] = useState("ALL");
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || "");
  const [showFormModal, setShowFormModal] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  // Form states
  const [formNis, setFormNis] = useState("");
  const [formName, setFormName] = useState("");
  const [formClass, setFormClass] = useState("");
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

  const levelStyle: Record<string, { bg: string; color: string }> = {
    RINGAN: { bg: "#dff0e5", color: "#2d5a3f" },
    SEDANG: { bg: "#fef3cd", color: "#8a6d1b" },
    BERAT: { bg: "#fce8e8", color: "#943030" },
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
            Individual Profiling Record
          </h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
            {userRole === "WALI_MURID"
              ? "Profil perkembangan akademik, minat karir, dan catatan bimbingan anak Anda."
              : "Rekam profil individu siswa mencakup gaya belajar, minat karir, karakter, dan riwayat konseling."}
          </p>
        </div>
        {userRole === "BK" && (
          <button
            type="button"
            onClick={openNewModal}
            className="flex items-center justify-center px-4 py-2 text-xs font-semibold rounded text-white shrink-0 transition-opacity hover:opacity-90"
            style={{ background: "#1e3a5f" }}
          >
            <UserPlus className="w-3.5 h-3.5 mr-1.5" /> Tambah Profil Siswa
          </button>
        )}
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Student List */}
        {students.length > 1 && (
          <div className="lg:col-span-4 space-y-3">
            <div
              className="p-3 rounded border space-y-2.5"
              style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
            >
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--muted-light)" }}
                />
                <input
                  type="text"
                  placeholder="Cari nama, NIS, atau target karir..."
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
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="w-full px-2.5 py-2 rounded border text-[11px] font-medium outline-none"
                style={{
                  borderColor: "var(--card-border)",
                  background: "var(--surface)",
                  color: "var(--foreground)",
                }}
              >
                <option value="ALL">Semua Kelas ({students.length} Siswa)</option>
                {uniqueClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    Kelas {cls}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="rounded border divide-y max-h-[540px] overflow-y-auto"
              style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
            >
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
                      className="w-full text-left px-4 py-3 transition-colors"
                      style={{
                        background: isSelected ? "#e6f7ed" : "transparent",
                        boxShadow: isSelected ? "inset 3px 0 0 #22c55e" : "none",
                        borderColor: "var(--card-border)",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            className="text-xs font-bold truncate"
                            style={{ color: "var(--foreground)" }}
                          >
                            {s.fullName}
                          </p>
                          <p className="text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>
                            {s.className} &middot; NIS {s.nis}
                          </p>
                        </div>
                        <span
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0"
                          style={{
                            background: caseCount > 0 ? "#eef2f7" : "var(--surface)",
                            color: caseCount > 0 ? "#1e3a5f" : "var(--muted-light)",
                          }}
                        >
                          {caseCount} Sesi
                        </span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs" style={{ color: "var(--muted-light)" }}>
                  Siswa tidak ditemukan.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right: Active Student Profile Detail */}
        <div className={students.length > 1 ? "lg:col-span-8" : "lg:col-span-12"}>
          {activeStudent ? (
            <div
              className="rounded border overflow-hidden"
              style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
            >
              {/* Profile Header */}
              <div
                className="p-5 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                style={{ background: "var(--surface)", borderColor: "var(--card-border)" }}
              >
                <div className="flex items-center space-x-3.5">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-base font-bold text-white shrink-0"
                    style={{ background: "#1e3a5f" }}
                  >
                    {activeStudent.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="text-base font-bold" style={{ color: "var(--foreground)" }}>
                        {activeStudent.fullName}
                      </h3>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded"
                        style={{ background: "#e8edf4", color: "#1e3a5f" }}
                      >
                        {activeStudent.className}
                      </span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                      NIS: {activeStudent.nis} &middot; Wali Kelas: {activeStudent.homeroomTeacher}
                    </p>
                  </div>
                </div>
                {userRole === "BK" && (
                  <button
                    type="button"
                    onClick={() => openEditModal(activeStudent)}
                    className="inline-flex items-center px-3 py-1.5 rounded border text-xs font-semibold bg-white transition-colors self-start sm:self-auto"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit Profil
                  </button>
                )}
              </div>

              {/* Profile Content */}
              <div className="p-5 space-y-5 text-xs">
                {/* Quick Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div
                    className="p-3 rounded border"
                    style={{ borderColor: "var(--card-border)", background: "#f9fafb" }}
                  >
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center"
                      style={{ color: "var(--muted-light)" }}
                    >
                      <BookOpen className="w-3 h-3 mr-1" /> Gaya Belajar
                    </p>
                    <p className="font-bold text-sm" style={{ color: "#1e3a5f" }}>
                      {activeStudent.learningStyle || "Belum Dipetakan"}
                    </p>
                  </div>
                  <div
                    className="p-3 rounded border"
                    style={{ borderColor: "var(--card-border)", background: "#f9fafb" }}
                  >
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center"
                      style={{ color: "var(--muted-light)" }}
                    >
                      <ClipboardList className="w-3 h-3 mr-1" /> Total Sesi BK
                    </p>
                    <p className="font-bold text-sm" style={{ color: "var(--foreground)" }}>
                      {studentReports.length} Laporan
                    </p>
                  </div>
                  <div
                    className="p-3 rounded border"
                    style={{ borderColor: "var(--card-border)", background: "#f9fafb" }}
                  >
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center"
                      style={{ color: "var(--muted-light)" }}
                    >
                      <Phone className="w-3 h-3 mr-1" /> Kontak Wali Murid
                    </p>
                    <p className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
                      {activeStudent.parentPhone || "—"}
                    </p>
                  </div>
                </div>

                {/* Minat & Target Karir */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded border" style={{ borderColor: "var(--card-border)" }}>
                    <h4
                      className="text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center"
                      style={{ color: "var(--muted-light)" }}
                    >
                      <UserIcon className="w-3 h-3 mr-1" style={{ color: "#1e3a5f" }} /> Minat &amp; Bakat
                    </h4>
                    <p className="leading-relaxed" style={{ color: "var(--foreground)" }}>
                      {activeStudent.interests || "Belum ada catatan minat & bakat."}
                    </p>
                  </div>
                  <div className="p-3.5 rounded border" style={{ borderColor: "var(--card-border)" }}>
                    <h4
                      className="text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center"
                      style={{ color: "var(--muted-light)" }}
                    >
                      <Compass className="w-3 h-3 mr-1" style={{ color: "#1e3a5f" }} /> Rencana Studi / Karir
                    </h4>
                    <p className="leading-relaxed font-medium" style={{ color: "#1e3a5f" }}>
                      {activeStudent.careerGoal || "Belum ditentukan."}
                    </p>
                  </div>
                </div>

                {/* Catatan Karakter & Prestasi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded border" style={{ borderColor: "var(--card-border)" }}>
                    <h4
                      className="text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center"
                      style={{ color: "var(--muted-light)" }}
                    >
                      <FileText className="w-3 h-3 mr-1" style={{ color: "#1e3a5f" }} /> Catatan Kepribadian &amp; Karakter
                    </h4>
                    <p className="leading-relaxed" style={{ color: "var(--foreground)" }}>
                      {activeStudent.personalityNotes || "Belum ada catatan observasi karakter."}
                    </p>
                  </div>
                  <div className="p-3.5 rounded border" style={{ borderColor: "var(--card-border)" }}>
                    <h4
                      className="text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center"
                      style={{ color: "var(--muted-light)" }}
                    >
                      <Award className="w-3 h-3 mr-1" style={{ color: "#b8860b" }} /> Prestasi &amp; Ekstrakurikuler
                    </h4>
                    <p className="leading-relaxed" style={{ color: "var(--foreground)" }}>
                      {activeStudent.achievements || "Belum ada catatan prestasi."}
                    </p>
                  </div>
                </div>

                {/* Riwayat Konseling Terintegrasi */}
                <div>
                  <h4
                    className="text-[10px] font-bold uppercase tracking-widest mb-2"
                    style={{ color: "var(--muted-light)" }}
                  >
                    Riwayat Sesi Konseling ({studentReports.length})
                  </h4>
                  {studentReports.length > 0 ? (
                    <div
                      className="rounded border divide-y"
                      style={{ borderColor: "var(--card-border)" }}
                    >
                      {studentReports.map((rep) => {
                        const ls = levelStyle[rep.problemLevel] || levelStyle.RINGAN;
                        return (
                          <div
                            key={rep.id}
                            onClick={() => onSelectReport(rep)}
                            className="p-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
                            style={{ borderColor: "var(--card-border)" }}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] font-semibold" style={{ color: "#1e3a5f" }}>
                                  {rep.counselingDate}
                                </span>
                                <span
                                  className="px-1.5 py-0.5 rounded text-[9px] font-bold"
                                  style={{ background: ls.bg, color: ls.color }}
                                >
                                  {rep.problemLevel}
                                </span>
                                <span className="font-semibold truncate" style={{ color: "var(--foreground)" }}>
                                  {rep.aspect} — {rep.behaviorItem}
                                </span>
                              </div>
                              <p className="text-[11px] truncate mt-0.5" style={{ color: "var(--muted)" }}>
                                Tindakan: {rep.action} &middot; Konselor: {rep.counselorName}
                              </p>
                            </div>
                            <span className="text-[11px] font-semibold shrink-0" style={{ color: "#1e3a5f" }}>
                              Lihat →
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      className="p-4 rounded border text-center text-xs"
                      style={{
                        borderColor: "var(--card-border)",
                        background: "var(--surface)",
                        color: "var(--muted-light)",
                      }}
                    >
                      Belum ada riwayat laporan konseling untuk siswa ini.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div
              className="p-8 rounded border text-center text-xs"
              style={{
                background: "var(--card)",
                borderColor: "var(--card-border)",
                color: "var(--muted-light)",
              }}
            >
              Pilih siswa untuk melihat Individual Profiling Record.
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Student Profiling Modal */}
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
                {isCreatingNew ? "Tambah Profil Siswa Baru" : `Edit Profil: ${activeStudent?.fullName}`}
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
                    NIS *
                  </label>
                  <input
                    type="text"
                    value={formNis}
                    onChange={(e) => setFormNis(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded border text-sm outline-none"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                    Nama Lengkap Siswa *
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    placeholder="Nama lengkap siswa"
                    className="w-full px-3 py-2 rounded border text-sm outline-none"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                    Gaya Belajar
                  </label>
                  <select
                    value={formLearningStyle}
                    onChange={(e) => setFormLearningStyle(e.target.value as Student["learningStyle"])}
                    className="w-full px-3 py-2.5 rounded border text-sm outline-none bg-white"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  >
                    <option value="Visual">Visual</option>
                    <option value="Auditori">Auditori</option>
                    <option value="Kinestetik">Kinestetik</option>
                    <option value="Campuran">Campuran</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                    No. HP Wali Murid
                  </label>
                  <input
                    type="text"
                    value={formParentPhone}
                    onChange={(e) => setFormParentPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3 py-2 rounded border text-sm outline-none"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                  Minat &amp; Bakat
                </label>
                <input
                  type="text"
                  value={formInterests}
                  onChange={(e) => setFormInterests(e.target.value)}
                  placeholder="Contoh: Bioteknologi, Debat Bahasa Inggris, Futsal"
                  className="w-full px-3 py-2 rounded border text-sm outline-none"
                  style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                  Rencana Studi Lanjut / Target Karir
                </label>
                <input
                  type="text"
                  value={formCareerGoal}
                  onChange={(e) => setFormCareerGoal(e.target.value)}
                  placeholder="Contoh: ITB — Teknik Informatika / Study Abroad"
                  className="w-full px-3 py-2 rounded border text-sm outline-none"
                  style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                  Catatan Kepribadian &amp; Observasi BK
                </label>
                <textarea
                  rows={3}
                  value={formPersonalityNotes}
                  onChange={(e) => setFormPersonalityNotes(e.target.value)}
                  placeholder="Karakter, kekuatan, atau hal yang perlu didampingi..."
                  className="w-full px-3 py-2 rounded border text-sm outline-none"
                  style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
                  Prestasi / Ekstrakurikuler
                </label>
                <input
                  type="text"
                  value={formAchievements}
                  onChange={(e) => setFormAchievements(e.target.value)}
                  placeholder="Contoh: Juara 1 Lomba Karya Ilmiah 2025"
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
