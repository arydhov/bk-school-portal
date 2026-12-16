import {
  Student,
  User,
  CounselingReport,
  AppNotification,
  DropdownOptions,
  AlumniRecord,
} from "@/types";
import {
  OFFICIAL_ASPECTS,
  OFFICIAL_INDICATORS,
  OFFICIAL_CLASSES,
  OFFICIAL_HOMEROOM_TEACHERS,
  OFFICIAL_ACTIONS,
  OFFICIAL_METHODS,
} from "@/lib/taxonomy";

const ALL_OFFICIAL_ITEMS = Array.from(
  new Set(OFFICIAL_INDICATORS.flatMap((ind) => ind.defaultItems))
);

export const INITIAL_DROPDOWN_OPTIONS: DropdownOptions = {
  aspects: [...OFFICIAL_ASPECTS],
  indicators: OFFICIAL_INDICATORS.map((ind) => ind.label),
  behaviorItems: ALL_OFFICIAL_ITEMS,
  actions: [...OFFICIAL_ACTIONS],
  methods: [...OFFICIAL_METHODS],
  statuses: ["MONITORING", "CASE CLOSED", "REFERRAL"],
  classes: [...OFFICIAL_CLASSES],
  homeroomTeachers: [...OFFICIAL_HOMEROOM_TEACHERS],
};

// Dummy records removed: live portal loads 100% real data from Supabase.
export const MOCK_USERS: User[] = [];
export const MOCK_STUDENTS: Student[] = [];
export const INITIAL_ALUMNI: AlumniRecord[] = [];
export const INITIAL_REPORTS: CounselingReport[] = [];
export const INITIAL_NOTIFICATIONS: AppNotification[] = [];
