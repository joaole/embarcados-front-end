import type { SensorReading } from "./types";

export function countBy<T>(items: T[], key: (item: T) => string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const k = key(item);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return counts;
}

export function groupByDay(readings: SensorReading[]): Map<string, number> {
  return countBy(readings, (r) => r.timestamp.slice(0, 10));
}

export function uniqueDevices(readings: SensorReading[]): string[] {
  return [...new Set(readings.map((r) => r.device_id))].sort();
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  const datePart = date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  const timePart = date.toLocaleTimeString("pt-BR");
  return `${datePart} ${timePart}`;
}

const PALETTE = [
  "#4f8cff",
  "#ff6b6b",
  "#ffd166",
  "#06d6a0",
  "#a78bfa",
  "#f97316",
  "#38bdf8",
  "#ec4899",
];

export function colorFor(index: number): string {
  return PALETTE[index % PALETTE.length];
}
