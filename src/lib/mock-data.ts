import { DropdownOptions } from "@/types";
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
