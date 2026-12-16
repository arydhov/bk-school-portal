"use client";

import React, { useMemo, useState } from "react";
import { SCHOLARSHIP_CATALOG } from "@/lib/alumni-analytics";
import { Award, ExternalLink, Globe, Search } from "lucide-react";

export function ScholarshipCatalogSection() {
  const [searchTerm, setSearchTerm] = useState("");
  const [regionFilter, setRegionFilter] = useState("ALL");
  const [levelFilter, setLevelFilter] = useState("ALL");

  const uniqueRegions = useMemo(
    () => Array.from(new Set(SCHOLARSHIP_CATALOG.map((s) => s.countryOrRegion))).sort(),
    []
  );

  const filteredScholarships = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return SCHOLARSHIP_CATALOG.filter((s) => {
      const matchQuery =
        !q ||
        s.provider.toLowerCase().includes(q) ||
        s.programName.toLowerCase().includes(q) ||
        s.countryOrRegion.toLowerCase().includes(q) ||
        s.degreeLevel.toLowerCase().includes(q);
      const matchRegion =
        regionFilter === "ALL" || s.countryOrRegion === regionFilter;
      const matchLevel =
        levelFilter === "ALL" ||
        s.degreeLevel.toUpperCase().includes(levelFilter.toUpperCase());
      return matchQuery && matchRegion && matchLevel;
    });
  }, [searchTerm, regionFilter, levelFilter]);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="sneat-card p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-[#f8f9ff] to-white">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-label-primary flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5 text-[#696cff]" />
          </div>
          <div>
            <h3 className="text-base font-bold" style={{ color: "#384551" }}>
              Scholarship Database (Beasiswa Luar Negeri &amp; Global)
            </h3>
            <p className="text-xs mt-0.5" style={{ color: "#697a8d" }}>
              Direktori informasi program beasiswa resmi S1/S2/S3 untuk rujukan bimbingan karir &amp; studi lanjut siswa.
            </p>
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-md bg-label-primary text-xs font-bold self-start md:self-center shrink-0">
          {filteredScholarships.length} Program Terdaftar
        </span>
      </div>

      {/* Filter Bar + List */}
      <div className="sneat-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#eceef1] flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "#a1acb8" }}
            />
            <input
              type="text"
              placeholder="Cari nama beasiswa, lembaga, atau negara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="sneat-input pl-10 pr-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Negara</option>
              {uniqueRegions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Jenjang</option>
              <option value="S1">S1 / Undergraduate</option>
              <option value="S2">S2 / Master</option>
              <option value="S3">S3 / PhD</option>
              <option value="Diploma">Diploma / Vokasi</option>
            </select>
          </div>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="md:hidden divide-y divide-[#eceef1]">
          {filteredScholarships.length > 0 ? (
            filteredScholarships.map((s) => (
              <div key={s.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#696cff]">
                      {s.countryOrRegion}
                    </span>
                    <h4 className="text-sm font-bold leading-snug" style={{ color: "#384551" }}>
                      {s.programName}
                    </h4>
                    <p className="text-xs mt-0.5" style={{ color: "#697a8d" }}>
                      {s.provider}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-label-info text-[10px] font-bold shrink-0">
                    {s.degreeLevel}
                  </span>
                </div>
                {s.notes && (
                  <p className="text-[11px] leading-relaxed" style={{ color: "#8592a3" }}>
                    {s.notes}
                  </p>
                )}
                {s.websiteUrl && (
                  <a
                    href={s.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#696cff] hover:underline pt-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka Portal ({s.websiteLabel})</span>
                  </a>
                )}
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-xs" style={{ color: "#a1acb8" }}>
              Tidak ada program beasiswa yang cocok dengan filter.
            </div>
          )}
        </div>

        {/* Desktop & Tablet Table (md+) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#eceef1] bg-[#f9fafb]">
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider w-12" style={{ color: "#566a7f" }}>
                  No
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Lembaga Penyelenggara
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Program Beasiswa
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Negara
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#566a7f" }}>
                  Jenjang
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-right" style={{ color: "#566a7f" }}>
                  Website Resmi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceef1]">
              {filteredScholarships.length > 0 ? (
                filteredScholarships.map((s) => (
                  <tr key={s.id} className="hover:bg-[#f5f5f9]/60 transition-colors">
                    <td className="px-4 py-3 text-xs font-semibold" style={{ color: "#a1acb8" }}>
                      {s.number}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-semibold" style={{ color: "#384551" }}>
                        {s.provider}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: "#696cff" }}>
                        <Award className="w-3.5 h-3.5 shrink-0" />
                        <span>{s.programName}</span>
                      </p>
                      {s.notes && (
                        <p className="text-[11px] mt-0.5" style={{ color: "#8592a3" }}>
                          {s.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-label-secondary text-[11px] font-semibold">
                        {s.countryOrRegion}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-label-info text-[11px] font-semibold">
                        {s.degreeLevel}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      {s.websiteUrl ? (
                        <a
                          href={s.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#d9dee3] bg-white hover:bg-[#e7e7ff] hover:border-[#696cff] hover:text-[#696cff] text-[11px] font-semibold text-[#566a7f] transition-colors"
                        >
                          <span>{s.websiteLabel}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-[#a1acb8]">-</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm" style={{ color: "#a1acb8" }}>
                    Tidak ada program beasiswa yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
