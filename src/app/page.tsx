"use client";

import React, { useState, useEffect, useCallback } from "react";
import { CounselingReport, AppNotification, DropdownOptions, User, Student, AlumniRecord } from "@/types";
import { INITIAL_DROPDOWN_OPTIONS } from "@/lib/mock-data";
import { LoginPage } from "@/components/auth/LoginPage";
import { Navbar } from "@/components/layout/Navbar";
import { CounselingTable } from "@/components/counseling/CounselingTable";
import { CounselingForm } from "@/components/counseling/CounselingForm";
import { DetailModal } from "@/components/counseling/DetailModal";
import { IndividualProfilingView } from "@/components/profiling/IndividualProfilingView";
import { AlumniDatabaseView } from "@/components/alumni/AlumniDatabaseView";
import { ClipboardList, Users, GraduationCap, ArrowRight, CheckCircle, AlertCircle } from "lucide-react";

interface PortalDataPayload {
  user: User | null;
  students?: Student[];
  reports?: CounselingReport[];
  notifications?: AppNotification[];
  dropdownOptions?: DropdownOptions;
  alumni?: AlumniRecord[];
}

export default function HomePage() {
  // Auth & Loading State
  const [isInitializing, setIsInitializing] = useState(true);
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

  // Navigation
  const [currentView, setCurrentView] = useState<
    "PORTAL_HUB" | "COUNSELING_VIEW" | "COUNSELING_FORM" | "PROFILING_VIEW" | "ALUMNI_VIEW"
  >("PORTAL_HUB");

  // Data (synced with Supabase PostgreSQL)
  const [students, setStudents] = useState<Student[]>([]);
  const [alumni, setAlumni] = useState<AlumniRecord[]>([]);
  const [reports, setReports] = useState<CounselingReport[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [dropdownOptions, setDropdownOptions] = useState<DropdownOptions>(INITIAL_DROPDOWN_OPTIONS);
  const [selectedReport, setSelectedReport] = useState<CounselingReport | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastError, setToastError] = useState<string | null>(null);
  const [editingReport, setEditingReport] = useState<CounselingReport | null>(null);

  const showToast = useCallback((msg: string, isError = false) => {
    if (isError) {
      setToastError(msg);
      setTimeout(() => setToastError(null), 4000);
    } else {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 4000);
    }
  }, []);

  const applyPortalData = useCallback((data: PortalDataPayload) => {
    if (!data.user) {
      setLoggedInUser(null);
      return;
    }
    setLoggedInUser(data.user);
    if (data.students) setStudents(data.students);
    if (data.reports) setReports(data.reports);
    if (data.notifications) setNotifications(data.notifications);
    if (data.dropdownOptions) setDropdownOptions(data.dropdownOptions);
    if (data.alumni) setAlumni(data.alumni);
  }, []);

  // Load initial session & seed DB on mount
  useEffect(() => {
    let active = true;
    fetch("/api/bootstrap")
      .then((res) => res.json() as Promise<PortalDataPayload>)
      .then((data) => {
        if (!active) return;
        applyPortalData(data);
      })
      .catch(() => {
        // Leave loggedOut state cleanly
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });
    return () => {
      active = false;
    };
  }, [applyPortalData]);

  // === INITIAL LOADING ===
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--background)" }}>
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-[#1e3a5f] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium" style={{ color: "var(--muted)" }}>
            Menghubungkan ke database sekolah...
          </p>
        </div>
      </div>
    );
  }

  // === LOGIN ===
  if (!loggedInUser) {
    return (
      <LoginPage
        onLoginSuccess={(data) => {
          applyPortalData(data as unknown as PortalDataPayload);
          setCurrentView("PORTAL_HUB");
        }}
      />
    );
  }

  const activeRole = loggedInUser.role;

  // Handle Add New Dynamic Option
  const handleAddNewOption = async (category: keyof DropdownOptions, newValue: string) => {
    const trimmed = newValue.trim();
    if (!trimmed) return;

    setDropdownOptions((prev) => {
      const list = prev[category] as string[];
      if (!list.includes(trimmed)) return { ...prev, [category]: [...list, trimmed] };
      return prev;
    });

    try {
      await fetch("/api/options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, value: trimmed }),
      });
    } catch {
      // ignore offline error
    }
  };

  // Handle local optimistic student state (real insert happens in POST /api/reports or /api/students)
  const handleAddNewStudentLocal = (newStudent: Student) => {
    setStudents((prev) => {
      const exists = prev.some((s) => s.fullName.toLowerCase() === newStudent.fullName.toLowerCase());
      return exists ? prev : [...prev, newStudent];
    });
    handleAddNewOption("classes", newStudent.className);
    handleAddNewOption("homeroomTeachers", newStudent.homeroomTeacher);
  };

  // Handle Submit Report (Create or Edit -> Supabase)
  const handleSubmitReport = async (submittedReport: CounselingReport) => {
    try {
      if (editingReport) {
        const res = await fetch(`/api/reports/${editingReport.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(submittedReport),
        });
        const json = (await res.json()) as {
          error?: string;
          report: CounselingReport;
          createdStudent?: Student | null;
        };
        if (!res.ok) {
          showToast(json.error || "Gagal memperbarui laporan.", true);
          return;
        }
        setReports((prev) => prev.map((r) => (r.id === json.report.id ? json.report : r)));
        if (json.createdStudent) {
          const createdSt = json.createdStudent;
          setStudents((prev) => [
            ...prev.filter((s) => s.fullName.toLowerCase() !== createdSt.fullName.toLowerCase()),
            createdSt,
          ]);
        }
        setEditingReport(null);
        setCurrentView("COUNSELING_VIEW");
        showToast(`Laporan ${json.report.reportNumber} berhasil diperbarui.`);
        return;
      }

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submittedReport),
      });
      const json = (await res.json()) as {
        error?: string;
        report: CounselingReport;
        createdStudent?: Student | null;
        notifications?: AppNotification[];
      };
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan laporan.", true);
        return;
      }

      setReports((prev) => [json.report, ...prev]);
      if (json.createdStudent) {
        const createdSt = json.createdStudent;
        setStudents((prev) => [
          ...prev.filter((s) => s.fullName.toLowerCase() !== createdSt.fullName.toLowerCase()),
          createdSt,
        ]);
      }
      if (Array.isArray(json.notifications) && json.notifications.length > 0) {
        const createdNotifs = json.notifications;
        setNotifications((prev) => [...createdNotifs, ...prev]);
      }
      setCurrentView("COUNSELING_VIEW");
      showToast(`Laporan ${json.report.reportNumber} berhasil disimpan ke Supabase.`);
    } catch {
      showToast("Gagal terhubung ke server.", true);
    }
  };

  // Menu items for Portal Hub
  const menuItems = [
    {
      key: "counseling",
      icon: ClipboardList,
      title: "Report Counseling",
      desc: "Pencatatan jurnal konseling, BAP kasus, indikator perilaku siswa, dan tindakan sekolah.",
      active: true,
      onClick: () => setCurrentView("COUNSELING_VIEW"),
    },
    {
      key: "profiling",
      icon: Users,
      title: "Individual Profiling Record",
      desc: "Rekam profil siswa, gaya belajar, minat bakat, target karir, dan riwayat bimbingan.",
      active: true,
      onClick: () => setCurrentView("PROFILING_VIEW"),
    },
    {
      key: "alumni",
      icon: GraduationCap,
      title: "Database Alumni",
      desc: "Rekam jejak lulusan, sebaran perguruan tinggi (PTN/PTS/LN), kedinasan, dan karir alumni.",
      active: true,
      onClick: () => setCurrentView("ALUMNI_VIEW"),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--background)" }}>
      <Navbar
        currentUser={loggedInUser}
        notifications={notifications}
        onMarkNotificationAsRead={async (id) => {
          setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
          try {
            await fetch(`/api/notifications/${id}`, { method: "PATCH" });
          } catch {
            // ignore
          }
        }}
        onSelectReportFromNotification={(rid) => {
          const rep = reports.find((r) => r.id === rid);
          if (rep) {
            setSelectedReport(rep);
            setCurrentView("COUNSELING_VIEW");
          }
        }}
        onLogout={async () => {
          try {
            await fetch("/api/auth/logout", { method: "POST" });
          } catch {
            // ignore
          }
          setLoggedInUser(null);
          setCurrentView("PORTAL_HUB");
        }}
      />

      {/* Toast */}
      {toastMessage && (
        <div className="text-xs font-medium px-4 py-2.5 flex items-center justify-center space-x-2 text-white" style={{ background: "#2d5a3f" }}>
          <CheckCircle className="w-3.5 h-3.5" /><span>{toastMessage}</span>
        </div>
      )}
      {toastError && (
        <div className="text-xs font-medium px-4 py-2.5 flex items-center justify-center space-x-2 text-white" style={{ background: "#b93a3a" }}>
          <AlertCircle className="w-3.5 h-3.5" /><span>{toastError}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* PORTAL HUB */}
        {currentView === "PORTAL_HUB" && (
          <div className="space-y-8">
            {/* Welcome */}
            <div className="p-6 sm:p-8 rounded-lg border" style={{ background: "var(--card)", borderColor: "var(--card-border)" }}>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "var(--muted-light)" }}>
                {activeRole === "BK" ? "Guru Bimbingan Konseling" : activeRole === "BOD" ? "Pimpinan Sekolah / BOD" : "Orang Tua / Wali Murid"}
              </p>
              <h1 className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                Selamat Datang, {loggedInUser.fullName}
              </h1>
              <p className="text-xs mt-1.5 max-w-xl leading-relaxed" style={{ color: "var(--muted)" }}>
                {activeRole === "BK" && "Anda memiliki akses penuh untuk mengisi jurnal bimbingan, menambah klasifikasi masalah, dan mengelola laporan konseling siswa."}
                {activeRole === "BOD" && "Anda dapat memantau rekapitulasi kedisiplinan dan kasus bimbingan konseling seluruh siswa se-sekolah."}
                {activeRole === "WALI_MURID" && "Anda dapat memantau seluruh riwayat bimbingan dan catatan konselor untuk anak Anda secara transparan."}
              </p>
            </div>

            {/* Menu Grid */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>Modul Sistem</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.key}
                      onClick={item.active ? item.onClick : undefined}
                      className="p-5 rounded-lg border transition-all"
                      style={{
                        background: "var(--card)",
                        borderColor: item.active ? "#1e3a5f" : "var(--card-border)",
                        opacity: item.active ? 1 : 0.5,
                        cursor: item.active ? "pointer" : "default",
                      }}
                      onMouseEnter={(e) => { if (item.active) e.currentTarget.style.borderColor = "#2a4f7f"; }}
                      onMouseLeave={(e) => { if (item.active) e.currentTarget.style.borderColor = "#1e3a5f"; }}
                    >
                      <div className="w-10 h-10 rounded flex items-center justify-center mb-3" style={{ background: item.active ? "#e8edf4" : "var(--surface)" }}>
                        <Icon className="w-5 h-5" style={{ color: item.active ? "#1e3a5f" : "var(--muted-light)" }} />
                      </div>
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-sm font-bold" style={{ color: "var(--foreground)" }}>{item.title}</h3>
                        {item.active ? (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded" style={{ background: "#dff0e5", color: "#2d5a3f" }}>Aktif</span>
                        ) : (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded" style={{ background: "var(--surface)", color: "var(--muted-light)" }}>Segera</span>
                        )}
                      </div>
                      <p className="text-[11px] leading-relaxed mb-3" style={{ color: "var(--muted)" }}>{item.desc}</p>
                      {item.active && (
                        <span className="text-[11px] font-semibold flex items-center" style={{ color: "#1e3a5f" }}>
                          Buka Modul <ArrowRight className="w-3 h-3 ml-1" />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* COUNSELING TABLE VIEW */}
        {currentView === "COUNSELING_VIEW" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: "var(--card-border)" }}>
              <button type="button" onClick={() => setCurrentView("PORTAL_HUB")} className="text-xs font-medium" style={{ color: "var(--muted)" }}>← Menu Utama</button>
              <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded" style={{ background: "#e8edf4", color: "#1e3a5f" }}>Report Counseling</span>
            </div>
            <CounselingTable
              reports={reports}
              userRole={activeRole}
              onOpenNewForm={() => {
                setEditingReport(null);
                setCurrentView("COUNSELING_FORM");
              }}
              onSelectReport={(rep) => setSelectedReport(rep)}
              onEditReport={(rep) => {
                setEditingReport(rep);
                setCurrentView("COUNSELING_FORM");
              }}
              onDeleteReport={async (reportId) => {
                try {
                  const res = await fetch(`/api/reports/${reportId}`, { method: "DELETE" });
                  if (!res.ok) {
                    showToast("Gagal menghapus laporan.", true);
                    return;
                  }
                  setReports((prev) => prev.filter((r) => r.id !== reportId));
                  showToast("Laporan berhasil dihapus.");
                } catch {
                  showToast("Gagal terhubung ke server.", true);
                }
              }}
            />
          </div>
        )}

        {/* FORM INPUT */}
        {currentView === "COUNSELING_FORM" && activeRole === "BK" && (
          <CounselingForm
            students={students}
            currentUser={loggedInUser}
            options={dropdownOptions}
            initialData={editingReport}
            onAddNewOption={handleAddNewOption}
            onAddNewStudent={handleAddNewStudentLocal}
            onSubmitReport={handleSubmitReport}
            onCancel={() => {
              setEditingReport(null);
              setCurrentView("COUNSELING_VIEW");
            }}
          />
        )}

        {/* INDIVIDUAL PROFILING RECORD */}
        {currentView === "PROFILING_VIEW" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: "var(--card-border)" }}>
              <button type="button" onClick={() => setCurrentView("PORTAL_HUB")} className="text-xs font-medium" style={{ color: "var(--muted)" }}>← Menu Utama</button>
              <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded" style={{ background: "#e8edf4", color: "#1e3a5f" }}>Individual Profiling Record</span>
            </div>
            <IndividualProfilingView
              students={students}
              reports={reports}
              userRole={activeRole}
              options={dropdownOptions}
              onAddNewOption={handleAddNewOption}
              onSaveStudent={async (saved, isNew) => {
                try {
                  const res = await fetch(
                    isNew ? "/api/students" : `/api/students/${saved.id}`,
                    {
                      method: isNew ? "POST" : "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(saved),
                    }
                  );
                  const json = (await res.json()) as {
                    error?: string;
                    student: Student;
                  };
                  if (!res.ok) {
                    showToast(json.error || "Gagal menyimpan profil siswa.", true);
                    return null;
                  }
                  if (isNew) {
                    setStudents((prev) => [...prev, json.student]);
                    showToast(`Profil siswa ${json.student.fullName} berhasil ditambahkan.`);
                  } else {
                    setStudents((prev) =>
                      prev.map((s) => (s.id === json.student.id ? json.student : s))
                    );
                    showToast(`Profil siswa ${json.student.fullName} berhasil diperbarui.`);
                  }
                  handleAddNewOption("classes", json.student.className);
                  handleAddNewOption("homeroomTeachers", json.student.homeroomTeacher);
                  return json.student as Student;
                } catch {
                  showToast("Gagal terhubung ke server.", true);
                  return null;
                }
              }}
              onSelectReport={(rep) => setSelectedReport(rep)}
            />
          </div>
        )}

        {/* DATABASE ALUMNI */}
        {currentView === "ALUMNI_VIEW" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: "var(--card-border)" }}>
              <button type="button" onClick={() => setCurrentView("PORTAL_HUB")} className="text-xs font-medium" style={{ color: "var(--muted)" }}>← Menu Utama</button>
              <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded" style={{ background: "#e8edf4", color: "#1e3a5f" }}>Database Alumni</span>
            </div>
            <AlumniDatabaseView
              alumni={alumni}
              userRole={activeRole}
              options={dropdownOptions}
              onAddNewOption={handleAddNewOption}
              onSaveAlumni={async (record, isNew) => {
                try {
                  const res = await fetch(
                    isNew ? "/api/alumni" : `/api/alumni/${record.id}`,
                    {
                      method: isNew ? "POST" : "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(record),
                    }
                  );
                  const json = (await res.json()) as {
                    error?: string;
                    alumni: AlumniRecord;
                  };
                  if (!res.ok) {
                    showToast(json.error || "Gagal menyimpan data alumni.", true);
                    return;
                  }
                  if (isNew) {
                    setAlumni((prev) => [json.alumni, ...prev]);
                    showToast(`Data alumni ${json.alumni.fullName} berhasil ditambahkan.`);
                  } else {
                    setAlumni((prev) =>
                      prev.map((a) => (a.id === json.alumni.id ? json.alumni : a))
                    );
                    showToast(`Data alumni ${json.alumni.fullName} berhasil diperbarui.`);
                  }
                  handleAddNewOption("classes", json.alumni.lastClass);
                } catch {
                  showToast("Gagal terhubung ke server.", true);
                }
              }}
              onDeleteAlumni={async (id) => {
                try {
                  const res = await fetch(`/api/alumni/${id}`, { method: "DELETE" });
                  if (!res.ok) {
                    showToast("Gagal menghapus data alumni.", true);
                    return;
                  }
                  setAlumni((prev) => prev.filter((a) => a.id !== id));
                  showToast("Data alumni berhasil dihapus.");
                } catch {
                  showToast("Gagal terhubung ke server.", true);
                }
              }}
            />
          </div>
        )}
      </main>

      <DetailModal report={selectedReport} onClose={() => setSelectedReport(null)} />

      {/* Footer */}
      <footer className="border-t py-4 px-6 text-center" style={{ borderColor: "var(--card-border)" }}>
        <p className="text-[10px] font-medium" style={{ color: "var(--muted-light)" }}>
          &copy; 2026 BK-Connect &middot; School Management System &middot; All Rights Reserved
        </p>
      </footer>
    </div>
  );
}
