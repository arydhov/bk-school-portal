import type { EChartsOption } from "echarts";

export const GS_PALETTE = [
  "#4285F4", // Google Blue
  "#EA4335", // Google Red
  "#FBBC04", // Google Yellow
  "#34A853", // Google Green
  "#00ACC1", // Teal Cyan
  "#FF6D01", // Vibrant Orange
  "#AB47BC", // Purple
  "#EC407A", // Pink
  "#5C6BC0", // Indigo
  "#8D6E63", // Brown
  "#26A69A", // Emerald
  "#78909C", // Slate
];

export interface CountDatum {
  name: string;
  value: number;
  color?: string;
}

export function countByKey<T>(
  items: T[],
  keyFn: (item: T) => string,
  colorMap?: Record<string, string>
): CountDatum[] {
  const map = new Map<string, number>();
  for (const item of items) {
    const key = keyFn(item).trim() || "-";
    map.set(key, (map.get(key) || 0) + 1);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], idx) => ({
      name,
      value,
      color: colorMap?.[name] || GS_PALETTE[idx % GS_PALETTE.length],
    }));
}

export function buildPieOption({
  data,
  isMobile = false,
  donut = false,
  emptyText = "Belum ada data",
}: {
  data: CountDatum[];
  isMobile?: boolean;
  donut?: boolean;
  emptyText?: string;
}): EChartsOption {
  const filtered = data.filter((d) => d.value > 0);
  if (filtered.length === 0) {
    return {
      title: {
        text: emptyText,
        left: "center",
        top: "middle",
        textStyle: { color: "#a1acb8", fontSize: 13, fontWeight: "normal" },
      },
    };
  }

  return {
    tooltip: {
      trigger: "item",
      formatter: "{b}: <b>{c}</b> ({d}%)",
    },
    legend: isMobile
      ? {
          type: "scroll",
          bottom: 0,
          textStyle: { fontSize: 11, color: "#566a7f" },
        }
      : { show: false },
    series: [
      {
        type: "pie",
        radius: donut
          ? isMobile
            ? ["38%", "62%"]
            : ["40%", "60%"]
          : isMobile
            ? "56%"
            : "56%",
        center: isMobile ? ["50%", "42%"] : ["50%", "50%"],
        avoidLabelOverlap: true,
        itemStyle: {
          borderColor: "#ffffff",
          borderWidth: 2,
        },
        label: isMobile
          ? {
              show: true,
              position: "inside",
              formatter: "{c}\n({d}%)",
              fontSize: 10,
              fontWeight: "bold",
              color: "#ffffff",
            }
          : {
              show: true,
              formatter: "{b|{b}}\n{c|{c}} ({d|{d}%})",
              rich: {
                b: { fontSize: 11, fontWeight: 600, color: "#384551", lineHeight: 15 },
                c: { fontSize: 11, fontWeight: 700, color: "#384551" },
                d: { fontSize: 11, color: "#8592a3" },
              },
            },
        labelLine: isMobile ? { show: false } : { show: true, length: 12, length2: 12 },
        data: filtered.map((d, idx) => ({
          name: d.name,
          value: d.value,
          itemStyle: { color: d.color || GS_PALETTE[idx % GS_PALETTE.length] },
        })),
      },
    ],
  };
}

export function buildVerticalBarOption({
  data,
  xAxisTitle,
  yAxisTitle = "JUMLAH",
  isMobile = false,
}: {
  data: CountDatum[];
  xAxisTitle?: string;
  yAxisTitle?: string;
  isMobile?: boolean;
}): EChartsOption {
  if (data.length === 0) {
    return {
      title: {
        text: "Belum ada data",
        left: "center",
        top: "middle",
        textStyle: { color: "#a1acb8", fontSize: 13, fontWeight: "normal" },
      },
    };
  }

  return {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
    },
    grid: {
      top: 32,
      right: 16,
      bottom: xAxisTitle ? 48 : 32,
      left: 14,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      name: xAxisTitle,
      nameLocation: "middle",
      nameGap: 30,
      nameTextStyle: { fontSize: 11, fontWeight: "bold", color: "#566a7f" },
      data: data.map((d) => d.name),
      axisLabel: {
        color: "#384551",
        fontSize: isMobile ? 10 : 11,
        fontWeight: 600,
        interval: 0,
        rotate: data.length > 6 || isMobile ? 25 : 0,
        formatter: (v: string) => (v.length > 16 ? v.slice(0, 14) + ".." : v),
      },
      axisLine: { lineStyle: { color: "#d9dee3" } },
    },
    yAxis: {
      type: "value",
      name: yAxisTitle,
      nameTextStyle: { fontSize: 10, fontWeight: "bold", color: "#8592a3" },
      minInterval: 1,
      splitLine: { lineStyle: { color: "#eceef1" } },
      axisLabel: { color: "#697a8d", fontSize: 11 },
    },
    series: [
      {
        type: "bar",
        barMaxWidth: 42,
        label: {
          show: true,
          position: "top",
          fontWeight: "bold",
          fontSize: 12,
          color: "#384551",
        },
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
        },
        data: data.map((d, idx) => ({
          value: d.value,
          itemStyle: { color: d.color || GS_PALETTE[idx % GS_PALETTE.length] },
        })),
      },
    ],
  };
}

export function buildHorizontalBarOption({
  data,
  xAxisTitle = "JUMLAH",
  isMobile = false,
  preserveOrder = false,
}: {
  data: CountDatum[];
  xAxisTitle?: string;
  isMobile?: boolean;
  preserveOrder?: boolean;
}): EChartsOption {
  const ordered = preserveOrder ? [...data] : [...data].sort((a, b) => a.value - b.value);
  if (ordered.length === 0) {
    return {
      title: {
        text: "Belum ada data",
        left: "center",
        top: "middle",
        textStyle: { color: "#a1acb8", fontSize: 13, fontWeight: "normal" },
      },
    };
  }

  return {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
    },
    grid: {
      top: 14,
      right: 36,
      bottom: 36,
      left: 8,
      containLabel: true,
    },
    xAxis: {
      type: "value",
      name: xAxisTitle,
      nameLocation: "middle",
      nameGap: 24,
      nameTextStyle: { fontSize: 11, fontWeight: "bold", color: "#566a7f" },
      minInterval: 1,
      splitLine: { lineStyle: { color: "#eceef1" } },
      axisLabel: { color: "#697a8d", fontSize: 11 },
    },
    yAxis: {
      type: "category",
      data: ordered.map((d) => d.name),
      axisLine: { lineStyle: { color: "#d9dee3" } },
      axisLabel: {
        color: "#384551",
        fontSize: isMobile ? 10 : 11,
        fontWeight: 500,
        formatter: (v: string) => {
          const maxLen = isMobile ? 18 : 30;
          return v.length > maxLen ? v.slice(0, maxLen - 2) + ".." : v;
        },
      },
    },
    series: [
      {
        type: "bar",
        barMaxWidth: 24,
        label: {
          show: true,
          position: "right",
          fontWeight: "bold",
          fontSize: 11,
          color: "#384551",
        },
        itemStyle: {
          borderRadius: [0, 4, 4, 0],
        },
        data: ordered.map((d, idx) => ({
          value: d.value,
          itemStyle: { color: d.color || GS_PALETTE[idx % GS_PALETTE.length] },
        })),
      },
    ],
  };
}

export interface LineSeriesInput {
  name: string;
  values: number[];
  color: string;
  isArea?: boolean;
  stack?: string;
}

export function buildMultiSeriesLineOption({
  xLabels,
  seriesList,
  stacked = false,
  isMobile = false,
  showPointLabels = true,
}: {
  xLabels: string[];
  seriesList: LineSeriesInput[];
  stacked?: boolean;
  isMobile?: boolean;
  showPointLabels?: boolean;
}): EChartsOption {
  return {
    tooltip: {
      trigger: "axis",
    },
    legend: {
      type: "scroll",
      top: 0,
      textStyle: { fontSize: isMobile ? 10 : 11, color: "#566a7f" },
    },
    grid: {
      top: 42,
      right: 18,
      bottom: 28,
      left: 14,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: !stacked,
      data: xLabels,
      axisLine: { lineStyle: { color: "#d9dee3" } },
      axisLabel: { color: "#384551", fontSize: 11, fontWeight: 600 },
    },
    yAxis: {
      type: "value",
      minInterval: 1,
      splitLine: { lineStyle: { color: "#eceef1" } },
      axisLabel: { color: "#697a8d", fontSize: 11 },
    },
    series: seriesList.map((s) => ({
      name: s.name,
      type: "line",
      stack: s.stack,
      symbol: "circle",
      symbolSize: 7,
      smooth: false,
      itemStyle: { color: s.color },
      lineStyle: { width: 2.2, color: s.color },
      areaStyle: s.isArea ? { opacity: 0.25, color: s.color } : undefined,
      label: {
        show: showPointLabels,
        position: "top",
        fontSize: 10,
        fontWeight: "bold",
        color: s.color,
        formatter: (params: { value?: unknown }) => {
          const val = Number(params.value || 0);
          return val > 0 ? String(val) : "";
        },
      },
      data: s.values,
    })),
  };
}

export interface BarSeriesInput {
  name: string;
  values: number[];
  color: string;
  stack?: string;
}

export function buildGroupedBarOption({
  xLabels,
  seriesList,
  xAxisTitle,
  yAxisTitle = "JUMLAH",
  isMobile = false,
}: {
  xLabels: string[];
  seriesList: BarSeriesInput[];
  xAxisTitle?: string;
  yAxisTitle?: string;
  isMobile?: boolean;
}): EChartsOption {
  return {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
    },
    legend: {
      type: "scroll",
      top: 0,
      textStyle: { fontSize: isMobile ? 10 : 11, color: "#566a7f" },
    },
    grid: {
      top: 40,
      right: 16,
      bottom: xAxisTitle ? 48 : 30,
      left: 14,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      name: xAxisTitle,
      nameLocation: "middle",
      nameGap: 30,
      nameTextStyle: { fontSize: 11, fontWeight: "bold", color: "#566a7f" },
      data: xLabels,
      axisLine: { lineStyle: { color: "#d9dee3" } },
      axisLabel: {
        color: "#384551",
        fontSize: isMobile ? 10 : 11,
        fontWeight: 600,
        interval: 0,
        rotate: xLabels.length > 7 || isMobile ? 20 : 0,
      },
    },
    yAxis: {
      type: "value",
      name: yAxisTitle,
      nameTextStyle: { fontSize: 10, fontWeight: "bold", color: "#8592a3" },
      minInterval: 1,
      splitLine: { lineStyle: { color: "#eceef1" } },
      axisLabel: { color: "#697a8d", fontSize: 11 },
    },
    series: seriesList.map((s) => ({
      name: s.name,
      type: "bar",
      stack: s.stack,
      barMaxWidth: 26,
      itemStyle: {
        color: s.color,
        borderRadius: s.stack ? [0, 0, 0, 0] : [4, 4, 0, 0],
      },
      label: {
        show: !s.stack,
        position: "top",
        fontSize: 10,
        fontWeight: "bold",
        color: "#384551",
        formatter: (params: { value?: unknown }) => {
          const val = Number(params.value || 0);
          return val > 0 ? String(val) : "";
        },
      },
      data: s.values,
    })),
  };
}
