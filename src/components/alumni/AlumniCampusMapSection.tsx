"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type * as LeafletNS from "leaflet";
import { AlumniPathway, AlumniRecord } from "@/types";
import {
  DedupeFilterMode,
  dedupeAlumniRecords,
  getAlumniCohort,
  getAlumniSubPathway,
} from "@/lib/alumni-analytics";
import {
  CampusMapCluster,
  GeocodeOverride,
  PATHWAY_MAP_COLORS,
  buildCampusMapClusters,
  formatAlumniSubLabel,
  resolveCampusCoordinate,
} from "@/lib/campus-coordinates";
import {
  Building2,
  Compass,
  Eye,
  Filter,
  Globe,
  GraduationCap,
  Layers,
  ListFilter,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

interface AlumniCampusMapSectionProps {
  alumni: AlumniRecord[];
  focusAlumni?: AlumniRecord | null;
  onInspectAlumni?: (record: AlumniRecord) => void;
}

type MapFocusPreset = "INDONESIA" | "JABODETABEK_JABAR" | "CENTRAL_EAST_JAVA" | "OVERSEAS" | "WORLD_ALL";
type BasemapStyle = "SOFT" | "DETAIL";
type SidePanelTab = "CAMPUS_LIST" | "CAMPUS_DETAIL";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getBubbleDiameter(count: number): number {
  if (count >= 50) return 46;
  if (count >= 25) return 40;
  if (count >= 10) return 35;
  if (count >= 4) return 31;
  return 27;
}

const OSM_TILE_CONFIG = {
  url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
  subdomains: "abc",
};

const GEOCODE_CACHE_KEY = "sac_campus_geocode_v1";

export function AlumniCampusMapSection({
  alumni,
  focusAlumni,
  onInspectAlumni,
}: AlumniCampusMapSectionProps) {
  const [dedupeMode, setDedupeMode] = useState<DedupeFilterMode>("EXACT_CAMPUS");
  const [cohortFilter, setCohortFilter] = useState<string>("ALL");
  const [pathwayFilter, setPathwayFilter] = useState<string>("ALL");
  const [regionFilter, setRegionFilter] = useState<"ALL" | "INDONESIA" | "OVERSEAS">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [campusStudentSearch, setCampusStudentSearch] = useState<string>("");
  const [geoOverrides, setGeoOverrides] = useState<Record<string, GeocodeOverride>>({});

  const [focusPreset, setFocusPreset] = useState<MapFocusPreset>("INDONESIA");
  const [basemap, setBasemap] = useState<BasemapStyle>("SOFT");
  const [sideTab, setSideTab] = useState<SidePanelTab>("CAMPUS_LIST");
  const [selectedCampusId, setSelectedCampusId] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<typeof LeafletNS | null>(null);
  const mapInstanceRef = useRef<LeafletNS.Map | null>(null);
  const tileLayerRef = useRef<LeafletNS.TileLayer | null>(null);
  const markersLayerRef = useRef<LeafletNS.LayerGroup | null>(null);
  const markerByIdRef = useRef<Map<string, LeafletNS.Marker>>(new Map());
  const attemptedGeocodeRef = useRef<Set<string>>(new Set());
  const handledFocusKeyRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(GEOCODE_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, GeocodeOverride>;
        if (parsed && typeof parsed === "object") {
          setGeoOverrides(parsed);
        }
      }
    } catch {}
  }, []);

  const availableCohorts = useMemo(() => {
    const set = new Set<number>();
    for (const a of alumni) {
      const c = getAlumniCohort(a);
      if (c) set.add(c);
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [alumni]);

  const dedupedAlumni = useMemo(
    () => dedupeAlumniRecords(alumni, dedupeMode),
    [alumni, dedupeMode]
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dedupedAlumni.filter((rec) => {
      const c = getAlumniCohort(rec);
      if (cohortFilter !== "ALL" && String(c) !== cohortFilter) return false;
      if (pathwayFilter !== "ALL" && rec.pathway !== pathwayFilter) return false;
      if (q) {
        const sub = getAlumniSubPathway(rec).toLowerCase();
        const hit =
          rec.fullName.toLowerCase().includes(q) ||
          rec.institution.toLowerCase().includes(q) ||
          rec.majorOrRole.toLowerCase().includes(q) ||
          rec.location.toLowerCase().includes(q) ||
          sub.includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [dedupedAlumni, cohortFilter, pathwayFilter, searchQuery]);

  const allClusters = useMemo(
    () => buildCampusMapClusters(filteredRecords, geoOverrides),
    [filteredRecords, geoOverrides]
  );

  const clusters = useMemo(() => {
    if (regionFilter === "ALL") return allClusters;
    return allClusters.filter((c) => c.region === regionFilter);
  }, [allClusters, regionFilter]);

  const activeCluster = useMemo(() => {
    if (clusters.length === 0) return null;
    if (selectedCampusId) {
      const found = clusters.find((c) => c.id === selectedCampusId);
      if (found) return found;
    }
    return clusters[0];
  }, [clusters, selectedCampusId]);

  const filteredCampusStudents = useMemo(() => {
    if (!activeCluster) return [];
    const q = campusStudentSearch.trim().toLowerCase();
    if (!q) return activeCluster.records;
    return activeCluster.records.filter(
      (r) =>
        r.fullName.toLowerCase().includes(q) ||
        r.majorOrRole.toLowerCase().includes(q) ||
        getAlumniSubPathway(r).toLowerCase().includes(q) ||
        String(getAlumniCohort(r) || r.graduationYear).includes(q)
    );
  }, [activeCluster, campusStudentSearch]);

  // Summary metrics
  const totalMappedAlumni = useMemo(
    () => clusters.reduce((acc, c) => acc + c.records.length, 0),
    [clusters]
  );
  const domesticClusters = useMemo(
    () => allClusters.filter((c) => c.region === "INDONESIA"),
    [allClusters]
  );
  const overseasClusters = useMemo(
    () => allClusters.filter((c) => c.region === "OVERSEAS"),
    [allClusters]
  );
  const overseasCountriesCount = useMemo(
    () => new Set(overseasClusters.map((c) => c.country)).size,
    [overseasClusters]
  );

  const applyMapPreset = useCallback(
    (preset: MapFocusPreset, targetClusters: CampusMapCluster[] = clusters) => {
      const L = leafletRef.current;
      const map = mapInstanceRef.current;
      if (!L || !map) return;

      setFocusPreset(preset);

      if (preset === "INDONESIA") {
        map.flyTo([-2.35, 115.2], 5, { duration: 0.75 });
        return;
      }
      if (preset === "JABODETABEK_JABAR") {
        map.flyTo([-6.56, 107.02], 9, { duration: 0.75 });
        return;
      }
      if (preset === "CENTRAL_EAST_JAVA") {
        map.flyTo([-7.48, 111.15], 7, { duration: 0.75 });
        return;
      }
      if (preset === "OVERSEAS") {
        const abroad = targetClusters.filter((c) => c.region === "OVERSEAS");
        if (abroad.length > 0) {
          const bounds = L.latLngBounds(abroad.map((c) => [c.lat, c.lng] as [number, number]));
          map.flyToBounds(bounds, { padding: [38, 38], maxZoom: 6, duration: 0.85 });
        } else {
          map.flyTo([18.0, 105.0], 2, { duration: 0.75 });
        }
        return;
      }
      // WORLD_ALL
      if (targetClusters.length > 0) {
        const bounds = L.latLngBounds(
          targetClusters.map((c) => [c.lat, c.lng] as [number, number])
        );
        map.flyToBounds(bounds, { padding: [36, 36], maxZoom: 8, duration: 0.85 });
      } else {
        map.flyTo([-2.35, 115.2], 4, { duration: 0.75 });
      }
    },
    [clusters]
  );

  const flyToCluster = useCallback((cluster: CampusMapCluster, openPopup = true) => {
    setSelectedCampusId(cluster.id);
    setCampusStudentSearch("");
    setSideTab("CAMPUS_DETAIL");

    const map = mapInstanceRef.current;
    if (!map) return;
    const currentZoom = map.getZoom();
    const targetZoom =
      cluster.region === "OVERSEAS"
        ? Math.max(currentZoom, 9)
        : Math.max(currentZoom, 12);

    map.flyTo([cluster.lat, cluster.lng], targetZoom, { duration: 0.7 });
    if (openPopup) {
      setTimeout(() => {
        const latestMarker = markerByIdRef.current.get(cluster.id);
        latestMarker?.openPopup();
      }, 450);
    }
  }, []);

  // Initialize Leaflet map once on client
  useEffect(() => {
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      const L = (await import("leaflet")).default;
      if (cancelled || !mapContainerRef.current) return;

      leafletRef.current = L;

      const map = L.map(mapContainerRef.current, {
        center: [-2.35, 115.2],
        zoom: 5,
        minZoom: 2,
        maxZoom: 18,
        zoomControl: true,
        worldCopyJump: true,
      });

      const tileLayer = L.tileLayer(OSM_TILE_CONFIG.url, {
        attribution: OSM_TILE_CONFIG.attribution,
        subdomains: OSM_TILE_CONFIG.subdomains,
        maxZoom: 19,
      }).addTo(map);

      const markersLayer = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;
      tileLayerRef.current = tileLayer;
      markersLayerRef.current = markersLayer;
      setMapReady(true);

      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize({ pan: false });
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    initMap();

    return () => {
      cancelled = true;
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tileLayerRef.current = null;
        markersLayerRef.current = null;
        markerByIdRef.current.clear();
      }
    };
  }, []);

  // Render markers whenever clusters or activeCluster changes
  useEffect(() => {
    const L = leafletRef.current;
    const layerGroup = markersLayerRef.current;
    if (!L || !layerGroup || !mapReady) return;

    layerGroup.clearLayers();
    markerByIdRef.current.clear();

    const activeId = activeCluster?.id || null;

    for (const cluster of clusters) {
      const count = cluster.records.length;
      const size = getBubbleDiameter(count);
      const theme = PATHWAY_MAP_COLORS[cluster.dominantPathway];
      const isSelected = cluster.id === activeId;

      const shadowStyle = isSelected
        ? `0 0 0 6px ${theme.ring}, 0 4px 12px rgba(56, 69, 81, 0.35)`
        : `0 0 0 3px ${theme.ring}, 0 2px 6px rgba(56, 69, 81, 0.25)`;

      const icon = L.divIcon({
        className: "leaflet-div-icon",
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2],
        html: `<div class="campus-bubble-pin ${
          isSelected ? "campus-bubble-pin-active" : ""
        }" style="width:${size}px;height:${size}px;background:${
          theme.hex
        };box-shadow:${shadowStyle};font-size:${
          count >= 100 ? 11 : count >= 10 ? 12 : 11
        }px;" data-campus-id="${escapeHtml(cluster.id)}">${count}</div>`,
      });

      const marker = L.marker([cluster.lat, cluster.lng], {
        icon,
        zIndexOffset: isSelected ? 1200 : count * 10,
      });

      marker.bindTooltip(
        `<div style="font-weight:700;color:#384551;font-size:12px;">${escapeHtml(
          cluster.name
        )}</div><div style="color:#697a8d;font-size:11px;">${escapeHtml(
          cluster.city
        )}, ${escapeHtml(
          cluster.country
        )} &middot; <strong style="color:${theme.text};">${count} Alumni</strong></div>`,
        {
          direction: "top",
          offset: [0, -size / 2],
        }
      );

      const previewNames = cluster.records
        .slice(0, 4)
        .map(
          (r) =>
            `<li style="margin-bottom:3px;white-space:normal;"><strong style="color:#384551;">${escapeHtml(
              r.fullName
            )}</strong> <span style="color:#8592a3;">(${escapeHtml(
              r.majorOrRole
            )})</span></li>`
        )
        .join("");
      const moreCount = Math.max(0, count - 4);

      marker.bindPopup(
        `<div style="min-width:215px;max-width:270px;">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
            <span style="background:${theme.softBg};color:${theme.text};font-weight:700;font-size:10px;padding:2px 7px;border-radius:4px;">${escapeHtml(
              cluster.dominantPathway
            )}</span>
            <span style="font-size:10px;font-weight:600;color:#8592a3;">${escapeHtml(
              cluster.country
            )}</span>
          </div>
          <div style="font-weight:700;font-size:13px;color:#384551;line-height:1.3;">${escapeHtml(
            cluster.name
          )}</div>
          <div style="font-size:11px;color:#697a8d;margin-top:2px;margin-bottom:8px;">${escapeHtml(
            cluster.city
          )} &middot; <strong style="color:#696cff;">${count} Alumni</strong></div>
          <ul style="margin:0;padding-left:15px;font-size:11px;line-height:1.35;">${previewNames}</ul>
          ${
            moreCount > 0
              ? `<div style="margin-top:6px;font-size:11px;font-weight:600;color:#696cff;">+${moreCount} alumni lainnya di panel detail &rarr;</div>`
              : ""
          }
        </div>`,
        { closeButton: true }
      );

      marker.on("click", () => {
        setSelectedCampusId(cluster.id);
        setCampusStudentSearch("");
        setSideTab("CAMPUS_DETAIL");
      });

      marker.addTo(layerGroup);
      markerByIdRef.current.set(cluster.id, marker);
    }
  }, [clusters, activeCluster, mapReady]);

  // Background OpenStreetMap Nominatim geocoder for newly added custom campuses not in CAMPUS_RULES
  useEffect(() => {
    const unresolved = allClusters.filter(
      (c) =>
        (c.id.startsWith("fb-") || c.id.startsWith("custom-")) &&
        !geoOverrides[c.id] &&
        !attemptedGeocodeRef.current.has(c.id)
    );
    if (unresolved.length === 0) return;

    let cancelled = false;
    (async () => {
      for (const cluster of unresolved.slice(0, 5)) {
        attemptedGeocodeRef.current.add(cluster.id);
        const query =
          cluster.dominantPathway === "Luar Negeri"
            ? `${cluster.name} ${cluster.country !== "Luar Negeri" ? cluster.country : ""}`.trim()
            : `${cluster.name} Indonesia`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&accept-language=id&limit=1&q=${encodeURIComponent(
              query
            )}`
          );
          if (!res.ok || cancelled) continue;
          const items = (await res.json()) as Array<{
            lat?: string;
            lon?: string;
            address?: Record<string, string>;
          }>;
          const hit = items[0];
          const lat = Number(hit?.lat);
          const lng = Number(hit?.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lng) || cancelled) continue;

          const addr = hit.address || {};
          const country = addr.country || cluster.country;
          const city =
            addr.city ||
            addr.town ||
            addr.municipality ||
            addr.county ||
            addr.state ||
            cluster.city;
          const region = /indonesia/i.test(country) ? "INDONESIA" : "OVERSEAS";

          setGeoOverrides((prev) => {
            const next = {
              ...prev,
              [cluster.id]: {
                lat: Number(lat.toFixed(4)),
                lng: Number(lng.toFixed(4)),
                city,
                country,
                region,
              } as GeocodeOverride,
            };
            try {
              window.localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(next));
            } catch {}
            return next;
          });
        } catch {}
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [allClusters, geoOverrides]);

  // Auto-reveal & fly to newly added or edited alumnus when viewing the Map tab
  useEffect(() => {
    if (!focusAlumni || !mapReady) return;
    const baseGeo = resolveCampusCoordinate(
      focusAlumni.institution,
      focusAlumni.location,
      focusAlumni.pathway
    );
    const focusKey = `${focusAlumni.id}::${focusAlumni.institution}::${focusAlumni.location}::${
      geoOverrides[baseGeo.id]?.lat || ""
    }`;
    if (handledFocusKeyRef.current === focusKey) return;

    const effectiveRegion = geoOverrides[baseGeo.id]?.region || baseGeo.region;
    const focusCohort = getAlumniCohort(focusAlumni);

    let resetNeeded = false;
    if (cohortFilter !== "ALL" && String(focusCohort) !== cohortFilter) {
      setCohortFilter("ALL");
      resetNeeded = true;
    }
    if (pathwayFilter !== "ALL" && focusAlumni.pathway !== pathwayFilter) {
      setPathwayFilter("ALL");
      resetNeeded = true;
    }
    if (regionFilter !== "ALL" && effectiveRegion !== regionFilter) {
      setRegionFilter("ALL");
      resetNeeded = true;
    }
    if (searchQuery.trim()) {
      setSearchQuery("");
      resetNeeded = true;
    }
    if (
      dedupeMode === "STRICT_STUDENT" &&
      !dedupedAlumni.some((a) => a.id === focusAlumni.id)
    ) {
      setDedupeMode("EXACT_CAMPUS");
      resetNeeded = true;
    }
    if (resetNeeded) return;

    const targetCluster = clusters.find((c) => c.id === baseGeo.id);
    if (!targetCluster) return;

    handledFocusKeyRef.current = focusKey;
    flyToCluster(targetCluster, true);
  }, [
    focusAlumni,
    mapReady,
    clusters,
    dedupedAlumni,
    dedupeMode,
    cohortFilter,
    pathwayFilter,
    regionFilter,
    searchQuery,
    geoOverrides,
    flyToCluster,
  ]);

  return (
    <div className="space-y-5">
      {/* Control & Filter Toolbar */}
      <div className="sneat-card p-4 space-y-3.5 print:hidden">
        {/* Top Row: Quick Region Focus Presets + Basemap Style */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3.5 border-b border-[#eceef1]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#566a7f] mr-1">
              <Compass className="w-4 h-4 text-[#696cff]" />
              <span>Fokus Peta:</span>
            </span>

            {(
              [
                { id: "INDONESIA", label: "Indonesia", region: "ALL" as const },
                { id: "JABODETABEK_JABAR", label: "Jabodetabek & Jabar", region: "INDONESIA" as const },
                { id: "CENTRAL_EAST_JAVA", label: "Jateng, DIY & Jatim", region: "INDONESIA" as const },
                { id: "OVERSEAS", label: "Study Abroad (LN)", region: "OVERSEAS" as const },
                { id: "WORLD_ALL", label: "Semua Titik Dunia", region: "ALL" as const },
              ] as const
            ).map((btn) => {
              const active = focusPreset === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    setRegionFilter(btn.region);
                    const nextTarget =
                      btn.region === "ALL"
                        ? allClusters
                        : allClusters.filter((c) => c.region === btn.region);
                    applyMapPreset(btn.id, nextTarget);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? "bg-[#696cff] text-white border-[#696cff] shadow-xs"
                      : "bg-white text-[#566a7f] border-[#d9dee3] hover:bg-[#f5f5f9]"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* Basemap Style Toggle */}
          <div className="inline-flex items-center self-start lg:self-auto rounded-md border border-[#d9dee3] overflow-hidden text-xs">
            <span className="px-2.5 py-1.5 bg-[#f9fafb] text-[#8592a3] border-r border-[#d9dee3] inline-flex items-center gap-1 font-medium">
              <Layers className="w-3.5 h-3.5" /> Peta
            </span>
            <button
              type="button"
              onClick={() => setBasemap("SOFT")}
              className={`px-2.5 py-1.5 font-semibold cursor-pointer ${
                basemap === "SOFT"
                  ? "bg-[#e7e7ff] text-[#696cff]"
                  : "bg-white text-[#566a7f] hover:bg-[#f5f5f9]"
              }`}
            >
              Soft Corporate
            </button>
            <button
              type="button"
              onClick={() => setBasemap("DETAIL")}
              className={`px-2.5 py-1.5 font-semibold border-l border-[#d9dee3] cursor-pointer ${
                basemap === "DETAIL"
                  ? "bg-[#e7e7ff] text-[#696cff]"
                  : "bg-white text-[#566a7f] hover:bg-[#f5f5f9]"
              }`}
            >
              OSM Standar
            </button>
          </div>
        </div>

        {/* Second Row: Dedupe Mode, Cohort, Pathway, Region & Search */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#d9dee3] bg-white hover:border-[#b4bdc6] transition-colors max-w-full">
              <ShieldCheck className="w-3.5 h-3.5 text-[#696cff] shrink-0" />
              <select
                aria-label="Filter Nama Ganda Peta"
                value={dedupeMode}
                onChange={(e) => setDedupeMode(e.target.value as DedupeFilterMode)}
                className="bg-transparent text-xs font-semibold text-[#384551] focus:outline-none cursor-pointer pr-1 max-w-full truncate leading-normal"
              >
                <option value="EXACT_CAMPUS">Mode: Nama + Kampus Unik (Termasuk Multi-LoA)</option>
                <option value="STRICT_STUDENT">Mode: 1 Siswa = 1 Kampus Utama</option>
                <option value="RAW">Mode: Semua Entri ({alumni.length})</option>
              </select>
            </div>

            <select
              aria-label="Filter Angkatan Peta"
              value={cohortFilter}
              onChange={(e) => setCohortFilter(e.target.value)}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Angkatan</option>
              {availableCohorts.map((c) => (
                <option key={c} value={String(c)}>
                  Angkatan {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Jalur Peta"
              value={pathwayFilter}
              onChange={(e) => setPathwayFilter(e.target.value)}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Jalur</option>
              <option value="PTN">PTN</option>
              <option value="PTS">PTS</option>
              <option value="Luar Negeri">Luar Negeri</option>
              <option value="Kedinasan">Kedinasan</option>
            </select>

            <select
              aria-label="Filter Wilayah Kampus"
              value={regionFilter}
              onChange={(e) => {
                const nextReg = e.target.value as "ALL" | "INDONESIA" | "OVERSEAS";
                setRegionFilter(nextReg);
                const nextList =
                  nextReg === "ALL"
                    ? allClusters
                    : allClusters.filter((c) => c.region === nextReg);
                if (nextReg === "OVERSEAS") {
                  applyMapPreset("OVERSEAS", nextList);
                } else if (nextReg === "INDONESIA") {
                  applyMapPreset("INDONESIA", nextList);
                } else {
                  applyMapPreset("WORLD_ALL", nextList);
                }
              }}
              className="sneat-input !w-auto px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Semua Wilayah (DN + LN)</option>
              <option value="INDONESIA">Dalam Negeri (Indonesia)</option>
              <option value="OVERSEAS">Luar Negeri (Study Abroad)</option>
            </select>
          </div>

          <div className="relative w-full xl:w-72">
            <Search
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "#a1acb8" }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kampus, kota, negara, siswa..."
              className="sneat-input pl-8 pr-8 py-2 text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a1acb8] hover:text-[#384551]"
                aria-label="Reset pencarian peta"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="sneat-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-label-primary flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8592a3] truncate">
              Titik Kampus
            </p>
            <p className="text-xl font-bold text-[#384551]">{clusters.length} Kampus</p>
          </div>
        </div>

        <div className="sneat-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-label-info flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8592a3] truncate">
              Alumni Terpetakan
            </p>
            <p className="text-xl font-bold text-[#03a9d4]">{totalMappedAlumni} Alumni</p>
          </div>
        </div>

        <div className="sneat-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-label-warning flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8592a3] truncate">
              Kampus Indonesia
            </p>
            <p className="text-xl font-bold text-[#384551]">
              {domesticClusters.length}{" "}
              <span className="text-xs font-medium text-[#8592a3]">
                ({domesticClusters.reduce((s, c) => s + c.records.length, 0)} alumni)
              </span>
            </p>
          </div>
        </div>

        <div className="sneat-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-label-success flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8592a3] truncate">
              Study Abroad
            </p>
            <p className="text-xl font-bold text-[#52a822]">
              {overseasClusters.length}{" "}
              <span className="text-xs font-medium text-[#8592a3]">
                ({overseasCountriesCount} negara)
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Interactive Map + Campus Explorer Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Map Canvas (8 cols) */}
        <div className="xl:col-span-8 sneat-card overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-[#eceef1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-[#fafbfc]">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#384551] flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#696cff]" />
                <span>Peta Interaktif Sebaran Kampus Alumni</span>
              </h3>
              <p className="text-xs text-[#8592a3] mt-0.5">
                Klik angka pin kampus pada peta untuk mengecek daftar nama siswa &amp; program studi.
              </p>
            </div>

            <button
              type="button"
              onClick={() => applyMapPreset("WORLD_ALL", clusters)}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#d9dee3] bg-white hover:bg-[#f5f5f9] text-xs font-semibold text-[#566a7f] transition-colors cursor-pointer shrink-0"
            >
              <LocateFixed className="w-3.5 h-3.5 text-[#696cff]" />
              <span>Reset Tampilan Semua Pin</span>
            </button>
          </div>

          {/* Map Viewport */}
          <div
            className={`relative isolate z-0 w-full h-[390px] sm:h-[510px] bg-[#eef3f8] ${
              basemap === "SOFT" ? "map-tiles-soft" : ""
            }`}
          >
            <div
              ref={mapContainerRef}
              className="w-full h-full"
              aria-label="Peta Interaktif Sebaran Kampus Alumni"
            />
            {!mapReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#f5f5f9]/80 text-xs font-semibold text-[#697a8d]">
                Memuat peta interaktif kampus...
              </div>
            )}
          </div>

          {/* Legend Footer */}
          <div className="px-4 sm:px-5 py-3 border-t border-[#eceef1] bg-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#a1acb8]">
                Legenda Jalur:
              </span>
              {(["PTN", "PTS", "Luar Negeri", "Kedinasan"] as AlumniPathway[]).map((pw) => (
                <span key={pw} className="inline-flex items-center gap-1.5 font-medium text-[#566a7f]">
                  <span
                    className="w-3 h-3 rounded-full inline-block border border-white shadow-xs"
                    style={{ background: PATHWAY_MAP_COLORS[pw].hex }}
                  />
                  <span>{pw}</span>
                </span>
              ))}
            </div>
            <span className="text-[11px] text-[#8592a3]">
              Angka dalam lingkaran = jumlah alumni di kampus tersebut
            </span>
          </div>
        </div>

        {/* Right: Dual-Mode Explorer Panel (4 cols) */}
        <div className="xl:col-span-4 sneat-card overflow-hidden flex flex-col">
          {/* Panel Switcher Tabs */}
          <div className="p-2 bg-[#f5f5f9] border-b border-[#eceef1] grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setSideTab("CAMPUS_LIST")}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                sideTab === "CAMPUS_LIST"
                  ? "bg-white text-[#696cff] shadow-xs"
                  : "text-[#697a8d] hover:text-[#384551]"
              }`}
            >
              <ListFilter className="w-3.5 h-3.5 shrink-0" />
              <span>Daftar Kampus ({clusters.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSideTab("CAMPUS_DETAIL")}
              disabled={!activeCluster}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                sideTab === "CAMPUS_DETAIL"
                  ? "bg-white text-[#696cff] shadow-xs"
                  : "text-[#697a8d] hover:text-[#384551]"
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Detail Siswa {activeCluster ? `(${activeCluster.records.length})` : ""}
              </span>
            </button>
          </div>

          {/* MODE A: RANKED CAMPUS DIRECTORY */}
          {sideTab === "CAMPUS_LIST" && (
            <div className="flex flex-col max-h-[545px]">
              <div className="px-4 py-2.5 border-b border-[#eceef1] bg-[#fafbfc] flex items-center justify-between text-[11px] font-semibold text-[#8592a3]">
                <span>KAMPUS &amp; LOKASI</span>
                <span>ALUMNI</span>
              </div>

              <div className="overflow-y-auto divide-y divide-[#eceef1] flex-1">
                {clusters.length > 0 ? (
                  clusters.map((cluster, idx) => {
                    const isSelected = activeCluster?.id === cluster.id;
                    const theme = PATHWAY_MAP_COLORS[cluster.dominantPathway];
                    return (
                      <button
                        key={cluster.id}
                        type="button"
                        onClick={() => flyToCluster(cluster, true)}
                        className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          isSelected ? "bg-[#f4f5ff]" : "hover:bg-[#f9fafb]"
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5"
                            style={{
                              background: theme.softBg,
                              color: theme.text,
                            }}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#384551] truncate">
                              {cluster.name}
                            </p>
                            <p className="text-[11px] text-[#8592a3] truncate mt-0.5">
                              {cluster.city}, {cluster.country}
                            </p>
                          </div>
                        </div>

                        <span
                          className="px-2.5 py-1 rounded-full text-xs font-bold shrink-0"
                          style={{
                            background: theme.softBg,
                            color: theme.text,
                          }}
                        >
                          {cluster.records.length}
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-8 text-center text-xs text-[#a1acb8]">
                    Tidak ada titik kampus yang cocok dengan filter pencarian.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE B: SELECTED CAMPUS ALUMNI ROSTER */}
          {sideTab === "CAMPUS_DETAIL" && (
            <div className="flex flex-col max-h-[545px]">
              {activeCluster ? (
                <>
                  <div className="p-4 border-b border-[#eceef1] bg-[#fafbfc] space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-bold"
                            style={{
                              background: PATHWAY_MAP_COLORS[activeCluster.dominantPathway].softBg,
                              color: PATHWAY_MAP_COLORS[activeCluster.dominantPathway].text,
                            }}
                          >
                            {activeCluster.dominantPathway}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#ebeef0] text-[#566a7f] text-[10px] font-semibold">
                            {activeCluster.country}
                          </span>
                          {activeCluster.cohorts.length > 0 && (
                            <span className="text-[10px] font-semibold text-[#8592a3]">
                              Akt.{" "}
                              {activeCluster.cohorts.length > 3
                                ? `${activeCluster.cohorts[activeCluster.cohorts.length - 1]}–${activeCluster.cohorts[0]}`
                                : activeCluster.cohorts.join(", ")}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-[#384551] leading-snug">
                          {activeCluster.name}
                        </h4>
                        <p className="text-xs text-[#697a8d] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#696cff] shrink-0" />
                          <span className="truncate">
                            {activeCluster.city}, {activeCluster.country}
                          </span>
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#e7e7ff] text-[#696cff] text-sm font-extrabold">
                          {activeCluster.records.length}
                        </span>
                        <p className="text-[10px] font-semibold uppercase text-[#8592a3] mt-0.5">
                          Alumni
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSideTab("CAMPUS_LIST")}
                        className="text-xs font-semibold text-[#566a7f] hover:text-[#696cff] cursor-pointer"
                      >
                        &larr; Semua Kampus
                      </button>
                      <button
                        type="button"
                        onClick={() => flyToCluster(activeCluster, true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#d9dee3] hover:bg-[#f5f5f9] text-[11px] font-semibold text-[#696cff] cursor-pointer"
                      >
                        <LocateFixed className="w-3 h-3" />
                        <span>Zoom di Peta</span>
                      </button>
                    </div>

                    {activeCluster.records.length > 5 && (
                      <div className="relative pt-1">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/3 text-[#a1acb8]" />
                        <input
                          type="text"
                          value={campusStudentSearch}
                          onChange={(e) => setCampusStudentSearch(e.target.value)}
                          placeholder={`Cari dari ${activeCluster.records.length} alumni di kampus ini...`}
                          className="sneat-input pl-8 pr-3 py-1.5 text-xs"
                        />
                      </div>
                    )}
                  </div>

                  {/* Student Roster */}
                  <div className="overflow-y-auto divide-y divide-[#eceef1] flex-1">
                    {filteredCampusStudents.length > 0 ? (
                      filteredCampusStudents.map((student, sIdx) => (
                        <div
                          key={student.id}
                          className="px-4 py-3 hover:bg-[#f9fafb] transition-colors flex items-start justify-between gap-2.5"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-xs font-bold text-[#384551]">
                              {sIdx + 1}. {student.fullName}
                            </p>
                            <p className="text-xs text-[#696cff] font-semibold">
                              {student.majorOrRole}
                            </p>
                            <p className="text-[11px] text-[#8592a3]">
                              {formatAlumniSubLabel(student)} &middot; Eks {student.lastClass}
                            </p>
                          </div>

                          {onInspectAlumni && (
                            <button
                              type="button"
                              onClick={() => onInspectAlumni(student)}
                              title="Lihat Detail Alumni"
                              className="p-1.5 rounded-md border border-[#eceef1] bg-white hover:bg-[#e7e7ff] hover:text-[#696cff] text-[#697a8d] shrink-0 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-xs text-[#a1acb8]">
                        Tidak ditemukan nama/jurusan yang cocok di kampus ini.
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="p-8 text-center text-xs text-[#a1acb8]">
                  Pilih salah satu titik kampus pada peta untuk melihat daftar alumni.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-[#8592a3] px-1 print:hidden">
        <Filter className="w-3.5 h-3.5 text-[#a1acb8] shrink-0" />
        <span>
          Menampilkan <strong className="text-[#384551]">{totalMappedAlumni}</strong> alumni pada{" "}
          <strong className="text-[#384551]">{clusters.length}</strong> titik lokasi kampus.
        </span>
      </div>
    </div>
  );
}
