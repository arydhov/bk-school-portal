"use client";

import React, { useState, useRef } from "react";
import { Student, CounselingReport, DropdownOptions, ProblemLevel, CaseStatus, ProgramCategory, User, EvidencePhoto } from "@/types";
import { CreatableCombobox } from "@/components/ui/CreatableCombobox";
import { findIndicatorDef, getBehaviorItemsForIndicator, getIndicatorsForAspect } from "@/lib/taxonomy";
import { Send, ArrowLeft, AlertCircle, Upload, X, Image as ImageIcon, UserPlus, Info } from "lucide-react";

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
  const [programType, setProgramType] = useState<ProgramCategory>(initialData?.programType || "FULLDAY");
  const [homeroomTeacher, setHomeroomTeacher] = useState(initialData?.homeroomTeacher || "");
  const [aspect, setAspect] = useState(initialData?.aspect || options.aspects[0] || "PRIBADI");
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

  const filteredIndicators = getIndicatorsForAspect(aspect, options.indicators);
  const filteredBehaviorItems = getBehaviorItemsForIndicator(indicator, options.behaviorItems);
  const activeIndicatorDef = findIndicatorDef(indicator);

  const handleSelectAspect = (nextAspect: string) => {
    setAspect(nextAspect);
    const nextIndList = getIndicatorsForAspect(nextAspect, options.indicators);
    if (nextIndList.length > 0) {
      const firstInd = nextIndList[0];
      setIndicator(firstInd);
      const nextItems = getBehaviorItemsForIndicator(firstInd, options.behaviorItems);
      if (nextItems.length > 0) setBehaviorItem(nextItems[0]);
    }
  };

  const handleSelectIndicator = (nextInd: string) => {
    setIndicator(nextInd);
    const nextItems = getBehaviorItemsForIndicator(nextInd, options.behaviorItems);
    if (nextItems.length > 0 && !nextItems.includes(behaviorItem)) {
      setBehaviorItem(nextItems[0]);
    }
  };

  const handleSelectStudent = (name: string) => {
    setStudentName(name);
    const matched = students.find((s) => s.fullName.toLowerCase() === name.trim().toLowerCase());
    if (matched) {
      setClassName(matched.className);
      setHomeroomTeacher(matched.homeroomTeacher);
      if (matched.programType) setProgramType(matched.programType);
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
          programType,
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
        programType,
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
    <div className="flex items-center space-x-3 pb-3.5 mb-5 border-b border-[#eceef1]">
      <span className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold bg-label-primary">
        {num}
      </span>
      <h3 className="text-base font-semibold" style={{ color: "#384551" }}>
        {title}
      </h3>
    </div>
  );

  const levelOptions: { value: ProblemLevel; label: string; activeBg: string }[] = [
    { value: "RINGAN", label: "RINGAN", activeBg: "#71dd37" },
    { value: "SEDANG", label: "SEDANG", activeBg: "#ffab00" },
    { value: "BERAT", label: "BERAT", activeBg: "#ff3e1d" },
    { value: "KHUSUS", label: "KHUSUS (ABK/IS)", activeBg: "#696cff" },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center text-xs font-medium mb-2 text-[#697a8d] hover:text-[#696cff] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Kembali ke Jurnal Konseling
        </button>
        <h2 className="text-xl font-semibold" style={{ color: "#384551" }}>
          {isEditing ? "Edit Laporan Konseling" : "Formulir Laporan Konseling Baru"}
        </h2>
        <p className="text-sm mt-0.5" style={{ color: "#697a8d" }}>
          Isi seluruh kolom bertanda wajib (*) untuk menyimpan laporan dan mengirim notifikasi.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-md flex items-center text-xs font-medium bg-label-danger">
          <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1 */}
        <div className="sneat-card p-6">
          {sectionHeader(1, "Data Identitas Siswa")}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                Tanggal Konseling <span style={{ color: "#ff3e1d" }}>*</span>
              </label>
              <input
                type="date"
                value={counselingDate}
                onChange={(e) => setCounselingDate(e.target.value)}
                required
                className="sneat-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium uppercase tracking-wide" style={{ color: "#566a7f" }}>
                  Nama Siswa <span style={{ color: "#ff3e1d" }}>*</span>
                </label>
                {isNewStudent && (
                  <span className="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded bg-label-primary">
                    <UserPlus className="w-2.5 h-2.5 mr-1" /> Siswa Baru
                  </span>
                )}
              </div>
              <CreatableCombobox
                placeholder="Pilih atau ketik nama siswa baru..."
                options={studentOptions}
                value={studentName}
                onChange={handleSelectStudent}
                onAddNew={(newName) => setStudentName(newName)}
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
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "#566a7f" }}>
                Kategori Program Siswa
              </label>
              <div className="grid grid-cols-2 gap-3 max-w-sm">
                {(["FULLDAY", "BOARDING"] as ProgramCategory[]).map((cat) => {
                  const active = programType === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProgramType(cat)}
                      className="py-2 px-3 rounded-md border text-xs font-semibold transition-all text-center"
                      style={{
                        background: active ? "#696cff" : "#ffffff",
                        color: active ? "#ffffff" : "#566a7f",
                        borderColor: active ? "#696cff" : "#d9dee3",
                      }}
                    >
                      {cat === "FULLDAY" ? "FULLDAY (Reguler)" : "BOARDING (Ma'had)"}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2 */}
        <div className="sneat-card p-6">
          {sectionHeader(2, "Klasifikasi Masalah (Standar SAC GIS 2)")}
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <CreatableCombobox
                label="Aspek Masalah"
                options={options.aspects}
                value={aspect}
                onChange={handleSelectAspect}
                onAddNew={(v) => onAddNewOption("aspects", v)}
                required
              />
              <CreatableCombobox
                label="Indikator Masalah"
                options={filteredIndicators}
                value={indicator}
                onChange={handleSelectIndicator}
                onAddNew={(v) => onAddNewOption("indicators", v)}
                required
              />
            </div>
            {activeIndicatorDef && (
              <div className="p-3 rounded-md bg-[#f5f5f9] border border-[#eceef1] flex items-start gap-2.5 text-xs">
                <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "#696cff" }} />
                <div>
                  <span className="font-semibold" style={{ color: "#384551" }}>
                    {activeIndicatorDef.label}:
                  </span>{" "}
                  <span style={{ color: "#697a8d" }}>{activeIndicatorDef.description}</span>
                </div>
              </div>
            )}
            <CreatableCombobox
              label="Item Perilaku"
              options={filteredBehaviorItems}
              value={behaviorItem}
              onChange={setBehaviorItem}
              onAddNew={(v) => onAddNewOption("behaviorItems", v)}
              required
            />
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide mb-2" style={{ color: "#566a7f" }}>
                Level Masalah <span style={{ color: "#ff3e1d" }}>*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {levelOptions.map((opt) => {
                  const active = problemLevel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setProblemLevel(opt.value)}
                      className="py-2.5 px-3 rounded-md border text-xs font-semibold transition-all text-center"
                      style={{
                        background: active ? opt.activeBg : "#ffffff",
                        color: active ? "#ffffff" : "#566a7f",
                        borderColor: active ? opt.activeBg : "#d9dee3",
                        boxShadow: active ? "0 2px 6px rgba(67,89,113,0.18)" : "none",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Section 3 */}
        <div className="sneat-card p-6">
          {sectionHeader(3, "Pelaksanaan & BAP")}
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <CreatableCombobox
                label="Metode Konseling"
                options={options.methods}
                value={counselingMethod}
                onChange={setCounselingMethod}
                onAddNew={(v) => onAddNewOption("methods", v)}
              />
              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#a1acb8" }}>
                  Counselor In Charge
                </label>
                <div className="px-3.5 py-2.5 rounded-md bg-[#f5f5f9] text-sm font-medium" style={{ color: "#566a7f" }}>
                  {currentUser.fullName}
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                BAP / Kronologi Kasus <span style={{ color: "#ff3e1d" }}>*</span>
              </label>
              <textarea
                rows={5}
                value={bapContent}
                onChange={(e) => setBapContent(e.target.value)}
                placeholder="Kronologi kejadian, saksi, dan temuan pemeriksaan..."
                required
                className="sneat-input px-3.5 py-2.5 text-sm leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* Section 4 */}
        <div className="sneat-card p-6">
          {sectionHeader(4, "Arahan Konselor & Tindakan")}
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                Arahan / Solusi Konselor <span style={{ color: "#ff3e1d" }}>*</span>
              </label>
              <textarea
                rows={4}
                value={counselorAdvice}
                onChange={(e) => setCounselorAdvice(e.target.value)}
                placeholder="Rekomendasi tindak lanjut, saran, atau pasal tata tertib..."
                required
                className="sneat-input px-3.5 py-2.5 text-sm leading-relaxed"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: "#566a7f" }}>
                  Status Kasus
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CaseStatus)}
                  className="sneat-input px-3.5 py-2.5 text-sm"
                >
                  <option value="MONITORING">MONITORING</option>
                  <option value="CASE CLOSED">CASE CLOSED</option>
                  <option value="REFERRAL">REFERRAL</option>
                  {initialData?.status === "CLEAR" && (
                    <option value="CLEAR">CLEAR</option>
                  )}
                </select>
              </div>
              <CreatableCombobox
                label="Tindakan"
                options={options.actions}
                value={action}
                onChange={setAction}
                onAddNew={(v) => onAddNewOption("actions", v)}
              />
            </div>
          </div>
        </div>

        {/* Section 5: Upload Bukti Foto */}
        <div className="sneat-card p-6">
          {sectionHeader(5, "Bukti Konseling (Foto Dokumentasi — Cloudflare R2)")}
          <div className="space-y-4">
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
              className="p-7 rounded-lg border-2 border-dashed text-center cursor-pointer transition-colors"
              style={{
                borderColor: isDragging ? "#696cff" : "#d9dee3",
                background: isDragging ? "#e7e7ff" : "#f5f5f9",
              }}
            >
              <div className="w-11 h-11 rounded-lg bg-label-primary mx-auto mb-3 flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold" style={{ color: "#384551" }}>
                {isUploadingPhoto
                  ? "Mengunggah foto ke Cloudflare R2..."
                  : "Klik atau seret foto ke sini untuk mengunggah"}
              </p>
              <p className="text-xs mt-1" style={{ color: "#a1acb8" }}>
                Format JPG, PNG, WEBP &middot; Maksimal {MAX_PHOTOS} foto ({evidencePhotos.length}/{MAX_PHOTOS} terunggah)
              </p>
            </div>

            {evidencePhotos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-1">
                {evidencePhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative rounded-lg border border-[#eceef1] overflow-hidden bg-[#f5f5f9]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="px-3 py-2 flex items-center justify-between gap-1 bg-white border-t border-[#eceef1]">
                      <span className="text-xs truncate flex items-center" style={{ color: "#697a8d" }}>
                        <ImageIcon className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                        {photo.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        className="p-1 rounded text-[#ff3e1d] hover:bg-[#ffe0db] transition-colors shrink-0"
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
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 text-sm font-medium rounded-md border border-[#d9dee3] bg-white text-[#566a7f] hover:bg-[#f5f5f9] transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting || isUploadingPhoto}
            className="sneat-btn-primary flex items-center px-5 py-2.5 text-sm font-medium rounded-md disabled:opacity-60"
          >
            <Send className="w-4 h-4 mr-1.5" />{" "}
            {isUploadingPhoto
              ? "Mengunggah Foto..."
              : isSubmitting
                ? "Menyimpan..."
                : isEditing
                  ? "Simpan Perubahan"
                  : "Simpan & Kirim Notifikasi"}
          </button>
        </div>
      </form>
    </div>
  );
}
