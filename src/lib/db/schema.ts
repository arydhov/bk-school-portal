import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  date,
  boolean,
  jsonb,
  unique,
  index,
} from "drizzle-orm/pg-core";

// 1. MASTER UNIT SEKOLAH & TAHUN AJARAN
export const schoolUnits = pgTable("school_units", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 30 }).notNull().unique(),
  name: varchar("name", { length: 150 }).notNull(),
  address: text("address"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const academicYears = pgTable(
  "academic_years",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    schoolUnitId: uuid("school_unit_id")
      .notNull()
      .references(() => schoolUnits.id),
    name: varchar("name", { length: 50 }).notNull(),
    semester: varchar("semester", { length: 20 }).notNull(),
    isActive: boolean("is_active").default(false),
    startDate: date("start_date"),
    endDate: date("end_date"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [unique().on(t.schoolUnitId, t.name, t.semester)]
);

export const classes = pgTable("classes", {
  id: uuid("id").defaultRandom().primaryKey(),
  schoolUnitId: uuid("school_unit_id").references(() => schoolUnits.id),
  academicYearId: uuid("academic_year_id").references(() => academicYears.id),
  gradeLevel: varchar("grade_level", { length: 10 }).default("XII"),
  className: varchar("class_name", { length: 50 }).notNull().unique(),
  homeroomTeacherName: varchar("homeroom_teacher_name", { length: 150 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// 2. USERS & RBAC
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 150 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  fullName: varchar("full_name", { length: 150 }).notNull(),
  role: varchar("role", { length: 30 }).notNull(), // 'BK', 'BOD', 'WALI_MURID'
  phoneNumber: varchar("phone_number", { length: 25 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// 3. STUDENTS, PROFILING & PARENT RELATIONS
export const students = pgTable("students", {
  id: uuid("id").defaultRandom().primaryKey(),
  schoolUnitId: uuid("school_unit_id").references(() => schoolUnits.id),
  nis: varchar("nis", { length: 30 }).notNull().unique(),
  fullName: varchar("full_name", { length: 150 }).notNull(),
  className: varchar("class_name", { length: 50 }).notNull(),
  homeroomTeacher: varchar("homeroom_teacher", { length: 150 }).notNull(),
  learningStyle: varchar("learning_style", { length: 30 }),
  interests: text("interests"),
  careerGoal: text("career_goal"),
  personalityNotes: text("personality_notes"),
  achievements: text("achievements"),
  parentPhone: varchar("parent_phone", { length: 25 }),
  status: varchar("status", { length: 30 }).default("ACTIVE"),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const parentStudents = pgTable(
  "parent_students",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    parentUserId: uuid("parent_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
  },
  (t) => [unique().on(t.parentUserId, t.studentId)]
);

// 4. CREATABLE DROPDOWNS MASTER DATA
export const problemAspects = pgTable("problem_aspects", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const problemIndicators = pgTable("problem_indicators", {
  id: uuid("id").defaultRandom().primaryKey(),
  aspectId: uuid("aspect_id").references(() => problemAspects.id, {
    onDelete: "set null",
  }),
  name: varchar("name", { length: 150 }).notNull().unique(),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const behaviorItems = pgTable("behavior_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  indicatorId: uuid("indicator_id").references(() => problemIndicators.id, {
    onDelete: "set null",
  }),
  name: varchar("name", { length: 200 }).notNull().unique(),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const actionTypes = pgTable("action_types", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const homeroomTeachers = pgTable("homeroom_teachers", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: varchar("full_name", { length: 150 }).notNull().unique(),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const counselingMethods = pgTable("counseling_methods", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// 5. COUNSELING REPORTS (CORE 15 COLUMNS)
export const counselingReports = pgTable(
  "counseling_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reportNumber: varchar("report_number", { length: 50 }).notNull().unique(),
    counselingDate: date("counseling_date").notNull(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id),
    counselorId: uuid("counselor_id")
      .notNull()
      .references(() => users.id),
    aspect: varchar("aspect", { length: 100 }).notNull(),
    indicator: varchar("indicator", { length: 150 }).notNull(),
    behaviorItem: varchar("behavior_item", { length: 200 }).notNull(),
    problemLevel: varchar("problem_level", { length: 20 }).notNull(), // 'RINGAN', 'SEDANG', 'BERAT'
    counselingMethod: varchar("counseling_method", { length: 50 }).notNull(),
    bapContent: text("bap_content").notNull(),
    counselorAdvice: text("counselor_advice").notNull(),
    status: varchar("status", { length: 30 }).notNull().default("MONITORING"),
    action: varchar("action", { length: 100 }).notNull(),
    metadata: jsonb("metadata").default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    index("idx_reports_student").on(t.studentId),
    index("idx_reports_date").on(t.counselingDate),
    index("idx_reports_level").on(t.problemLevel),
  ]
);

// 6. NOTIFICATIONS
export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reportId: uuid("report_id").references(() => counselingReports.id, {
      onDelete: "cascade",
    }),
    channel: varchar("channel", { length: 30 }).default("IN_APP"),
    title: varchar("title", { length: 200 }).notNull(),
    message: text("message").notNull(),
    isRead: boolean("is_read").default(false),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [index("idx_notifications_user_unread").on(t.userId, t.isRead)]
);

// 7. REPORT ATTACHMENTS (CLOUDFLARE R2 EVIDENCE PHOTOS)
export const reportAttachments = pgTable(
  "report_attachments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reportId: uuid("report_id")
      .notNull()
      .references(() => counselingReports.id, { onDelete: "cascade" }),
    fileName: varchar("file_name", { length: 255 }).notNull(),
    r2Key: varchar("r2_key", { length: 500 }).notNull(),
    fileUrl: text("file_url").notNull(),
    mimeType: varchar("mime_type", { length: 100 }).default("image/jpeg"),
    uploadedBy: uuid("uploaded_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [index("idx_attachments_report").on(t.reportId)]
);

// 8. ALUMNI DATABASE
export const alumniRecords = pgTable(
  "alumni_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fullName: varchar("full_name", { length: 150 }).notNull(),
    graduationYear: varchar("graduation_year", { length: 10 }).notNull(),
    lastClass: varchar("last_class", { length: 50 }).notNull(),
    pathway: varchar("pathway", { length: 50 }).notNull(), // 'PTN', 'PTS', 'Luar Negeri', 'Kedinasan', 'Bekerja / Wirausaha'
    institution: varchar("institution", { length: 200 }).notNull(),
    majorOrRole: varchar("major_or_role", { length: 200 }).notNull(),
    location: varchar("location", { length: 150 }).default("Indonesia"),
    contact: varchar("contact", { length: 150 }),
    notes: text("notes"),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [
    index("idx_alumni_year").on(t.graduationYear),
    index("idx_alumni_pathway").on(t.pathway),
  ]
);

// 9. CASE CONFERENCES / RAPAT TINDAKAN PELANGGARAN SISWA
export const caseConferences = pgTable(
  "case_conferences",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    recordNumber: varchar("record_number", { length: 50 }).notNull().unique(),
    title: varchar("title", { length: 255 }).notNull(),
    meetingDates: varchar("meeting_dates", { length: 200 }).notNull(),
    primaryDate: date("primary_date").notNull(),
    studentNames: text("student_names").notNull(),
    classesInvolved: varchar("classes_involved", { length: 150 }).notNull(),
    involvedParties: text("involved_parties").notNull(),
    caseArticles: text("case_articles").notNull(),
    examiner: varchar("examiner", { length: 150 }).notNull(),
    chronology: text("chronology").notNull(),
    bapSessions: jsonb("bap_sessions").notNull().default([]),
    caseTimeline: text("case_timeline").notNull(),
    psychologicalImpact: text("psychological_impact"),
    supportingEvidence: text("supporting_evidence"),
    preventiveActions: text("preventive_actions"),
    verdictAnalysis: text("verdict_analysis").notNull(),
    conclusion: text("conclusion").notNull(),
    recommendations: text("recommendations").notNull(),
    status: varchar("status", { length: 40 }).notNull().default("MONITORING"),
    documentLocation: varchar("document_location", { length: 120 }).default("Tangerang Selatan"),
    documentDate: date("document_date").notNull(),
    principalName: varchar("principal_name", { length: 150 }).default("Dwi Kurniawati, S.Pd., Gr."),
    counselorName: varchar("counselor_name", { length: 150 }).default("Janice Omar Javier, S.Psi."),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [index("idx_case_conf_date").on(t.primaryDate)]
);

// 10. HOME VISIT REPORTS / LAPORAN KUNJUNGAN RUMAH
export const homeVisitReports = pgTable(
  "home_visit_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    visitNumber: varchar("visit_number", { length: 50 }).notNull().unique(),
    studentId: uuid("student_id").references(() => students.id, { onDelete: "set null" }),
    studentName: varchar("student_name", { length: 150 }).notNull(),
    classSemester: varchar("class_semester", { length: 80 }).notNull(),
    nisNisn: varchar("nis_nisn", { length: 80 }),
    gender: varchar("gender", { length: 30 }).default("Laki-laki"),
    homeAddress: text("home_address").notNull(),
    parentName: varchar("parent_name", { length: 150 }).notNull(),
    parentPhone: varchar("parent_phone", { length: 50 }),
    serviceField: varchar("service_field", { length: 100 }).notNull().default("Pribadi / Sosial"),
    serviceFunction: varchar("service_function", { length: 150 })
      .notNull()
      .default("Pengentasan / Pemahaman / Pencegahan / Perbaikan"),
    visitDate: date("visit_date").notNull(),
    duration: varchar("duration", { length: 60 }).notNull(),
    participants: varchar("participants", { length: 200 }).notNull(),
    familyMet: varchar("family_met", { length: 200 }).notNull(),
    problemOverview: text("problem_overview").notNull(),
    studentCounselingNotes: text("student_counseling_notes").notNull(),
    parentResponse: text("parent_response").notNull(),
    processEvaluation: text("process_evaluation").notNull(),
    followUpPlan: text("follow_up_plan").notNull(),
    evidencePhotos: jsonb("evidence_photos").notNull().default([]),
    documentLocation: varchar("document_location", { length: 120 }).default("Tangerang Selatan"),
    principalName: varchar("principal_name", { length: 150 }).default("Dwi Kurniawati, S.Pd., Gr."),
    counselorName: varchar("counselor_name", { length: 150 }).default("Janice Omar Javier, S.Psi."),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [
    index("idx_home_visit_date").on(t.visitDate),
    index("idx_home_visit_student").on(t.studentId),
  ]
);
