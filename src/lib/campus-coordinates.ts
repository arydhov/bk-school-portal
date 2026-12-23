import { AlumniPathway, AlumniRecord } from "@/types";
import { getAlumniCohort, getAlumniSubPathway } from "@/lib/alumni-analytics";
import {
  CampusCoordinateDef,
  MapRegionScope,
  matchKnownCampus,
  resolveCampusCoordinate,
} from "@/lib/campus-registry";

export type { CampusCoordinateDef, MapRegionScope };
export { matchKnownCampus, resolveCampusCoordinate };

export interface CampusMapCluster {
  id: string;
  name: string;
  shortName: string;
  city: string;
  country: string;
  region: MapRegionScope;
  lat: number;
  lng: number;
  dominantPathway: AlumniPathway;
  pathwayCounts: Record<AlumniPathway, number>;
  records: AlumniRecord[];
  cohorts: number[];
}

const PATHWAY_ORDER: AlumniPathway[] = [
  "PTN",
  "Luar Negeri",
  "Kedinasan",
  "PTS",
  "Bekerja / Wirausaha",
];

export const PATHWAY_MAP_COLORS: Record<
  AlumniPathway,
  { hex: string; softBg: string; text: string; ring: string }
> = {
  PTN: {
    hex: "#696cff",
    softBg: "#e7e7ff",
    text: "#696cff",
    ring: "rgba(105, 108, 255, 0.32)",
  },
  PTS: {
    hex: "#03c3ec",
    softBg: "#d7f5fc",
    text: "#03a9d4",
    ring: "rgba(3, 195, 236, 0.32)",
  },
  "Luar Negeri": {
    hex: "#52a822",
    softBg: "#e8fadf",
    text: "#52a822",
    ring: "rgba(82, 168, 34, 0.32)",
  },
  Kedinasan: {
    hex: "#ffab00",
    softBg: "#fff2d6",
    text: "#c98600",
    ring: "rgba(255, 171, 0, 0.35)",
  },
  "Bekerja / Wirausaha": {
    hex: "#8592a3",
    softBg: "#ebeef0",
    text: "#566a7f",
    ring: "rgba(133, 146, 163, 0.32)",
  },
};

export interface GeocodeOverride {
  lat: number;
  lng: number;
  city?: string;
  country?: string;
  region?: MapRegionScope;
}

export function buildCampusMapClusters(
  records: AlumniRecord[],
  geoOverrides?: Record<string, GeocodeOverride>
): CampusMapCluster[] {
  const map = new Map<string, CampusMapCluster>();

  for (const rec of records) {
    const baseGeo = resolveCampusCoordinate(rec.institution, rec.location, rec.pathway);
    const override =
      (baseGeo.id.startsWith("fb-") || baseGeo.id.startsWith("custom-")) && geoOverrides
        ? geoOverrides[baseGeo.id]
        : undefined;
    const geo = override
      ? {
          ...baseGeo,
          lat: override.lat,
          lng: override.lng,
          city: override.city || baseGeo.city,
          country: override.country || baseGeo.country,
          region: override.region || baseGeo.region,
        }
      : baseGeo;
    let cluster = map.get(geo.id);
    if (!cluster) {
      cluster = {
        id: geo.id,
        name: geo.name,
        shortName: geo.shortName,
        city: geo.city,
        country: geo.country,
        region: geo.region,
        lat: geo.lat,
        lng: geo.lng,
        dominantPathway: rec.pathway,
        pathwayCounts: {
          PTN: 0,
          PTS: 0,
          "Luar Negeri": 0,
          Kedinasan: 0,
          "Bekerja / Wirausaha": 0,
        },
        records: [],
        cohorts: [],
      };
      map.set(geo.id, cluster);
    }
    cluster.records.push(rec);
    cluster.pathwayCounts[rec.pathway] = (cluster.pathwayCounts[rec.pathway] || 0) + 1;
  }

  const out: CampusMapCluster[] = [];
  for (const cluster of map.values()) {
    // Sort records inside cluster newest cohort first, then alphabetical
    cluster.records.sort((a, b) => {
      const ca = getAlumniCohort(a) || 0;
      const cb = getAlumniCohort(b) || 0;
      if (cb !== ca) return cb - ca;
      return a.fullName.localeCompare(b.fullName);
    });

    const cohortSet = new Set<number>();
    for (const r of cluster.records) {
      const c = getAlumniCohort(r);
      if (c) cohortSet.add(c);
    }
    cluster.cohorts = Array.from(cohortSet).sort((a, b) => b - a);

    // Dominant pathway (prefer higher count; tie-break by PATHWAY_ORDER)
    let bestPw: AlumniPathway = cluster.dominantPathway;
    let bestCount = -1;
    for (const pw of PATHWAY_ORDER) {
      const cnt = cluster.pathwayCounts[pw] || 0;
      if (cnt > bestCount) {
        bestCount = cnt;
        bestPw = pw;
      }
    }
    cluster.dominantPathway = bestPw;
    out.push(cluster);
  }

  out.sort((a, b) => b.records.length - a.records.length || a.name.localeCompare(b.name));
  return out;
}

export function formatAlumniSubLabel(record: AlumniRecord): string {
  const cohort = getAlumniCohort(record);
  const sub = getAlumniSubPathway(record);
  return `${cohort ? `Akt. ${cohort}` : record.graduationYear} · ${sub}`;
}

