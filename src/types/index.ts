export type UserRole = "BK" | "BOD" | "WALI_MURID";

export type ProblemLevel = "RINGAN" | "SEDANG" | "BERAT" | "KHUSUS";

export type CaseStatus = "MONITORING" | "REFERRAL" | "CASE CLOSED" | "CLEAR";

export type ProgramCategory = "FULLDAY" | "BOARDING";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phoneNumber?: string;
}

export interface Student {
  id: string;
  nis: string;
  fullName: string;
  className: string;
  programType?: ProgramCategory;
  homeroomTeacher: string;
  parentId?: string;
  learningStyle?: "Visual" | "Auditori" | "Kinestetik" | "Campuran";
  interests?: string;
  careerGoal?: string;
  personalityNotes?: string;
  achievements?: string;
  parentPhone?: string;
}

export type AlumniPathway = "PTN" | "PTS" | "Luar Negeri" | "Kedinasan" | "Bekerja / Wirausaha";

export interface AlumniRecord {
  id: string;
  fullName: string;
  graduationYear: string;
  lastClass: string;
  pathway: AlumniPathway;
  institution: string;
  majorOrRole: string;
  location: string;
  contact?: string;
  notes?: string;
  subPathway?: string;
  cohort?: number;
}

export interface ScholarshipRecord {
  id: string;
  number: number;
  provider: string;
  programName: string;
  degreeLevel: string;
  countryOrRegion: string;
  websiteUrl?: string;
  websiteLabel: string;
  notes?: string;
}

export interface EvidencePhoto {
  id: string;
  name: string;
  dataUrl: string;
}

export interface CounselingReport {
  id: string;
  reportNumber: string;
  counselingDate: string;
  studentId: string;
  studentName: string;
  className: string;
  programType?: ProgramCategory;
  homeroomTeacher: string;
  counselorId: string;
  counselorName: string;
  aspect: string;
  indicator: string;
  behaviorItem: string;
  problemLevel: ProblemLevel;
  counselingMethod: string;
  bapContent: string;
  counselorAdvice: string;
  status: CaseStatus;
  action: string;
  evidencePhotos?: EvidencePhoto[];
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  reportId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DropdownOptions {
  aspects: string[];
  indicators: string[];
  behaviorItems: string[];
  actions: string[];
  methods: string[];
  statuses: CaseStatus[];
  classes: string[];
  homeroomTeachers: string[];
}

export interface BapSessionItem {
  id: string;
  title: string;
  date: string;
  studentsList: string;
  notes: string;
}

export interface CaseConferenceRecord {
  id: string;
  recordNumber: string;
  title: string;
  meetingDates: string;
  primaryDate: string;
  studentNames: string;
  classesInvolved: string;
  involvedParties: string;
  caseArticles: string;
  examiner: string;
  chronology: string;
  bapSessions: BapSessionItem[];
  caseTimeline: string;
  psychologicalImpact?: string;
  supportingEvidence?: string;
  preventiveActions?: string;
  verdictAnalysis: string;
  conclusion: string;
  recommendations: string;
  status: string;
  documentLocation: string;
  documentDate: string;
  principalName: string;
  counselorName: string;
  createdAt: string;
}

export interface HomeVisitReport {
  id: string;
  visitNumber: string;
  studentId?: string;
  studentName: string;
  classSemester: string;
  nisNisn?: string;
  gender: string;
  homeAddress: string;
  parentName: string;
  parentPhone?: string;
  serviceField: string;
  serviceFunction: string;
  visitDate: string;
  duration: string;
  participants: string;
  familyMet: string;
  problemOverview: string;
  studentCounselingNotes: string;
  parentResponse: string;
  processEvaluation: string;
  followUpPlan: string;
  evidencePhotos?: EvidencePhoto[];
  documentLocation: string;
  principalName: string;
  counselorName: string;
  createdAt: string;
}
