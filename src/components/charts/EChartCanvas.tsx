"use client";

import React, { useEffect, useRef, useState } from "react";
import type { ECharts, EChartsOption } from "echarts";
import { Download } from "lucide-react";

interface EChartCanvasProps {
  option: EChartsOption;
  height?: number;
  className?: string;
  onInstanceReady?: (instance: ECharts | null) => void;
}

export function EChartCanvas({
  option,
  height = 300,
  className = "",
  onInstanceReady,
}: EChartCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<ECharts | null>(null);
  const onReadyRef = useRef(onInstanceReady);
  onReadyRef.current = onInstanceReady;

  useEffect(() => {
    let active = true;
    let observer: ResizeObserver | null = null;
    let chartInstance: ECharts | null = null;

    async function mountChart() {
      if (!containerRef.current) return;
      const echarts = await import("echarts");
      if (!active || !containerRef.current) return;

      chartInstance =
        echarts.getInstanceByDom(containerRef.current) ||
        echarts.init(containerRef.current, undefined, { renderer: "canvas" });
      chartRef.current = chartInstance;
      chartInstance.setOption(option, { notMerge: true });
      onReadyRef.current?.(chartInstance);

      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(() => {
          chartInstance?.resize();
        });
        observer.observe(containerRef.current);
      }
    }

    mountChart();

    return () => {
      active = false;
      observer?.disconnect();
      if (chartRef.current) {
        onReadyRef.current?.(null);
        chartRef.current.dispose();
        chartRef.current = null;
      }
    };
    // Initialize chart once on mount and update via dedicated effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.setOption(option, { notMerge: true });
    }
  }, [option]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${className}`}
      style={{ height: `${height}px`, minHeight: `${height}px` }}
    />
  );
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  option: EChartsOption;
  height?: number;
  exportFileName?: string;
  badge?: string;
  headerRight?: React.ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  subtitle,
  option,
  height = 310,
  exportFileName,
  badge,
  headerRight,
  className = "",
}: ChartCardProps) {
  const [instance, setInstance] = useState<ECharts | null>(null);

  const handleDownloadPng = () => {
    if (!instance) return;
    const url = instance.getDataURL({
      type: "png",
      pixelRatio: 2,
      backgroundColor: "#ffffff",
    });
    const link = document.createElement("a");
    link.href = url;
    link.download = `${exportFileName || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.click();
  };

  return (
    <div className={`sneat-card p-4 sm:p-5 flex flex-col min-w-0 ${className}`}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <div className="flex items-center flex-wrap gap-2">
            <h3 className="text-sm sm:text-base font-semibold leading-snug" style={{ color: "#384551" }}>
              {title}
            </h3>
            {badge && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-label-primary shrink-0">
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs mt-0.5" style={{ color: "#a1acb8" }}>
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0 print:hidden">
          {headerRight}
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!instance}
            className="p-1.5 rounded-md border border-[#eceef1] text-[#697a8d] hover:bg-[#f5f5f9] hover:text-[#696cff] transition-colors disabled:opacity-40"
            title="Unduh Grafik PNG"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="w-full min-w-0 flex-1">
        <EChartCanvas option={option} height={height} onInstanceReady={setInstance} />
      </div>
    </div>
  );
}
