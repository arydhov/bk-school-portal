export interface ProgramStructureRow {
  no: number;
  bidang: string;
  komponen: string;
  kelas: string;
  fokus: string;
  paket: string;
}

export interface RplMatrixRow {
  komponen: string;
  kelas10: string;
  kelas11: string;
  kelas12: string;
}

export interface TkaSulinjarModule {
  no: number;
  komponen: string;
  topik: string;
  tujuan: string;
  metode: string;
  media: string;
  langkah: string;
  evaluasi: string;
}

export interface SulinjarDeepModule {
  no: number;
  topik: string;
  capaian: string;
  mindful: string;
  meaningful: string;
  joyful: string;
  asesmen: string;
}

export interface PtnComparisonRow {
  indikator: string;
  snbp: string;
  snbt: string;
  mandiri: string;
}

export interface PtnTimelineRow {
  periode: string;
  jalur: string;
  kegiatan: string;
  peran: string;
}

export interface TopPtnRequirement {
  kampus: string;
  peringkat: string;
  jalur: string;
  persyaratan: string;
  targetNilai: string;
  prodiFavorit: string;
}

export interface MentalHealthStage {
  tahap: string;
  uraian: string;
  metode: string;
  tujuan: string;
}

export interface LegalBullyingRow {
  kategori: string;
  modus: string;
  dampak: string;
  hukum: string;
  sanksi: string;
  penanganan: string;
}

export const RPL_SCHOOL_INFO = {
  title: "PROGRAM BIMBINGAN DAN KONSELING (BK) — DEEP LEARNING",
  subtitle: "Panduan Rencana Pelaksanaan Layanan (RPL) & Strategi Masuk PTN TA 2026/2027",
  principal: "Dwi Kurniawati, S.Pd., Gr.",
  counselor: "Janice Omar Javier, S.Psi.",
  approach: "Deep Learning (Mindful, Meaningful, Joyful Learning)",
  target: "Siswa Kelas 10, 11, dan 12 SMA",
  focus: "Personality (Pribadi-Sosial) & Career (Karir & Perguruan Tinggi)",
};

export const PROGRAM_STRUCTURE_ROWS: ProgramStructureRow[] = [
  {
    no: 1,
    bidang: "Personality (Pribadi)",
    komponen: "Layanan Dasar & Responsif",
    kelas: "Kelas 10",
    fokus: "Mindful: Mengenali Kepribadian, Emosi, & Self-Awareness",
    paket: "1 Paket Lengkap",
  },
  {
    no: 2,
    bidang: "Personality (Pribadi)",
    komponen: "Layanan Dasar & Pengembangan",
    kelas: "Kelas 11",
    fokus: "Meaningful: Refleksi Nilai Diri, Resiliensi & Interaksi Sosial",
    paket: "1 Paket Lengkap",
  },
  {
    no: 3,
    bidang: "Personality (Pribadi)",
    komponen: "Layanan Pemfokusan & Perencanaan",
    kelas: "Kelas 12",
    fokus: "Joyful: Self-Mastery, Mental Toughness & Kematangan Diri",
    paket: "1 Paket Lengkap",
  },
  {
    no: 4,
    bidang: "Career (Karir)",
    komponen: "Layanan Dasar & Perencanaan",
    kelas: "Kelas 10",
    fokus: "Mindful: Eksplorasi Bakat, Minat & Pengenalan Dunia Kerja",
    paket: "1 Paket Lengkap",
  },
  {
    no: 5,
    bidang: "Career (Karir)",
    komponen: "Layanan Perencanaan Individual",
    kelas: "Kelas 11",
    fokus: "Meaningful: Perencanaan Program Studi & Jurusan PTN/PTS",
    paket: "1 Paket Lengkap",
  },
  {
    no: 6,
    bidang: "Career (Karir)",
    komponen: "Layanan Pemfokusan Karir",
    kelas: "Kelas 12",
    fokus: "Joyful: Strategi Jalur Masuk PTN (SNBP, SNBT, Mandiri)",
    paket: "1 Paket Lengkap",
  },
  {
    no: 7,
    bidang: "PTN & Kampus Top",
    komponen: "Layanan Spesialisasi PTN",
    kelas: "Kelas 12",
    fokus: "Persyaratan & Strategi Tembus 5 Kampus Terbaik Indonesia",
    paket: "1 Guidebook & Timeline",
  },
];

export const RPL_PERSONALITY_ROWS: RplMatrixRow[] = [
  {
    komponen: "Topik / Judul Layanan",
    kelas10: "Mengenal Diri dan Mengelola Emosi Secara Sadar (Mindful Self-Awareness)",
    kelas11: "Membangun Resiliensi dan Nilai-Nilai Diri (Meaningful Values & Identity)",
    kelas12: "Kematangan Emosi, Self-Mastery, dan Resiliensi Akhir SMA (Joyful Growth)",
  },
  {
    komponen: "Tujuan Layanan (TP)",
    kelas10: "1. Mengidentifikasi tipe kepribadian dan gaya belajar secara mindful.\n2. Menerapkan regulasi emosi saat menghadapi tekanan belajar.",
    kelas11: "1. Merefleksikan nilai hidup (values) dan prinsip diri.\n2. Merancang strategi koping stres dan resiliensi sosial.",
    kelas12: "1. Menunjukkan kematangan emosi dan kepemimpinan diri (self-mastery).\n2. Siap mental menghadapi transisi kelulusan dan ujian PTN.",
  },
  {
    komponen: "Pendekatan Deep Learning",
    kelas10: "MINDFUL LEARNING: Mindfulness breathing (STOP), self-reflection jurnal kepribadian, kesadaran atas reaksi emosional.",
    kelas11: "MEANINGFUL LEARNING: Value Sorting Card Game, diskusi makna kegagalan & ketangguhan, refleksi pengalaman personal.",
    kelas12: "JOYFUL LEARNING: Positive Self-Talk & Reframing, visualisasi masa depan sukses, Gratitude Journaling.",
  },
  {
    komponen: "Media & Evaluasi",
    kelas10: "Jurnal Kepribadian & Kartu Emosi — Skala Kesadaran Diri & Jurnal Refleksi",
    kelas11: "Value Card Deck & Studi Kasus Resiliensi — Portofolio Nilai Hidup & Koping Stres",
    kelas12: "Vision Board & Commitment Sheet — Kesiapan Transisi & Mental Mastery",
  },
];

export const RPL_CAREER_ROWS: RplMatrixRow[] = [
  {
    komponen: "Topik / Judul Layanan",
    kelas10: "Eksplorasi Minat, Bakat, dan Pemetaan Karir Masa Depan",
    kelas11: "Perencanaan Program Studi, Jurusan, dan Karir Industri 4.0",
    kelas12: "Strategi Tembus PTN Impian (SNBP, SNBT, & Mandiri)",
  },
  {
    komponen: "Tujuan Layanan (TP)",
    kelas10: "1. Mengenali keterkaitan bakat, minat, dan pilihan karir.\n2. Menyusun pohon karir (Career Tree) pribadi.",
    kelas11: "1. Memetakan jurusan PTN/PTS sesuai profil diri.\n2. Memahami persyaratan akademik & kualifikasi karir.",
    kelas12: "1. Menyusun strategi rasionalisasi nilai SNBP.\n2. Memiliki rencana aksi konkrit lulus SNBT/Mandiri.",
  },
  {
    komponen: "Aktivitas Inti",
    kelas10: "Tes RIASEC (Holland Code), mengelompokkan karir, menggambar 'Pohon Karir' potensi & target.",
    kelas11: "Eksplorasi Portal SNPMB, membuat 'Major & University Matrix' (3 Opsi), validasi minat vs ekspektasi orang tua.",
    kelas12: "Bedah strategi 3 jalur PTN, analisis rasionalisasi nilai rapor, pemetaan skor UTBK, menyusun 'PTN Success Roadmap'.",
  },
  {
    komponen: "Media & Evaluasi",
    kelas10: "Lembar Tes RIASEC, Template Pohon Karir — Kelengkapan Pohon Karir",
    kelas11: "Portal SNPMB, Matrix Sheet, Guidebook PTN — Kelayakan Major Matching",
    kelas12: "Rasionalisasi Nilai, Grafik Target UTBK — Kesesuaian Target & Capaian Akademik",
  },
];

export const RPL_TKA_MODULES: TkaSulinjarModule[] = [
  {
    no: 1,
    komponen: "Persiapan TKA (Tes Kemampuan Akademik)",
    topik: "Strategi & Manajemen Waktu Menghadapi TKA Kelas 12",
    tujuan: "Memahami struktur ujian TKA, mengidentifikasi kelemahan akademik, serta menyusun jadwal belajar mandiri secara terstruktur.",
    metode: "Ceramah Interaktif, Bimbingan Kelompok, Diskusi Soal",
    media: "PowerPoint TKA, Modul Latihan Soal, Timer Exam",
    langkah: "Pendahuluan (10'): Orientasi TKA. Inti (30'): Bedah tipe soal & strategi pengerjaan cepat + jadwal tryout. Penutup (5'): Refleksi & penugasan mandiri.",
    evaluasi: "Keaktifan diskusi & kelengkapan lembar kerja target skor TKA individu.",
  },
  {
    no: 2,
    komponen: "Pelaksanaan Sulinjar (Survei Lingkungan Belajar)",
    topik: "Pemahaman & Kesiapan Menghadapi Survei Lingkungan Belajar",
    tujuan: "Memahami tujuan Sulinjar Kemendikbud/Kemenristek serta mengisi survei dengan jujur, obyektif, dan bertanggung jawab.",
    metode: "Sosialisasi, Praktik Pengisian Bersama, Q&A",
    media: "Web Portal Sulinjar, Laptop/HP, Panduan Pengisian",
    langkah: "Pendahuluan (10'): Fungsi Sulinjar bagi mutu sekolah. Inti (30'): Panduan login, indikator iklim belajar & keamanan, pendampingan. Penutup (5'): Verifikasi submit.",
    evaluasi: "Kelancaran teknis & 100% siswa kelas 12 menyelesaikan Sulinjar tepat waktu.",
  },
  {
    no: 3,
    komponen: "Pengembangan Karir pasca-TKA & Sulinjar",
    topik: "Peta Jalan Layanan Bimbingan Karir & Kesiapan PTN/Kerja",
    tujuan: "Menghubungkan hasil TKA dan Sulinjar dengan pemilihan prodi serta kesiapan mental menghadapi ujian masuk perguruan tinggi.",
    metode: "Konseling Kelompok / Bimbingan Klasikal",
    media: "Matriks Pilihan Prodi, Lembar Self-Assessment",
    langkah: "Pendahuluan (5'): Review hasil simulasi TKA. Inti (35'): Analisis peluang berdasarkan Tryout TKA & kendala belajar. Penutup (5'): Penyusunan Action Plan personal.",
    evaluasi: "Keterbukaan menyampaikan kendala belajar & dokumen target prodi realistis.",
  },
];

export const SULINJAR_DEEP_MODULES: SulinjarDeepModule[] = [
  {
    no: 1,
    topik: "Mastering TKA dengan Kesadaran Diri & Self-Efficacy",
    capaian: "Meta-kognisi: memahami pola berpikir saat memecahkan soal rumit, mengelola kecemasan ujian, dan membangun motivasi intrinsik.",
    mindful: "Mindful Breathing sebelum latihan soal, analisis emosi saat soal sulit, Focus State Pomodoro 25 menit bebas gadget.",
    meaningful: "Menghubungkan TKA dengan impian karir & kontribusi sosial; mengkaji kegunaan analisis TKA di dunia kerja nyata.",
    joyful: "Gamifikasi latihan TKA (Kahoot/Quizizz), peer teaching strategi soal unik, apresiasi peningkatan proses.",
    asesmen: "Self-Efficacy Scale & Personal TKA Blueprint.",
  },
  {
    no: 2,
    topik: "Sulinjar sebagai Sarana Suara Siswa (Student Voice & Agency)",
    capaian: "Menyadari peran penting sebagai agen perubahan menciptakan sekolah aman, inklusif, dan kondusif lewat umpan balik bermakna.",
    mindful: "Refleksi sadar dinamika sosial & keamanan sekolah; menghilangkan rasa takut dalam memberi feedback jujur.",
    meaningful: "Menghubungkan indikator Sulinjar (Kebhinekaan, Bullying, Iklim Belajar) dengan kesejahteraan mental & perbaikan sekolah.",
    joyful: "Interactive Voice Cafe sebelum pengisian survei & Papan Harapan Digital kolaboratif.",
    asesmen: "Jurnal Refleksi Kebhinekaan & 100% submit + Rekomendasi Suara Siswa.",
  },
  {
    no: 3,
    topik: "Resiliensi Mental & Future Orientation Pasca-TKA/Sulinjar",
    capaian: "Memiliki ketahanan mental (grit), regulasi emosi matang, dan optimisme tinggi melangkah ke perguruan tinggi pilihan.",
    mindful: "Mindful Future Visualization; mengakui rasa takut gagal lalu mengubahnya menjadi energi aksi.",
    meaningful: "Menyusun Life Goals berbasis prinsip Ikigai (menyelaraskan bakat, TKA, prodi impian, dan kebermanfaatan).",
    joyful: "Vision Board Party kreatif bersama teman & saling memberi kartu apresiasi kelas 12.",
    asesmen: "Portofolio Ikigai & Psychological Well-Being Evaluation.",
  },
];

export const PTN_COMPARISON_ROWS: PtnComparisonRow[] = [
  {
    indikator: "Kuota Minimal",
    snbp: "20% dari total kuota PTN",
    snbt: "40% dari total kuota PTN",
    mandiri: "Maksimal 30% (PTNBH hingga 50%)",
  },
  {
    indikator: "Basis Penilaian Utama",
    snbp: "Nilai Rapor Sem. 1–5 + Prestasi Akademik/Non-Akademik + Akreditasi Sekolah",
    snbt: "Skor UTBK: TPS, Literasi Bahasa Indonesia/Inggris, & Penalaran Matematika",
    mandiri: "Nilai UTBK, Tes Tulis Mandiri, Rapor, dan/atau Portofolio",
  },
  {
    indikator: "Biaya Pendaftaran",
    snbp: "Gratis (Ditanggung Pemerintah)",
    snbt: "Rp 200.000,- (Ditanggung Peserta)",
    mandiri: "Variatif (Rp 250.000 – Rp 750.000)",
  },
  {
    indikator: "Persyaratan Peserta",
    snbp: "Siswa Eligible Kelas 12 (Kuota Akreditasi A=40%, B=25%, C=5%)",
    snbt: "Siswa Kelas 12 & Lulusan Gap Year (maks. 2–3 tahun terakhir)",
    mandiri: "Lulusan SMA/MA/SMK tahun berjalan dan Gap Year",
  },
  {
    indikator: "Strategi Kelulusan",
    snbp: "Konsistensi rapor, jurusan linier, pemetaan alumni di PTN target",
    snbt: "Mastery soal TPS, manajemen waktu UTBK, target skor > 650–700+",
    mandiri: "Materi ujian mandiri PTN tujuan & optimasi skor UTBK",
  },
  {
    indikator: "Ketentuan Khusus",
    snbp: "Jika Diterima, TIDAK BISA mendaftar SNBT maupun Mandiri di PTN manapun",
    snbt: "Dapat memilih hingga 4 program studi (2 Sarjana + 2 Vokasi)",
    mandiri: "Skema biaya kuliah menggunakan IPI/SPI (Uang Pangkal) + UKT",
  },
];

export const PTN_TIMELINE_ROWS: PtnTimelineRow[] = [
  { periode: "Desember", jalur: "SNPMB / Sekolah", kegiatan: "Pengumuman Kuota Sekolah & Pembuatan Akun SNPMB Sekolah", peran: "BK mengecek akreditasi & menghitung kuota eligible siswa." },
  { periode: "Januari", jalur: "SNBP", kegiatan: "Registrasi Akun SNPMB Siswa & Penetapan Siswa Eligible", peran: "Siswa registrasi akun; BK menetapkan daftar eligible resmi." },
  { periode: "Januari – Februari", jalur: "SNBP", kegiatan: "Pengisian PDSS oleh Sekolah & Pendaftaran SNBP oleh Siswa", peran: "BK mendampingi pemilihan jurusan; siswa unggah sertifikat prestasi." },
  { periode: "Februari", jalur: "SNPMB / UTBK", kegiatan: "Registrasi Akun SNPMB untuk Pendaftar UTBK-SNBT", peran: "Siswa non-eligible atau pendaftar SNBT menuntaskan akun." },
  { periode: "Maret", jalur: "SNBP", kegiatan: "Pengumuman Hasil Seleksi SNBP", peran: "Lulus → registrasi ulang; belum lulus → fokus penuh SNBT." },
  { periode: "Maret – April", jalur: "SNBT", kegiatan: "Pendaftaran UTBK-SNBT & Pembayaran Biaya Ujian", peran: "Pemilihan pusat UTBK dan prodi (maks. 4 pilihan)." },
  { periode: "Mei", jalur: "SNBT", kegiatan: "Pelaksanaan UTBK Gelombang I & II", peran: "Pendampingan mental & kesiapan teknis ujian oleh BK." },
  { periode: "Juni", jalur: "SNBT", kegiatan: "Pengumuman Hasil SNBT & Unduh Sertifikat UTBK", peran: "Unduh skor UTBK untuk strategi jalur Mandiri PTN." },
  { periode: "Juni – Juli", jalur: "Mandiri", kegiatan: "Seleksi Mandiri PTN (SIMAK UI, SMUP, SM UNDIP, UTUL, dll.)", peran: "Pendaftaran dengan skor UTBK atau tes mandiri PTN." },
  { periode: "Juli – Agustus", jalur: "Mandiri / Diterima", kegiatan: "Pengumuman Mandiri & Registrasi Mahasiswa Baru", peran: "Finalisasi pencatatan kelulusan ke Database Alumni SAC." },
];

export const TOP_5_PTN_REQUIREMENTS: TopPtnRequirement[] = [
  {
    kampus: "Universitas Indonesia (UI) — Depok / Jakarta",
    peringkat: "#1 Indonesia · Top World Ranking PTNBH",
    jalur: "1. SNBP · 2. SNBT · 3. SIMAK UI (Mandiri) · 4. PPKB & Talent Scouting",
    persyaratan: "Lulusan SMA/MA/SMK, portofolio untuk seni/olahraga, SIMAK UI menguji kemampuan dasar & akademis, bebas narkoba & sehat jasmani.",
    targetNilai: "SNBP: Rapor > 88–92 + Sertifikat Nasional/Intl.\nUTBK-SNBT: Skor ≥ 680–740+",
    prodiFavorit: "Kedokteran, Ilmu Hukum, Akuntansi, Manajemen, Teknik Informatika, Psikologi",
  },
  {
    kampus: "Universitas Gadjah Mada (UGM) — Yogyakarta",
    peringkat: "#2 Indonesia · PTNBH Unggulan",
    jalur: "1. SNBP · 2. SNBT · 3. UM-UGM CBT · 4. Penelusuran Bibit Unggul (PBU)",
    persyaratan: "Lulusan SMA 3 tahun terakhir (Mandiri), UM-UGM CBT memadukan skor UTBK + tes tulis UGM, jalur PBU memerlukan rekomendasi sekolah & piagam juara.",
    targetNilai: "SNBP: Rapor > 87–91 + Konsistensi Grafik\nUTBK-SNBT: Skor ≥ 670–730+",
    prodiFavorit: "Kedokteran, Farmasi, Teknik Sipil, Hukum, Hubungan Internasional, Psikologi",
  },
  {
    kampus: "Institut Teknologi Bandung (ITB) — Bandung",
    peringkat: "#3 Indonesia · Institut Teknik Terbaik",
    jalur: "1. SNBP · 2. SNBT · 3. Seleksi Mandiri ITB (SM-ITB) · 4. IUP ITB",
    persyaratan: "Pemilihan berbasis Fakultas/Sekolah (bukan prodi langsung), wajib portofolio FSRD, SM-ITB menilai UTBK + rapor + ujian gambar/seni.",
    targetNilai: "SNBP: Mat/Fisika/Kimia > 90+\nUTBK-SNBT: Skor ≥ 685–750+ (STEI, FTTM, FK)",
    prodiFavorit: "STEI (Informatika/Elektro), FTTM, SBM (Manajemen), FSRD, FTMD, SF (Farmasi)",
  },
  {
    kampus: "IPB University — Bogor",
    peringkat: "#4 Indonesia · Inovasi & Agromaritim",
    jalur: "1. SNBP · 2. SNBT · 3. SM-IPB (Mandiri) · 4. Ketua OSIS & PIN",
    persyaratan: "Jalur Ketua OSIS khusus mantan Ketua OSIS SMA/MA, jalur PIN dengan sertifikat kejuaraan nasional/internasional, SM-IPB tes online atau skor UTBK.",
    targetNilai: "SNBP: Rapor > 85–89\nUTBK-SNBT: Skor ≥ 640–700+",
    prodiFavorit: "Kedokteran Hewan, Ilmu Komputer, Sekolah Bisnis, Teknologi Pangan, Aktuaria",
  },
  {
    kampus: "Universitas Airlangga (UNAIR) — Surabaya",
    peringkat: "#5 Indonesia · Ekselensi Kesehatan & Sosial",
    jalur: "1. SNBP · 2. SNBT · 3. Mandiri UNAIR · 4. Golden Ticket UNAIR",
    persyaratan: "Golden Ticket untuk prestasi luar biasa (kejuaraan, keagamaan, OSIS), Mandiri tes tulis atau UTBK, kualifikasi kesehatan ketat untuk prodi medis.",
    targetNilai: "SNBP: Rapor > 86–90\nUTBK-SNBT: Skor ≥ 650–720+",
    prodiFavorit: "Kedokteran, Farmasi, Kesehatan Masyarakat, Akuntansi, Hukum, Psikologi",
  },
];

export const RPL_MENTAL_HEALTH_STAGES: MentalHealthStage[] = [
  {
    tahap: "1. Standar Kompetensi (SKKPD)",
    uraian: "Kesadaran tanggung jawab sosial & kematangan emosi: siswa mengendalikan emosi, menghargai sesama, dan memahami dampak hukum perundungan.",
    metode: "Diskusi & Analisis Kasus",
    tujuan: "Kesadaran Etis & Emosional",
  },
  {
    tahap: "2. Tujuan Layanan (TP)",
    uraian: "Mindful: mengenali bullying fisik/verbal/cyber/deepfake AI. Meaningful: menganalisis dampak psikologis & hukum UU ITE. Joyful: komitmen anti-bullying.",
    metode: "Presentasi, Quiz, Case Study",
    tujuan: "Pemahaman & Perubahan Perilaku",
  },
  {
    tahap: "3. Tahap Awal (Mindful — 15')",
    uraian: "Salam, doa, ice breaking kesadaran diri (Mindful Breathing), menghadirkan fokus penuh siswa, dan memantik pertanyaan seputar kesehatan mental.",
    metode: "Mindful Breathing, Video Pemantik",
    tujuan: "Fokus Emosional & Kesiapan Mental",
  },
  {
    tahap: "4. Inti 1: Refleksi Kasus (Meaningful — 30')",
    uraian: "Kelompok menganalisis studi kasus bullying & kejahatan teknologi (deepfake cyberbullying), dampak psikologis korban, dan pasal UU ITE / KUHP.",
    metode: "Studi Kasus Kelompok & LKS",
    tujuan: "Pemaknaan Mendalam & Empati",
  },
  {
    tahap: "5. Inti 2: Solusi & Kampanye (Joyful — 30')",
    uraian: "Menyusun Peta Dampak & Solusi serta deklarasi anti-bullying, kampanye poster aksi cepat tanggap, dan presentasi apresiatif.",
    metode: "Roleplay, Poster Kampanye",
    tujuan: "Kolaborasi & Komitmen Positif",
  },
  {
    tahap: "6. Penutup & Evaluasi Diri (15')",
    uraian: "Kesimpulan bersama, pengisian Self-Reflection Checklist kesehatan mental & sikap anti-bullying, serta penguatan moral dari Guru BK.",
    metode: "Jurnal Refleksi & Self-Assessment",
    tujuan: "Internalisasi Nilai & Komitmen Diri",
  },
];

export const BULLYING_LAW_MATRIX: LegalBullyingRow[] = [
  {
    kategori: "Deepfake Pornografi / Non-Consensual Content",
    modus: "Rekayasa AI (GAN/Image Generator) untuk memasang wajah korban ke konten asusila tanpa izin dan menyebarkannya di grup/media sosial.",
    dampak: "PTSD, trauma berat, kecenderungan menyakiti diri, isolasi sosial, hilangnya kepercayaan diri.",
    hukum: "UU ITE No. 19/2016 Pasal 27 Ayat (1) & UU TPKS No. 12/2022 Pasal 14",
    sanksi: "Penjara paling lama 6 tahun dan/atau denda maksimal Rp 1 Miliar.",
    penanganan: "Pendampingan trauma psikologis oleh Guru BK, koordinasi Unit PPA POLRI, perlindungan identitas korban, dan takedown konten digital.",
  },
  {
    kategori: "Deepfake Voice Cloning / Pencemaran Nama Baik",
    modus: "Kloning suara korban memakai sampel audio AI untuk membuat rekaman palsu berisi hinaan atau ujaran kebencian guna merusak reputasi.",
    dampak: "Anxiety disorder, depresi, ketakutan berinteraksi, rusaknya relasi sebaya.",
    hukum: "UU ITE Pasal 27 Ayat (3) jo. Pasal 45 Ayat (3) & KUHP Pasal 310/311",
    sanksi: "Penjara paling lama 4 tahun dan/atau denda maksimal Rp 750 Juta.",
    penanganan: "Konseling individu, klarifikasi kolektif sekolah, edukasi validasi media digital, tindakan tegas manajemen sekolah.",
  },
  {
    kategori: "Cyberbullying AI / Generative Harassment",
    modus: "Menggunakan bot/skrip terkoordinasi berbasis AI untuk membanjiri akun korban dengan komentar kebencian, ancaman, dan perundungan.",
    dampak: "Depresi berat, gangguan tidur, penurunan prestasi akademik drastis, rasa tidak berdaya.",
    hukum: "UU ITE Pasal 27A & Pasal 29 tentang Ancaman Kekerasan Online",
    sanksi: "Penjara 4–6 tahun dan/atau denda Rp 750 Juta – Rp 1 Miliar.",
    penanganan: "Blokir akun serangan, edukasi cyber hygiene, pendampingan emosional rutin, dan mediasi orang tua.",
  },
  {
    kategori: "Impersonasi Digital & Doxxing Berbasis AI",
    modus: "Membuat akun/profil tiruan korban untuk pencurian identitas lalu menyebarkan data pribadi (Doxxing) demi memancing fitnah.",
    dampak: "Paranoia, rasa tidak aman, serangan panik, hilangnya privasi.",
    hukum: "UU PDP No. 27/2022 Pasal 65 & UU ITE Pasal 30",
    sanksi: "Penjara paling lama 5 tahun dan/atau denda hingga Rp 5 Miliar.",
    penanganan: "Pelaporan ke Kominfo/Cyber Crime, pengamanan akun pribadi, konseling trauma, pembinaan empati digital.",
  },
  {
    kategori: "Bullying Verbal & Relasional Langsung (Offline)",
    modus: "Ejekan nama orang tua, penguncilan dari kelompok belajar, serta intimidasi fisik/verbal di lingkungan sekolah.",
    dampak: "Rendahnya self-esteem, takut datang ke sekolah (school refusal), gejala psikosomatis.",
    hukum: "UU Perlindungan Anak No. 35/2014 Pasal 76C jo. Pasal 80 & KUHP Pasal 335",
    sanksi: "Sanksi Pidana Anak / Restorative Justice, sanksi disiplin sekolah hingga pengembalian ke orang tua.",
    penanganan: "Konseling kelompok, penerapan aturan anti-bullying sekolah, dan sanksi berjenjang disetujui Kepala Sekolah.",
  },
];

export const RPL_SELF_ASSESSMENT = [
  "Saya memahami bahaya cyberbullying, termasuk ancaman rekayasa AI / Deep Learning terhadap teman.",
  "Saya mengetahui sanksi hukum dan pasal UU ITE yang mengatur kejahatan digital dan perundungan.",
  "Saya mampu mengenali tanda-tanda gangguan kesehatan mental pada diri sendiri maupun teman sebaya.",
  "Saya berkomitmen untuk tidak pernah menjadi pelaku perundungan, baik secara langsung maupun online.",
  "Saya tahu langkah pelaporan yang harus dilakukan ke Guru BK (Mr. Janice Omar Javier) jika melihat tindakan bullying.",
];

export const RPL_REFLECTION_PROMPTS = [
  {
    dimensi: "Mindful (Kesadaran Diri)",
    pertanyaan: "Bagaimana perasaanmu setelah mempelajari dampak nyata bullying dan bahaya rekayasa AI terhadap kesehatan mental temanmu?",
  },
  {
    dimensi: "Meaningful (Pemaknaan)",
    pertanyaan: "Hal paling berharga atau pelajaran hukum apa yang mengubah cara pandangmu dalam bermedia sosial dan berinteraksi sehari-hari?",
  },
  {
    dimensi: "Joyful & Action (Komitmen)",
    pertanyaan: "Tindakan nyata dan positif apa yang akan kamu lakukan mulai hari ini untuk menciptakan suasana kelas yang aman, ramah, dan bebas bullying?",
  },
];
