"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  AlumniRecord,
  AppNotification,
  CaseConferenceRecord,
  CounselingReport,
  DropdownOptions,
  HomeVisitReport,
  Student,
  User,
} from "@/types";
import { INITIAL_DROPDOWN_OPTIONS } from "@/lib/mock-data";
import { isLegacyOrInvalidClass } from "@/lib/taxonomy";
import { LoginPage } from "@/components/auth/LoginPage";
import { Sidebar, AppView } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { CounselingTable } from "@/components/counseling/CounselingTable";
import { CounselingForm } from "@/components/counseling/CounselingForm";
import { DetailModal } from "@/components/counseling/DetailModal";
import { IndividualProfilingView } from "@/components/profiling/IndividualProfilingView";
import { AlumniDatabaseView } from "@/components/alumni/AlumniDatabaseView";
import { CounselingAnalyticsView } from "@/components/analytics/CounselingAnalyticsView";
import { ProgramRplView } from "@/components/rpl/ProgramRplView";
import { CheckCircle, AlertCircle } from "lucide-react";

interface PortalDataPayload {
  user: User | null;
  students?: Student[];
  reports?: CounselingReport[];
  notifications?: AppNotification[];
  dropdownOptions?: DropdownOptions;
  alumni?: AlumniRecord[];
  caseConferences?: CaseConferenceRecord[];
  homeVisits?: HomeVisitReport[];
}

export default function HomePage() {
  const [isInitializing, setIsInitializing] = useState(true);
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

  // Navigation & Sneat Layout Shell
  const [currentView, setCurrentView] = useState<AppView>("DASHBOARD");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");

  // Data
  const [students, setStudents] = useState<Student[]>([]);
  const [alumni, setAlumni] = useState<AlumniRecord[]>([]);
  const [reports, setReports] = useState<CounselingReport[]>([]);
  const [caseConferences, setCaseConferences] = useState<CaseConferenceRecord[]>([]);
  const [homeVisits, setHomeVisits] = useState<HomeVisitReport[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [dropdownOptions, setDropdownOptions] = useState<DropdownOptions>(INITIAL_DROPDOWN_OPTIONS);
  const [selectedReport, setSelectedReport] = useState<CounselingReport | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastError, setToastError] = useState<string | null>(null);
  const [editingReport, setEditingReport] = useState<CounselingReport | null>(null);
  const [isRefreshingData, setIsRefreshingData] = useState(false);
  const lastSyncAtRef = useRef<number>(0);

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
    if (data.caseConferences) setCaseConferences(data.caseConferences);
    if (data.homeVisits) setHomeVisits(data.homeVisits);
  }, []);

  const refreshPortalData = useCallback(
    async (silent = true) => {
      if (!silent) setIsRefreshingData(true);
      try {
        const res = await fetch(`/api/bootstrap?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (!silent) showToast("Gagal menyinkronkan data terbaru.", true);
          return;
        }
        const data = (await res.json()) as PortalDataPayload;
        applyPortalData(data);
        lastSyncAtRef.current = Date.now();
        if (!silent) {
          showToast("Data terbaru berhasil disinkronkan dari database.");
        }
      } catch {
        if (!silent) showToast("Gagal menyinkronkan data terbaru.", true);
      } finally {
        if (!silent) setIsRefreshingData(false);
      }
    },
    [applyPortalData, showToast]
  );

  useEffect(() => {
    let active = true;
    fetch(`/api/bootstrap?t=${Date.now()}`, { cache: "no-store" })
      .then((res) => res.json() as Promise<PortalDataPayload>)
      .then((data) => {
        if (!active) return;
        applyPortalData(data);
        lastSyncAtRef.current = Date.now();
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsInitializing(false);
      });
    return () => {
      active = false;
    };
  }, [applyPortalData]);

  useEffect(() => {
    if (!loggedInUser) return;
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "hidden") return;
      if (Date.now() - lastSyncAtRef.current > 20_000) {
        void refreshPortalData(true);
      }
    };
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    return () => {
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [loggedInUser, refreshPortalData]);

  // === INITIAL LOADING ===
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f9]">
        <div className="sneat-card px-8 py-6 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-[#696cff] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium" style={{ color: "#697a8d" }}>
            Memuat sistem Student Advisor Center...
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
          setCurrentView("DASHBOARD");
        }}
      />
    );
  }

  const activeRole = loggedInUser.role;
  const monitoringCount = reports.filter((r) => r.status === "MONITORING").length;

  const handleAddNewOption = async (category: keyof DropdownOptions, newValue: string) => {
    const trimmed = newValue.trim();
    if (!trimmed) return;
    if (category === "classes" && isLegacyOrInvalidClass(trimmed)) return;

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
    } catch {}
  };

  const handleAddNewStudentLocal = (newStudent: Student) => {
    setStudents((prev) => {
      const exists = prev.some((s) => s.fullName.toLowerCase() === newStudent.fullName.toLowerCase());
      return exists ? prev : [...prev, newStudent];
    });
    handleAddNewOption("classes", newStudent.className);
    handleAddNewOption("homeroomTeachers", newStudent.homeroomTeacher);
  };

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
      showToast(`Laporan ${json.report.reportNumber} berhasil disimpan.`);
    } catch {
      showToast("Gagal terhubung ke server.", true);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    setLoggedInUser(null);
    setCurrentView("DASHBOARD");
  };

  // Global navbar search filter applied nicely on current lists
  const q = globalSearch.trim().toLowerCase();
  const searchedReports = q
    ? reports.filter(
        (r) =>
          r.studentName.toLowerCase().includes(q) ||
          r.className.toLowerCase().includes(q) ||
          r.aspect.toLowerCase().includes(q) ||
          r.indicator.toLowerCase().includes(q) ||
          r.action.toLowerCase().includes(q)
      )
    : reports;
  const searchedStudents = q
    ? students.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.className.toLowerCase().includes(q) ||
          s.nis.toLowerCase().includes(q)
      )
    : students;
  const searchedAlumni = q
    ? alumni.filter(
        (a) =>
          a.fullName.toLowerCase().includes(q) ||
          a.institution.toLowerCase().includes(q) ||
          a.majorOrRole.toLowerCase().includes(q)
      )
    : alumni;

  return (
    <div className="min-h-screen flex bg-[#f5f5f9]">
      {/* Fixed Left Vertical Sidebar (Sneat Admin Shell) */}
      <Sidebar
        activeView={currentView}
        userRole={activeRole}
        monitoringCount={monitoringCount}
        isCollapsed={sidebarCollapsed}
        isMobileOpen={mobileMenuOpen}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={(view) => {
          if (view === "COUNSELING_FORM") setEditingReport(null);
          setCurrentView(view);
        }}
        onLogout={handleLogout}
      />

      {/* Right Main Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 print:!pl-0 ${
          sidebarCollapsed ? "lg:pl-[78px]" : "lg:pl-[260px]"
        }`}
      >
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-3 pb-8 flex-1 flex flex-col">
          {/* Floating Detached Navbar */}
          <div className="print:hidden">
            <Navbar
            currentUser={loggedInUser}
            notifications={notifications}
            searchQuery={globalSearch}
            onSearchChange={setGlobalSearch}
            onToggleMobileMenu={() => setMobileMenuOpen(true)}
            onMarkNotificationAsRead={async (id) => {
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
              );
              try {
                await fetch(`/api/notifications/${id}`, { method: "PATCH" });
              } catch {}
            }}
            onSelectReportFromNotification={(rid) => {
              const rep = reports.find((r) => r.id === rid);
              if (rep) {
                setSelectedReport(rep);
                setCurrentView("COUNSELING_VIEW");
              }
            }}
            onLogout={handleLogout}
          />
          </div>

          {/* Floating Toast Feedback */}
          {toastMessage && (
            <div className="mt-4 px-4 py-3 rounded-lg bg-label-success text-xs font-semibold flex items-center space-x-2 shadow-sm">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}
          {toastError && (
            <div className="mt-4 px-4 py-3 rounded-lg bg-label-danger text-xs font-semibold flex items-center space-x-2 shadow-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{toastError}</span>
            </div>
          )}

          {/* Main Content Wrapper */}
          <main className="flex-1 pt-6">
            {currentView === "DASHBOARD" && (
              <DashboardOverview
                currentUser={loggedInUser}
                students={searchedStudents}
                reports={searchedReports}
                alumni={searchedAlumni}
                onNavigateCounseling={() => setCurrentView("COUNSELING_VIEW")}
                onNavigateRecap={() => setCurrentView("COUNSELING_RECAP")}
                onNavigateNewReport={() => {
                  setEditingReport(null);
                  setCurrentView("COUNSELING_FORM");
                }}
                onNavigateProfiling={() => setCurrentView("PROFILING_VIEW")}
                onNavigateAlumni={() => setCurrentView("ALUMNI_VIEW")}
                onSelectReport={(rep) => setSelectedReport(rep)}
              />
            )}

            {currentView === "COUNSELING_RECAP" && activeRole !== "WALI_MURID" && (
              <CounselingAnalyticsView
                reports={searchedReports}
                students={students}
              />
            )}

            {currentView === "COUNSELING_VIEW" && (
              <CounselingTable
                reports={searchedReports}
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
            )}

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

            {currentView === "PROFILING_VIEW" && (
              <IndividualProfilingView
                students={searchedStudents}
                reports={reports}
                caseConferences={
                  q
                    ? caseConferences.filter(
                        (cc) =>
                          cc.recordNumber.toLowerCase().includes(q) ||
                          cc.studentNames.toLowerCase().includes(q) ||
                          cc.classesInvolved.toLowerCase().includes(q)
                      )
                    : caseConferences
                }
                homeVisits={
                  q
                    ? homeVisits.filter(
                        (hv) =>
                          hv.visitNumber.toLowerCase().includes(q) ||
                          hv.studentName.toLowerCase().includes(q) ||
                          hv.parentName.toLowerCase().includes(q)
                      )
                    : homeVisits
                }
                userRole={activeRole}
                defaultCounselorName={loggedInUser.fullName}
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
                onSaveCaseConference={async (payload, isNew) => {
                  try {
                    const res = await fetch(
                      isNew
                        ? "/api/case-conferences"
                        : `/api/case-conferences/${payload.id}`,
                      {
                        method: isNew ? "POST" : "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload),
                      }
                    );
                    const json = (await res.json()) as {
                      error?: string;
                      caseConference?: CaseConferenceRecord;
                    };
                    if (!res.ok || !json.caseConference) {
                      showToast(json.error || "Gagal menyimpan berita acara rapat.", true);
                      return false;
                    }
                    const saved = json.caseConference;
                    if (isNew) {
                      setCaseConferences((prev) => [saved, ...prev]);
                      showToast(`Berita acara ${saved.recordNumber} berhasil ditambahkan.`);
                    } else {
                      setCaseConferences((prev) =>
                        prev.map((c) => (c.id === saved.id ? saved : c))
                      );
                      showToast(`Berita acara ${saved.recordNumber} berhasil diperbarui.`);
                    }
                    return true;
                  } catch {
                    showToast("Gagal terhubung ke server.", true);
                    return false;
                  }
                }}
                onDeleteCaseConference={async (id) => {
                  try {
                    const res = await fetch(`/api/case-conferences/${id}`, {
                      method: "DELETE",
                    });
                    if (!res.ok) {
                      showToast("Gagal menghapus berita acara rapat.", true);
                      return;
                    }
                    setCaseConferences((prev) => prev.filter((c) => c.id !== id));
                    showToast("Berita acara rapat berhasil dihapus.");
                  } catch {
                    showToast("Gagal terhubung ke server.", true);
                  }
                }}
                onSaveHomeVisit={async (payload, isNew) => {
                  try {
                    const res = await fetch(
                      isNew ? "/api/home-visits" : `/api/home-visits/${payload.id}`,
                      {
                        method: isNew ? "POST" : "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload),
                      }
                    );
                    const json = (await res.json()) as {
                      error?: string;
                      homeVisit?: HomeVisitReport;
                    };
                    if (!res.ok || !json.homeVisit) {
                      showToast(json.error || "Gagal menyimpan laporan home visit.", true);
                      return false;
                    }
                    const saved = json.homeVisit;
                    if (isNew) {
                      setHomeVisits((prev) => [saved, ...prev]);
                      showToast(`Laporan Home Visit ${saved.visitNumber} berhasil ditambahkan.`);
                    } else {
                      setHomeVisits((prev) =>
                        prev.map((h) => (h.id === saved.id ? saved : h))
                      );
                      showToast(`Laporan Home Visit ${saved.visitNumber} berhasil diperbarui.`);
                    }
                    return true;
                  } catch {
                    showToast("Gagal terhubung ke server.", true);
                    return false;
                  }
                }}
                onDeleteHomeVisit={async (id) => {
                  try {
                    const res = await fetch(`/api/home-visits/${id}`, {
                      method: "DELETE",
                    });
                    if (!res.ok) {
                      showToast("Gagal menghapus laporan home visit.", true);
                      return;
                    }
                    setHomeVisits((prev) => prev.filter((h) => h.id !== id));
                    showToast("Laporan Home Visit berhasil dihapus.");
                  } catch {
                    showToast("Gagal terhubung ke server.", true);
                  }
                }}
              />
            )}

            {currentView === "ALUMNI_VIEW" && (
              <AlumniDatabaseView
                alumni={searchedAlumni}
                userRole={activeRole}
                options={dropdownOptions}
                onAddNewOption={handleAddNewOption}
                onRefreshData={() => void refreshPortalData(false)}
                isRefreshing={isRefreshingData}
                onSaveAlumni={async (record, isNew) => {
                  try {
                    const res = await fetch(
                      isNew ? "/api/alumni" : `/api/alumni/${record.id}`,
                      {
                        method: isNew ? "POST" : "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(record),
                        cache: "no-store",
                      }
                    );
                    const json = (await res.json()) as {
                      error?: string;
                      alumni: AlumniRecord;
                    };
                    if (!res.ok) {
                      showToast(json.error || "Gagal menyimpan data alumni.", true);
                      return null;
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
                    void refreshPortalData(true);
                    return json.alumni;
                  } catch {
                    showToast("Gagal terhubung ke server.", true);
                    return null;
                  }
                }}
                onBulkImportAlumni={async (records, skipDuplicates = true) => {
                  try {
                    const res = await fetch("/api/alumni/bulk", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ records, skipDuplicates }),
                      cache: "no-store",
                    });
                    const json = (await res.json()) as {
                      error?: string;
                      alumni?: AlumniRecord[];
                      count?: number;
                      skippedDuplicates?: number;
                    };
                    if (!res.ok || !json.alumni) {
                      showToast(json.error || "Gagal mengimpor CSV alumni.", true);
                      return false;
                    }
                    const imported = json.alumni;
                    if (imported.length > 0) {
                      setAlumni((prev) => [...imported, ...prev]);
                    }
                    const skipped = json.skippedDuplicates ?? 0;
                    showToast(
                      skipped > 0
                        ? `${json.count ?? imported.length} alumni diimpor (${skipped} duplikat dilewati otomatis).`
                        : `${json.count ?? imported.length} data alumni berhasil diimpor.`
                    );
                    void refreshPortalData(true);
                    return true;
                  } catch {
                    showToast("Gagal terhubung ke server.", true);
                    return false;
                  }
                }}
                onDeleteAlumni={async (id) => {
                  try {
                    const res = await fetch(`/api/alumni/${id}`, {
                      method: "DELETE",
                      cache: "no-store",
                    });
                    if (!res.ok) {
                      showToast("Gagal menghapus data alumni.", true);
                      return;
                    }
                    setAlumni((prev) => prev.filter((a) => a.id !== id));
                    showToast("Data alumni berhasil dihapus.");
                    void refreshPortalData(true);
                  } catch {
                    showToast("Gagal terhubung ke server.", true);
                  }
                }}
              />
            )}

            {currentView === "RPL_VIEW" && <ProgramRplView />}
          </main>

          {/* Compact Sneat Footer */}
          <footer className="pt-8 pb-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs print:hidden" style={{ color: "#a1acb8" }}>
            <span>&copy; 2026 Student Advisor Center &middot; Annual Counseling Record</span>
            <span>SMA Global Islamic School 2 Serpong</span>
          </footer>
        </div>
      </div>

      <DetailModal report={selectedReport} onClose={() => setSelectedReport(null)} />
    </div>
  );
}
