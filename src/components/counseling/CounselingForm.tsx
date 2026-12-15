"use client";

import React, { useState, useRef } from "react";
import { Student, CounselingReport, DropdownOptions, ProblemLevel, CaseStatus, User, EvidencePhoto } from "@/types";
import { CreatableCombobox } from "@/components/ui/CreatableCombobox";
import { Send, ArrowLeft, AlertCircle, Upload, X, Image as ImageIcon, UserPlus } from "lucide-react";

interface CounselingFormProps {
  students: Student[];
  currentUser: User;
  options: DropdownOptions;
  initialData?: CounselingReport | null;
  onAddNewOption: (category: keyof DropdownOptions, val: string) => void;
  onAddNewStudent: (student: Student) => void;
  onSubmitReport: (report: CounselingReport) => Promise<void> | void;
  onCancel: () => void;
}

const MAX_PHOTOS = 5;

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) {
        reject(new Error("Gagal membaca file"));
        return;
      }

      const img = new window.Image();
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim && file.size <= 600 * 1024) {
          resolve(dataUrl);
          return;
        }
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}

export function CounselingForm({
  students,
  currentUser,
  options,
  initialData,
  onAddNewOption,
  onAddNewStudent,
  onSubmitReport,
  onCancel,
}: CounselingFormProps) {
  const isEditing = Boolean(initialData);

  const [counselingDate, setCounselingDate] = useState(
    initialData?.counselingDate || new Date().toISOString().split("T")[0]
  );
  const [studentName, setStudentName] = useState(initialData?.studentName || "");
  const [className, setClassName] = useState(initialData?.className || "");
  const [homeroomTeacher, setHomeroomTeacher] = useState(initialData?.homeroomTeacher || "");
  const [aspect, setAspect] = useState(initialData?.aspect || options.aspects[0] || "");
  const [indicator, setIndicator] = useState(initialData?.indicator || options.indicators[0] || "");
  const [behaviorItem, setBehaviorItem] = useState(initialData?.behaviorItem || options.behaviorItems[0] || "");
  const [problemLevel, setProblemLevel] = useState<ProblemLevel>(initialData?.problemLevel || "RINGAN");
  const [counselingMethod, setCounselingMethod] = useState(initialData?.counselingMethod || "INDIVIDUAL");
  const [bapContent, setBapContent] = useState(initialData?.bapContent || "");
  const [counselorAdvice, setCounselorAdvice] = useState(initialData?.counselorAdvice || "");
  const [status, setStatus] = useState<CaseStatus>(initialData?.status || "MONITORING");
  const [action, setAction] = useState(initialData?.action || options.actions[0] || "CLEAR");
  const [evidencePhotos, setEvidencePhotos] = useState<EvidencePhoto[]>(initialData?.evidencePhotos || []);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const existingStudent = students.find(
    (s) => s.fullName.toLowerCase() === studentName.trim().toLowerCase()
  );
  const isNewStudent = Boolean(studentName.trim()) && !existingStudent;

  const studentOptions = students.map((s) => s.fullName);

  const handleSelectStudent = (name: string) => {
    setStudentName(name);
    const matched = students.find((s) => s.fullName.toLowerCase() === name.trim().toLowerCase());
    if (matched) {
      setClassName(matched.className);
      setHomeroomTeacher(matched.homeroomTeacher);
    }
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    const remainingSlots = MAX_PHOTOS - evidencePhotos.length;
    if (remainingSlots <= 0) {
      setError(`Maksimal ${MAX_PHOTOS} foto bukti konseling per laporan.`);
      return;
    }

    const imageFiles = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, remainingSlots);

    if (imageFiles.length === 0) {
      setError("Hanya file gambar (JPG, PNG, WEBP) yang diperbolehkan.");
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const processed = await Promise.all(
        imageFiles.map(async (file, idx) => {
          const compressedDataUrl = await compressImageFile(file);
          try {
            const res = await fetch("/api/evidence", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: file.name,
                dataUrl: compressedDataUrl,
                folder: initialData?.reportNumber || "counseling",
              }),
            });
            if (res.ok) {
              const uploaded = (await res.json()) as {
                id?: string;
                name?: string;
                dataUrl: string;
              };
              return {
                id: uploaded.id || `photo-${Date.now()}-${idx}`,
                name: uploaded.name || file.name,
                dataUrl: uploaded.dataUrl,
              };
            }
          } catch {
            // Fallback to compressed dataUrl
          }
          return {
            id: `photo-${Date.now()}-${idx}`,
            name: file.name,
            dataUrl: compressedDataUrl,
          };
        })
      );
      setEvidencePhotos((prev) => [...prev, ...processed]);
    } catch {
      setError("Gagal memproses salah satu foto. Silakan coba lagi.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = (photoId: string) => {
    setEvidencePhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!studentName.trim()) { setError("Pilih atau tambahkan nama siswa terlebih dahulu."); return; }
    if (!className.trim()) { setError("Pilih atau tambahkan kelas siswa terlebih dahulu."); return; }
    if (!homeroomTeacher.trim()) { setError("Pilih atau tambahkan nama wali kelas terlebih dahulu."); return; }
    if (!bapContent.trim()) { setError("BAP / kronologi kasus wajib diisi."); return; }
    if (!counselorAdvice.trim()) { setError("Arahan konselor wajib diisi."); return; }

    setIsSubmitting(true);
    try {
      let finalStudentId = existingStudent?.id || initialData?.studentId || "";
      if (!existingStudent) {
        finalStudentId = "std-" + Date.now();
        onAddNewStudent({
          id: finalStudentId,
          nis: String(Math.floor(20260000 + Math.random() * 9999)),
          fullName: studentName.trim(),
          className: className.trim(),
          homeroomTeacher: homeroomTeacher.trim(),
        });
      }

      const now = new Date();
      const report: CounselingReport = {
        id: initialData?.id || "rep-" + Date.now(),
        reportNumber:
          initialData?.reportNumber ||
          `BK/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${Math.floor(100 + Math.random() * 900)}`,
        counselingDate,
        studentId: finalStudentId,
        studentName: studentName.trim(),
        className: className.trim(),
        homeroomTeacher: homeroomTeacher.trim(),
        counselorId: initialData?.counselorId || currentUser.id,
        counselorName: initialData?.counselorName || currentUser.fullName,
        aspect,
        indicator,
        behaviorItem,
        problemLevel,
        counselingMethod,
        bapContent,
        counselorAdvice,
        status,
        action,
        evidencePhotos,
        createdAt: initialData?.createdAt || now.toISOString(),
      };
      await onSubmitReport(report);
    } finally {
      setIsSubmitting(false);
    }
  };

  const sectionHeader = (num: number, title: string) => (
    <div className="flex items-center space-x-2.5 pb-3 mb-4 border-b" style={{ borderColor: "var(--card-border)" }}>
      <span className="w-6 h-6 rounded flex items-center justify-center text-[11px] font-bold text-white" style={{ background: "#1e3a5f" }}>{num}</span>
      <h3 className="text-sm font-bold" style={{ color: "var(--foreground)" }}>{title}</h3>
    </div>
  );

  const levelOptions: { value: ProblemLevel; label: string; bg: string; activeBg: string; activeColor: string }[] = [
    { value: "RINGAN", label: "RINGAN", bg: "var(--surface)", activeBg: "#2d5a3f", activeColor: "#fff" },
    { value: "SEDANG", label: "SEDANG", bg: "var(--surface)", activeBg: "#b8860b", activeColor: "#fff" },
    { value: "BERAT", label: "BERAT", bg: "var(--surface)", activeBg: "#943030", activeColor: "#fff" },
  ];

  const inputClass = "w-full px-3 py-2.5 rounded border text-sm outline-none transition-colors";

  return (
    <div className="max-w-3xl mx-auto py-6 px-4">
      <div className="mb-6">
        <button type="button" onClick={onCancel} className="flex items-center text-xs font-medium mb-2 transition-colors" style={{ color: "var(--muted)" }} onMouseEnter={(e) => (e.currentTarget.style.color = "var(--foreground)")} onMouseLeave={(e) => (e.currentTarget.style.color = "var(--muted)")}>
          <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Kembali ke Daftar
        </button>
        <h2 className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
          {isEditing ? "Edit Laporan Konseling" : "Formulir Laporan Konseling"}
        </h2>
        <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>Isi seluruh kolom yang bertanda wajib (*) untuk menyimpan laporan.</p>
      </div>

      {error && (
        <div className="mb-5 p-3 rounded border flex items-center text-xs font-medium" style={{ background: "#fce8e8", borderColor: "#f0d0d0", color: "#943030" }}>
          <AlertCircle className="w-3.5 h-3.5 mr-2 shrink-0" />{error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Section 1 */}
        <div className="p-5 rounded border" style={{ background: "var(--card)", borderColor: "var(--card-border)" }}>
          {sectionHeader(1, "Data Identitas Siswa")}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--muted)" }}>Tanggal Konseling *</label>
              <input type="date" value={counselingDate} onChange={(e) => setCounselingDate(e.target.value)} required className={inputClass} style={{ borderColor: "var(--card-border)", background: "var(--card)", color: "var(--foreground)" }} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                  Nama Siswa <span style={{ color: "#dc2626" }}>*</span>
                </label>
                {isNewStudent && (
                  <span className="inline-flex items-center text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: "#eef2f7", color: "#1e3a5f" }}>
                    <UserPlus className="w-2.5 h-2.5 mr-1" /> Siswa Baru
                  </span>
                )}
              </div>
              <CreatableCombobox
                placeholder="Pilih atau ketik nama siswa baru..."
                options={studentOptions}
                value={studentName}
                onChange={handleSelectStudent}
                onAddNew={(newName) => {
                  setStudentName(newName);
                }}
                required
              />
            </div>
            <CreatableCombobox
              label="Kelas"
              placeholder="Pilih atau tambah kelas..."
              options={options.classes}
              value={className}
              onChange={setClassName}
              onAddNew={(v) => onAddNewOption("classes", v)}
              required
            />
            <CreatableCombobox
              label="Wali Kelas"
              placeholder="Pilih atau tambah wali kelas..."
              options={options.homeroomTeachers}
              value={homeroomTeacher}
              onChange={setHomeroomTeacher}
              onAddNew={(v) => onAddNewOption("homeroomTeachers", v)}
              required
            />
          </div>
        </div>

        {/* Section 2 */}
        <div className="p-5 rounded border" style={{ background: "var(--card)", borderColor: "var(--card-border)" }}>
          {sectionHeader(2, "Klasifikasi Masalah")}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CreatableCombobox label="Aspek Masalah" options={options.aspects} value={aspect} onChange={setAspect} onAddNew={(v) => onAddNewOption("aspects", v)} required />
              <CreatableCombobox label="Indikator Masalah" options={options.indicators} value={indicator} onChange={setIndicator} onAddNew={(v) => onAddNewOption("indicators", v)} required />
            </div>
            <CreatableCombobox label="Item Perilaku" options={options.behaviorItems} value={behaviorItem} onChange={setBehaviorItem} onAddNew={(v) => onAddNewOption("behaviorItems", v)} required />
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--muted)" }}>Level Masalah *</label>
              <div className="grid grid-cols-3 gap-2">
                {levelOptions.map((opt) => (
                  <button key={opt.value} type="button" onClick={() => setProblemLevel(opt.value)} className="py-2 px-3 rounded border text-xs font-bold transition-all text-center" style={{
                    background: problemLevel === opt.value ? opt.activeBg : opt.bg,
                    color: problemLevel === opt.value ? opt.activeColor : "var(--muted)",
                    borderColor: problemLevel === opt.value ? opt.activeBg : "var(--card-border)",
                  }}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 3 */}
        <div className="p-5 rounded border" style={{ background: "var(--card)", borderColor: "var(--card-border)" }}>
          {sectionHeader(3, "Pelaksanaan & BAP")}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CreatableCombobox label="Metode Konseling" options={options.methods} value={counselingMethod} onChange={setCounselingMethod} onAddNew={(v) => onAddNewOption("methods", v)} />
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--muted-light)" }}>Counselor In Charge</label>
                <div className="px-3 py-2.5 rounded border text-sm" style={{ borderColor: "var(--card-border)", background: "var(--surface)", color: "var(--muted)" }}>{currentUser.fullName}</div>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--muted)" }}>BAP / Kronologi Kasus *</label>
              <textarea rows={5} value={bapContent} onChange={(e) => setBapContent(e.target.value)} placeholder="Kronologi kejadian, saksi, dan temuan pemeriksaan..." required className={inputClass + " leading-relaxed"} style={{ borderColor: "var(--card-border)", background: "var(--card)", color: "var(--foreground)" }} />
            </div>
          </div>
        </div>

        {/* Section 4 */}
        <div className="p-5 rounded border" style={{ background: "var(--card)", borderColor: "var(--card-border)" }}>
          {sectionHeader(4, "Arahan Konselor & Tindakan")}
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--muted)" }}>Arahan / Solusi Konselor *</label>
              <textarea rows={4} value={counselorAdvice} onChange={(e) => setCounselorAdvice(e.target.value)} placeholder="Rekomendasi tindak lanjut, saran, atau pasal tata tertib..." required className={inputClass + " leading-relaxed"} style={{ borderColor: "var(--card-border)", background: "var(--card)", color: "var(--foreground)" }} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--muted)" }}>Status Kasus</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as CaseStatus)} className={inputClass} style={{ borderColor: "var(--card-border)", background: "var(--card)", color: "var(--foreground)" }}>
                  <option value="MONITORING">MONITORING</option>
                  <option value="REFERRAL">REFERRAL</option>
                  <option value="CLEAR">CLEAR</option>
                </select>
              </div>
              <CreatableCombobox label="Tindakan" options={options.actions} value={action} onChange={setAction} onAddNew={(v) => onAddNewOption("actions", v)} />
            </div>
          </div>
        </div>

        {/* Section 5: Bukti Konseling (Upload Foto) */}
        <div className="p-5 rounded border" style={{ background: "var(--card)", borderColor: "var(--card-border)" }}>
          {sectionHeader(5, "Bukti Konseling (Foto Dokumentasi)")}
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = "";
              }}
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              className="p-6 rounded-lg border-2 border-dashed text-center cursor-pointer transition-colors"
              style={{
                borderColor: isDragging ? "var(--primary)" : "var(--card-border)",
                background: isDragging ? "#f0f4f8" : "var(--surface)",
              }}
            >
              <Upload className="w-6 h-6 mx-auto mb-2" style={{ color: "var(--primary)" }} />
              <p className="text-xs font-semibold" style={{ color: "var(--foreground)" }}>
                {isUploadingPhoto ? "Mengunggah foto ke Cloudflare R2..." : "Klik atau seret foto ke sini untuk mengunggah"}
              </p>
              <p className="text-[11px] mt-1" style={{ color: "var(--muted)" }}>
                Format JPG, PNG, WEBP &middot; Maksimal {MAX_PHOTOS} foto ({evidencePhotos.length}/{MAX_PHOTOS} terunggah)
              </p>
            </div>

            {evidencePhotos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {evidencePhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative group rounded-lg border overflow-hidden"
                    style={{ borderColor: "var(--card-border)", background: "var(--surface)" }}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100">
                      <img
                        src={photo.dataUrl}
                        alt={photo.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-2.5 py-1.5 flex items-center justify-between gap-1 bg-white border-t" style={{ borderColor: "var(--card-border)" }}>
                      <span className="text-[10px] truncate flex items-center" style={{ color: "var(--muted)" }}>
                        <ImageIcon className="w-3 h-3 mr-1 shrink-0" />
                        {photo.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        className="p-0.5 rounded hover:bg-red-50 transition-colors shrink-0"
                        style={{ color: "#dc2626" }}
                        title="Hapus foto"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3 pt-1">
          <button type="button" onClick={onCancel} className="px-4 py-2.5 text-xs font-semibold rounded border transition-colors" style={{ borderColor: "var(--card-border)", color: "var(--muted)" }}>
            Batal
          </button>
          <button type="submit" disabled={isSubmitting || isUploadingPhoto} className="flex items-center px-5 py-2.5 text-xs font-semibold rounded text-white transition-opacity hover:opacity-90 disabled:opacity-60" style={{ background: "#1e3a5f" }}>
            <Send className="w-3.5 h-3.5 mr-1.5" /> {isUploadingPhoto ? "Mengunggah Foto..." : isSubmitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan & Kirim Notifikasi"}
          </button>
        </div>
      </form>
    </div>
  );
}
