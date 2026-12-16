"use client";

import React, { useState } from "react";
import {
  BULLYING_LAW_MATRIX,
  PROGRAM_STRUCTURE_ROWS,
  PTN_COMPARISON_ROWS,
  PTN_TIMELINE_ROWS,
  RPL_CAREER_ROWS,
  RPL_MENTAL_HEALTH_STAGES,
  RPL_PERSONALITY_ROWS,
  RPL_REFLECTION_PROMPTS,
  RPL_SCHOOL_INFO,
  RPL_SELF_ASSESSMENT,
  RPL_TKA_MODULES,
  SULINJAR_DEEP_MODULES,
  TOP_5_PTN_REQUIREMENTS,
} from "@/lib/rpl-data";
import {
  BookOpen,
  Compass,
  GraduationCap,
  HeartHandshake,
  Printer,
  Scale,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

type RplTab = "PROGRAM" | "TKA_MENTAL" | "PTN_GUIDE" | "LEGAL_MATRIX";

export function ProgramRplView() {
  const [activeTab, setActiveTab] = useState<RplTab>("PROGRAM");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: "#384551" }}>
            Program &amp; RPL Bimbingan Konseling (TA 2026/2027)
          </h2>
          <p className="text-sm mt-0.5" style={{ color: "#697a8d" }}>
            {RPL_SCHOOL_INFO.subtitle} &middot; Pendekatan {RPL_SCHOOL_INFO.approach}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold text-[#566a7f] self-start print:hidden"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Panduan RPL</span>
        </button>
      </div>

      {/* Info Metadata Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="sneat-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a1acb8" }}>
            Kepala Sekolah
          </p>
          <p className="text-sm font-bold mt-1" style={{ color: "#384551" }}>
            {RPL_SCHOOL_INFO.principal}
          </p>
        </div>
        <div className="sneat-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a1acb8" }}>
            Guru Bimbingan Konseling
          </p>
          <p className="text-sm font-bold mt-1" style={{ color: "#696cff" }}>
            {RPL_SCHOOL_INFO.counselor}
          </p>
        </div>
        <div className="sneat-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a1acb8" }}>
            Model Pendekatan
          </p>
          <p className="text-sm font-bold mt-1" style={{ color: "#52a822" }}>
            Mindful, Meaningful, Joyful
          </p>
        </div>
        <div className="sneat-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a1acb8" }}>
            Sasaran Layanan
          </p>
          <p className="text-sm font-bold mt-1" style={{ color: "#03a9d4" }}>
            {RPL_SCHOOL_INFO.target}
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#eceef1] pb-3 print:hidden">
        {[
          { id: "PROGRAM" as const, label: "Program, Personality & Career", icon: BookOpen },
          { id: "TKA_MENTAL" as const, label: "RPL TKA, Sulinjar & Mental Health", icon: Sparkles },
          { id: "PTN_GUIDE" as const, label: "Panduan PTN & Top 5 Kampus", icon: GraduationCap },
          { id: "LEGAL_MATRIX" as const, label: "Matriks Hukum & Anti-Bullying AI", icon: Scale },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? "text-white"
                  : "bg-white border border-[#d9dee3] text-[#566a7f] hover:bg-[#f5f5f9]"
              }`}
              style={
                active
                  ? { background: "#696cff", boxShadow: "0 2px 6px rgba(105,108,255,0.35)" }
                  : undefined
              }
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROGRAM, PERSONALITY & CAREER */}
      {activeTab === "PROGRAM" && (
        <div className="space-y-6">
          <div className="sneat-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eceef1] bg-[#f9fafb]">
              <h3 className="text-sm font-bold" style={{ color: "#384551" }}>
                Struktur Program Layanan BK — TA 2026/2027
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#eceef1] bg-[#fcfcfd]">
                    <th className="px-4 py-2.5 font-semibold w-12">No</th>
                    <th className="px-4 py-2.5 font-semibold">Bidang Layanan</th>
                    <th className="px-4 py-2.5 font-semibold">Komponen Layanan</th>
                    <th className="px-4 py-2.5 font-semibold">Kelas</th>
                    <th className="px-4 py-2.5 font-semibold">Fokus Utama Deep Learning</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Paket</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {PROGRAM_STRUCTURE_ROWS.map((r) => (
                    <tr key={r.no} className="hover:bg-[#f5f5f9]/70">
                      <td className="px-4 py-2.5 font-semibold" style={{ color: "#a1acb8" }}>{r.no}</td>
                      <td className="px-4 py-2.5 font-bold" style={{ color: "#696cff" }}>{r.bidang}</td>
                      <td className="px-4 py-2.5" style={{ color: "#566a7f" }}>{r.komponen}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-label-info font-semibold">{r.kelas}</span>
                      </td>
                      <td className="px-4 py-2.5 font-medium" style={{ color: "#384551" }}>{r.fokus}</td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap font-semibold" style={{ color: "#52a822" }}>{r.paket}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="sneat-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eceef1] bg-[#f9fafb]">
              <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: "#384551" }}>
                <HeartHandshake className="w-4 h-4 text-[#696cff]" />
                <span>RPL Tema Personality (Pribadi &amp; Sosial — Kelas 10, 11, 12)</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#eceef1] bg-[#fcfcfd]">
                    <th className="px-4 py-2.5 font-semibold w-44">Komponen RPL</th>
                    <th className="px-4 py-2.5 font-semibold">Kelas 10 (Mindful Self-Awareness)</th>
                    <th className="px-4 py-2.5 font-semibold">Kelas 11 (Meaningful Resilience)</th>
                    <th className="px-4 py-2.5 font-semibold">Kelas 12 (Joyful Self-Mastery)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {RPL_PERSONALITY_ROWS.map((row) => (
                    <tr key={row.komponen} className="align-top hover:bg-[#f5f5f9]/60">
                      <td className="px-4 py-3 font-bold" style={{ color: "#384551" }}>{row.komponen}</td>
                      <td className="px-4 py-3 whitespace-pre-line leading-relaxed" style={{ color: "#566a7f" }}>{row.kelas10}</td>
                      <td className="px-4 py-3 whitespace-pre-line leading-relaxed" style={{ color: "#566a7f" }}>{row.kelas11}</td>
                      <td className="px-4 py-3 whitespace-pre-line leading-relaxed" style={{ color: "#566a7f" }}>{row.kelas12}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="sneat-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eceef1] bg-[#f9fafb]">
              <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: "#384551" }}>
                <Compass className="w-4 h-4 text-[#696cff]" />
                <span>RPL Tema Career (Pemetaan Karir &amp; PTN — Kelas 10, 11, 12)</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#eceef1] bg-[#fcfcfd]">
                    <th className="px-4 py-2.5 font-semibold w-44">Komponen RPL</th>
                    <th className="px-4 py-2.5 font-semibold">Kelas 10 (Eksplorasi &amp; Discovery)</th>
                    <th className="px-4 py-2.5 font-semibold">Kelas 11 (Perencanaan &amp; Mapping)</th>
                    <th className="px-4 py-2.5 font-semibold">Kelas 12 (Eksekusi &amp; Strategi PTN)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {RPL_CAREER_ROWS.map((row) => (
                    <tr key={row.komponen} className="align-top hover:bg-[#f5f5f9]/60">
                      <td className="px-4 py-3 font-bold" style={{ color: "#384551" }}>{row.komponen}</td>
                      <td className="px-4 py-3 whitespace-pre-line leading-relaxed" style={{ color: "#566a7f" }}>{row.kelas10}</td>
                      <td className="px-4 py-3 whitespace-pre-line leading-relaxed" style={{ color: "#566a7f" }}>{row.kelas11}</td>
                      <td className="px-4 py-3 whitespace-pre-line leading-relaxed" style={{ color: "#566a7f" }}>{row.kelas12}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TKA, SULINJAR & MENTAL HEALTH */}
      {activeTab === "TKA_MENTAL" && (
        <div className="space-y-6">
          <div className="sneat-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eceef1] bg-[#f9fafb]">
              <h3 className="text-sm font-bold" style={{ color: "#384551" }}>
                RPL Persiapan TKA &amp; Sulinjar Kelas 12
              </h3>
            </div>
            <div className="divide-y divide-[#eceef1]">
              {RPL_TKA_MODULES.map((m) => (
                <div key={m.no} className="p-5 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-label-primary font-bold">#{m.no} {m.komponen}</span>
                    <span className="font-bold text-sm" style={{ color: "#384551" }}>{m.topik}</span>
                  </div>
                  <p style={{ color: "#566a7f" }}><b>Tujuan:</b> {m.tujuan}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded bg-[#f9fafb] border border-[#eceef1]">
                      <p className="font-semibold text-[#384551] mb-1">Langkah Layanan</p>
                      <p style={{ color: "#697a8d" }}>{m.langkah}</p>
                    </div>
                    <div className="p-3 rounded bg-[#f9fafb] border border-[#eceef1]">
                      <p className="font-semibold text-[#384551] mb-1">Metode, Media &amp; Evaluasi</p>
                      <p style={{ color: "#697a8d" }}><b>Metode:</b> {m.metode}</p>
                      <p style={{ color: "#697a8d" }}><b>Media:</b> {m.media}</p>
                      <p style={{ color: "#52a822" }} className="mt-0.5"><b>Evaluasi:</b> {m.evaluasi}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="sneat-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eceef1] bg-[#f9fafb]">
              <h3 className="text-sm font-bold" style={{ color: "#384551" }}>
                Kerangka Deep Learning Sulinjar &amp; TKA (Mindful · Meaningful · Joyful)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#eceef1] bg-[#fcfcfd]">
                    <th className="px-4 py-2.5 font-semibold">Fokus Topik</th>
                    <th className="px-4 py-2.5 font-semibold">Mindful Learning</th>
                    <th className="px-4 py-2.5 font-semibold">Meaningful Learning</th>
                    <th className="px-4 py-2.5 font-semibold">Joyful Learning</th>
                    <th className="px-4 py-2.5 font-semibold">Asesmen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {SULINJAR_DEEP_MODULES.map((m) => (
                    <tr key={m.no} className="align-top hover:bg-[#f5f5f9]/60">
                      <td className="px-4 py-3 font-bold" style={{ color: "#696cff" }}>
                        {m.topik}
                        <p className="font-normal text-[11px] mt-1" style={{ color: "#697a8d" }}>{m.capaian}</p>
                      </td>
                      <td className="px-4 py-3" style={{ color: "#566a7f" }}>{m.mindful}</td>
                      <td className="px-4 py-3" style={{ color: "#566a7f" }}>{m.meaningful}</td>
                      <td className="px-4 py-3" style={{ color: "#566a7f" }}>{m.joyful}</td>
                      <td className="px-4 py-3 font-semibold" style={{ color: "#52a822" }}>{m.asesmen}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="sneat-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#eceef1] bg-[#f9fafb]">
                <h3 className="text-sm font-bold" style={{ color: "#384551" }}>
                  RPL Klasikal: Mental Health &amp; Pencegahan Bullying
                </h3>
              </div>
              <div className="divide-y divide-[#eceef1] text-xs">
                {RPL_MENTAL_HEALTH_STAGES.map((st) => (
                  <div key={st.tahap} className="p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#696cff]">{st.tahap}</span>
                      <span className="px-2 py-0.5 rounded bg-label-info font-semibold">{st.tujuan}</span>
                    </div>
                    <p style={{ color: "#384551" }}>{st.uraian}</p>
                    <p className="text-[11px]" style={{ color: "#a1acb8" }}>Metode: {st.metode}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="sneat-card p-5 space-y-4">
              <h3 className="text-sm font-bold border-b border-[#eceef1] pb-3" style={{ color: "#384551" }}>
                Instrumen Evaluasi &amp; Jurnal Refleksi Deep Learning
              </h3>
              <div className="space-y-2 text-xs">
                <p className="font-semibold text-[#566a7f]">Skala Pemahaman Siswa (1–4 Self-Assessment):</p>
                <ol className="list-decimal pl-4 space-y-1.5" style={{ color: "#384551" }}>
                  {RPL_SELF_ASSESSMENT.map((stmt, idx) => (
                    <li key={idx}>{stmt}</li>
                  ))}
                </ol>
              </div>
              <div className="space-y-2.5 pt-2 border-t border-[#eceef1] text-xs">
                <p className="font-semibold text-[#566a7f]">Pertanyaan Jurnal Refleksi Siswa:</p>
                {RPL_REFLECTION_PROMPTS.map((q) => (
                  <div key={q.dimensi} className="p-3 rounded-lg bg-[#f9fafb] border border-[#eceef1]">
                    <p className="font-bold text-[#696cff]">{q.dimensi}</p>
                    <p className="mt-0.5" style={{ color: "#384551" }}>{q.pertanyaan}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PANDUAN PTN & TOP 5 KAMPUS */}
      {activeTab === "PTN_GUIDE" && (
        <div className="space-y-6">
          <div className="sneat-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eceef1] bg-[#f9fafb]">
              <h3 className="text-sm font-bold" style={{ color: "#384551" }}>
                Perbandingan Struktur 3 Jalur Masuk PTN (SNBP vs SNBT vs Mandiri)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#eceef1] bg-[#fcfcfd]">
                    <th className="px-4 py-2.5 font-semibold w-44">Indikator</th>
                    <th className="px-4 py-2.5 font-semibold text-[#34A853]">SNBP (Prestasi Rapor)</th>
                    <th className="px-4 py-2.5 font-semibold text-[#4285F4]">SNBT (Tes UTBK)</th>
                    <th className="px-4 py-2.5 font-semibold text-[#FF6D01]">Seleksi Mandiri PTN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {PTN_COMPARISON_ROWS.map((r) => (
                    <tr key={r.indikator} className="align-top hover:bg-[#f5f5f9]/60">
                      <td className="px-4 py-3 font-bold" style={{ color: "#384551" }}>{r.indikator}</td>
                      <td className="px-4 py-3" style={{ color: "#566a7f" }}>{r.snbp}</td>
                      <td className="px-4 py-3" style={{ color: "#566a7f" }}>{r.snbt}</td>
                      <td className="px-4 py-3" style={{ color: "#566a7f" }}>{r.mandiri}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="sneat-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eceef1] bg-[#f9fafb]">
              <h3 className="text-sm font-bold" style={{ color: "#384551" }}>
                Timeline Estimasi Seleksi PTN Agenda Kelas 12 (Desember – Agustus)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#eceef1] bg-[#fcfcfd]">
                    <th className="px-4 py-2.5 font-semibold">Periode</th>
                    <th className="px-4 py-2.5 font-semibold">Jalur</th>
                    <th className="px-4 py-2.5 font-semibold">Kegiatan Utama</th>
                    <th className="px-4 py-2.5 font-semibold">Peran Guru BK &amp; Siswa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {PTN_TIMELINE_ROWS.map((t) => (
                    <tr key={t.periode} className="hover:bg-[#f5f5f9]/60">
                      <td className="px-4 py-2.5 font-bold whitespace-nowrap" style={{ color: "#696cff" }}>{t.periode}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-label-secondary font-semibold">{t.jalur}</span>
                      </td>
                      <td className="px-4 py-2.5 font-semibold" style={{ color: "#384551" }}>{t.kegiatan}</td>
                      <td className="px-4 py-2.5" style={{ color: "#566a7f" }}>{t.peran}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="sneat-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eceef1] bg-[#f9fafb]">
              <h3 className="text-sm font-bold" style={{ color: "#384551" }}>
                Persyaratan &amp; Strategi 5 Kampus PTN Terbaik (UI · UGM · ITB · IPB · UNAIR)
              </h3>
            </div>
            <div className="divide-y divide-[#eceef1]">
              {TOP_5_PTN_REQUIREMENTS.map((ptn) => (
                <div key={ptn.kampus} className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                  <div>
                    <h4 className="text-sm font-bold" style={{ color: "#696cff" }}>{ptn.kampus}</h4>
                    <p className="font-semibold mt-0.5" style={{ color: "#52a822" }}>{ptn.peringkat}</p>
                    <p className="mt-2" style={{ color: "#566a7f" }}><b>Jalur:</b> {ptn.jalur}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#384551] mb-1">Ketentuan &amp; Jalur Khusus</p>
                    <p className="leading-relaxed" style={{ color: "#697a8d" }}>{ptn.persyaratan}</p>
                  </div>
                  <div className="space-y-1.5 bg-[#f9fafb] p-3.5 rounded-lg border border-[#eceef1]">
                    <p className="font-semibold text-[#384551]">Target Rapor / UTBK</p>
                    <p className="whitespace-pre-line font-semibold text-[#4285F4]">{ptn.targetNilai}</p>
                    <p className="pt-1 text-[#566a7f]"><b>Prodi Favorit:</b> {ptn.prodiFavorit}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MATRIKS HUKUM ANTI-BULLYING */}
      {activeTab === "LEGAL_MATRIX" && (
        <div className="sneat-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#eceef1] bg-[#f9fafb] flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#ff3e1d]" />
            <div>
              <h3 className="text-sm font-bold" style={{ color: "#384551" }}>
                Matriks Konsekuensi Hukum &amp; Bentuk Perundungan Era AI (Deep Learning)
              </h3>
              <p className="text-xs" style={{ color: "#8592a3" }}>
                Landasan UU ITE, UU TPKS, UU Perlindungan Data Pribadi (UU PDP), UU Perlindungan Anak, dan KUHP
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#eceef1]">
            {BULLYING_LAW_MATRIX.map((row) => (
              <div key={row.kategori} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
                <div className="lg:col-span-4 space-y-1.5">
                  <span className="px-2 py-0.5 rounded bg-label-danger font-bold inline-block">
                    {row.kategori}
                  </span>
                  <p className="leading-relaxed pt-1" style={{ color: "#384551" }}>
                    <b>Modus:</b> {row.modus}
                  </p>
                  <p style={{ color: "#697a8d" }}>
                    <b>Dampak Psikologis:</b> {row.dampak}
                  </p>
                </div>
                <div className="lg:col-span-4 space-y-1.5 bg-[#fff8f6] p-3.5 rounded-lg border border-[#ffd8d1]">
                  <p className="font-bold text-[#c62828]">Landasan Hukum</p>
                  <p style={{ color: "#384551" }}>{row.hukum}</p>
                  <p className="font-bold text-[#c62828] pt-1">Ancaman Sanksi / Pidana</p>
                  <p className="font-semibold" style={{ color: "#384551" }}>{row.sanksi}</p>
                </div>
                <div className="lg:col-span-4 space-y-1.5 bg-[#f4f5ff] p-3.5 rounded-lg border border-[#dcdfff]">
                  <p className="font-bold text-[#696cff]">Tindakan Pencegahan &amp; Penanganan BK</p>
                  <p className="leading-relaxed" style={{ color: "#384551" }}>{row.penanganan}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
