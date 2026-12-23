"use client";

import React, { useState } from "react";
import { UserRole, AppNotification, User } from "@/types";
import {
  Bell,
  LogOut,
  CheckCircle2,
  ShieldAlert,
  Menu,
  Search,
} from "lucide-react";

interface NavbarProps {
  currentUser: User;
  notifications: AppNotification[];
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onToggleMobileMenu: () => void;
  onMarkNotificationAsRead: (id: string) => void;
  onSelectReportFromNotification?: (reportId: string) => void;
  onLogout: () => void;
}

export function Navbar({
  currentUser,
  notifications,
  searchQuery = "",
  onSearchChange,
  onToggleMobileMenu,
  onMarkNotificationAsRead,
  onSelectReportFromNotification,
  onLogout,
}: NavbarProps) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const userNotifs = notifications.filter((n) => {
    if (currentUser.role === "WALI_MURID") return n.userId === currentUser.id;
    if (currentUser.role === "BOD")
      return (
        n.userId === currentUser.id ||
        n.title.includes("Laporan Konseling") ||
        n.title.includes("Laporan Kasus")
      );
    return true;
  });

  const unreadCount = userNotifs.filter((n) => !n.isRead).length;

  const roleBadge: Record<UserRole, { label: string; className: string }> = {
    BK: { label: "Guru BK", className: "bg-label-primary" },
    BOD: { label: "Pimpinan / BOD", className: "bg-label-warning" },
    WALI_MURID: { label: "Wali Murid", className: "bg-label-success" },
  };

  const badge = roleBadge[currentUser.role];

  return (
    <header className="sticky top-3 z-30 print:hidden sneat-navbar px-4 sm:px-5 h-[60px] flex items-center justify-between gap-3">
      {/* Left: Hamburger + Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-md text-[#566a7f] hover:bg-[#f5f5f9]"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 flex-1 max-w-md">
          <Search className="w-[18px] h-[18px] shrink-0" style={{ color: "#697a8d" }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Cari siswa, konseling, atau alumni..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#a1acb8]"
            style={{ color: "#384551" }}
          />
        </div>
      </div>

      {/* Right: Role pill + Bell + Avatar */}
      <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
        <span
          className={`hidden sm:inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-md ${badge.className}`}
        >
          {badge.label}
        </span>

        {/* Notification Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifs(!showNotifs);
              setShowUserMenu(false);
            }}
            className="relative p-2 rounded-full text-[#566a7f] hover:bg-[#f5f5f9] transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span
                className="absolute top-1 right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ background: "#ff3e1d" }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div
              className="absolute right-0 mt-2 w-80 bg-white rounded-lg overflow-hidden z-50"
              style={{ boxShadow: "0 4px 20px rgba(67, 89, 113, 0.2)" }}
            >
              <div className="px-4 py-3 border-b border-[#eceef1] flex items-center justify-between">
                <span className="text-sm font-semibold" style={{ color: "#384551" }}>
                  Notifikasi
                </span>
                {unreadCount > 0 && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-label-primary">
                    {unreadCount} Baru
                  </span>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#eceef1]">
                {userNotifs.length > 0 ? (
                  userNotifs.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        onMarkNotificationAsRead(n.id);
                        onSelectReportFromNotification?.(n.reportId);
                        setShowNotifs(false);
                      }}
                      className={`p-3.5 cursor-pointer transition-colors hover:bg-[#f5f5f9] ${
                        !n.isRead ? "bg-[#e7e7ff]/30" : ""
                      }`}
                    >
                      <div className="flex items-start space-x-2.5">
                        {n.title.includes("BERAT") ? (
                          <div className="w-7 h-7 rounded-full bg-label-danger flex items-center justify-center shrink-0">
                            <ShieldAlert className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-label-primary flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className="text-xs font-semibold truncate"
                              style={{ color: "#384551" }}
                            >
                              {n.title}
                            </p>
                            {!n.isRead && (
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ background: "#696cff" }}
                              />
                            )}
                          </div>
                          <p
                            className="text-xs mt-0.5 line-clamp-2"
                            style={{ color: "#697a8d" }}
                          >
                            {n.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-xs" style={{ color: "#a1acb8" }}>
                    Belum ada notifikasi
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifs(false);
            }}
            className="flex items-center space-x-2.5 p-1 rounded-full hover:bg-[#f5f5f9] transition-colors"
          >
            <div className="relative">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold text-white"
                style={{ background: "#696cff" }}
              >
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
              <span
                className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white"
                style={{ background: "#71dd37" }}
              />
            </div>
          </button>

          {showUserMenu && (
            <div
              className="absolute right-0 mt-2 w-60 bg-white rounded-lg overflow-hidden z-50"
              style={{ boxShadow: "0 4px 20px rgba(67, 89, 113, 0.2)" }}
            >
              <div className="px-4 py-3 border-b border-[#eceef1] flex items-center space-x-3">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold text-white shrink-0"
                  style={{ background: "#696cff" }}
                >
                  {currentUser.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate" style={{ color: "#384551" }}>
                    {currentUser.fullName}
                  </p>
                  <p className="text-xs truncate" style={{ color: "#a1acb8" }}>
                    {badge.label}
                  </p>
                </div>
              </div>
              <div className="p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    onLogout();
                  }}
                  className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#ff3e1d] hover:bg-[#ffe0db]/50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar dari Sistem</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
