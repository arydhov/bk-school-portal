"use client";

import React from "react";
import { UserRole } from "@/types";
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Users,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
  BarChart3,
  BookOpen,
} from "lucide-react";

export type AppView =
  | "DASHBOARD"
  | "COUNSELING_VIEW"
  | "COUNSELING_RECAP"
  | "COUNSELING_FORM"
  | "PROFILING_VIEW"
  | "ALUMNI_VIEW"
  | "RPL_VIEW";

interface SidebarProps {
  activeView: AppView;
  userRole: UserRole;
  monitoringCount: number;
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

export function Sidebar({
  activeView,
  userRole,
  monitoringCount,
  isCollapsed,
  isMobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onNavigate,
  onLogout,
}: SidebarProps) {
  const handleNav = (view: AppView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const navItems: {
    id: AppView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    bkOnly?: boolean;
    hideForParent?: boolean;
  }[] = [
    { id: "DASHBOARD", label: "Dashboard", icon: LayoutDashboard },
    {
      id: "COUNSELING_VIEW",
      label: "Report Counseling",
      icon: ClipboardList,
      badge: monitoringCount > 0 ? monitoringCount : undefined,
    },
    {
      id: "COUNSELING_RECAP",
      label: "Rekap & Grafik BK",
      icon: BarChart3,
      hideForParent: true,
    },
    {
      id: "COUNSELING_FORM",
      label: "Input Laporan Baru",
      icon: PlusCircle,
      bkOnly: true,
    },
    { id: "PROFILING_VIEW", label: "Profiling Record", icon: Users },
    { id: "ALUMNI_VIEW", label: "Database Alumni", icon: GraduationCap },
    { id: "RPL_VIEW", label: "Program & RPL BK", icon: BookOpen },
  ];

  const visibleItems = navItems.filter(
    (item) => (!item.bkOnly || userRole === "BK") && (!item.hideForParent || userRole !== "WALI_MURID")
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden print:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen bg-white flex flex-col transition-all duration-200 select-none print:hidden ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${isCollapsed ? "lg:w-[78px]" : "w-[260px]"}`}
        style={{ boxShadow: "0 2px 12px 0 rgba(67, 89, 113, 0.1)" }}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between relative shrink-0">
          <button
            type="button"
            onClick={() => handleNav("DASHBOARD")}
            className="flex items-center space-x-2.5 overflow-hidden"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"
              style={{ background: "#696cff" }}
            >
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            {!isCollapsed && (
              <span
                className="text-[15px] font-bold tracking-tight leading-tight whitespace-nowrap"
                style={{ color: "#384551" }}
              >
                Student Advisor Center
              </span>
            )}
          </button>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-md text-[#697a8d] hover:bg-[#f5f5f9]"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Desktop Collapse Button (Sneat overlap style) */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex items-center justify-center w-6 h-6 rounded-full text-white absolute -right-3 top-5 shadow-md transition-transform hover:scale-105"
            style={{
              background: "#696cff",
              border: "3px solid #f5f5f9",
            }}
            title={isCollapsed ? "Perluas Sidebar" : "Kecilkan Sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-3 h-3" />
            ) : (
              <ChevronLeft className="w-3 h-3" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {!isCollapsed && (
            <div className="px-3 pt-1 pb-2">
              <span
                className="text-[11px] font-medium uppercase tracking-wider"
                style={{ color: "#a1acb8" }}
              >
                Menu Utama
              </span>
            </div>
          )}

          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <div key={item.id} className="relative">
                <button
                  type="button"
                  onClick={() => handleNav(item.id)}
                  title={isCollapsed ? item.label : undefined}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md text-sm transition-all ${
                    isActive ? "font-semibold" : "font-normal hover:bg-[#f5f5f9]"
                  }`}
                  style={{
                    background: isActive ? "#e7e7ff" : undefined,
                    color: isActive ? "#696cff" : "#566a7f",
                  }}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!isCollapsed && item.badge !== undefined && (
                    <span
                      className="text-[11px] font-semibold px-1.5 py-0.2 rounded-full text-white leading-tight"
                      style={{ background: "#ff3e1d" }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
                {/* Sneat right vertical active bar */}
                {isActive && (
                  <span
                    className="absolute -right-3 top-1/2 -translate-y-1/2 w-1 h-7 rounded-l"
                    style={{ background: "#696cff" }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-[#eceef1] shrink-0">
          <button
            type="button"
            onClick={onLogout}
            title={isCollapsed ? "Keluar" : undefined}
            className="w-full flex items-center space-x-3 px-3.5 py-2 rounded-md text-sm font-medium text-[#ff3e1d] hover:bg-[#ffe0db]/60 transition-colors"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            {!isCollapsed && <span>Keluar Sistem</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
