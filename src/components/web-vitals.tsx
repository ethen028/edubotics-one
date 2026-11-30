"use client";

import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";

/**
 * Sends how fast each page felt on this device (server response, first paint, largest paint, response to taps,
 * layout shift) to /api/vitals, for Admin > Health. Only the metric names, values and the page address go; the
 * server keeps just the menu section. The readings are gathered and sent in one small request when the page is
 * left or hidden, so a busy office behind one internet address doesn't use up the shared request limit.
 * Speed checklist item 30.
 */
type Reading = { name: string; value: number };
let queue: { path: string; metrics: Reading[] } | null = null;

function flush() {
  if (!queue || queue.metrics.length === 0) return;
  const body = JSON.stringify(queue);
  queue = null;
  void fetch("/api/vitals", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
}

export function WebVitals() {
  useReportWebVitals((metric) => {
    const path = location.pathname;
    if (queue && queue.path !== path) flush();
    queue ??= { path, metrics: [] };
    const known = queue.metrics.find((m) => m.name === metric.name);
    if (known) known.value = metric.value;
    else queue.metrics.push({ name: metric.name, value: metric.value });
  });
  useEffect(() => {
    const hidden = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", flush);
    };
  }, []);
  return null;
}
