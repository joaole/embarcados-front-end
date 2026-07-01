import {
  Chart,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  TimeScale,
  Legend,
  Tooltip,
  type ChartConfiguration,
} from "chart.js";
import "chartjs-adapter-date-fns";
import type { SensorReading } from "./types";
import { colorFor, countBy, groupByDay, uniqueDevices } from "./utils";

Chart.register(
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  TimeScale,
  Legend,
  Tooltip,
);

let statusChart: Chart | null = null;
let timelineChart: Chart<"line", { x: string; y: number }[]> | null = null;
let deviceChart: Chart | null = null;

export function renderStatusChart(canvas: HTMLCanvasElement, readings: SensorReading[]): void {
  const counts = countBy(readings, (r) => r.status);
  const labels = [...counts.keys()];
  const data = [...counts.values()];

  const config: ChartConfiguration<"doughnut"> = {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: labels.map((_, i) => colorFor(i)),
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#e2e8f0", boxWidth: 12, font: { size: 11 } },
        },
      },
    },
  };

  statusChart?.destroy();
  statusChart = new Chart(canvas, config);
}

export function renderDeviceChart(canvas: HTMLCanvasElement, readings: SensorReading[]): void {
  const counts = countBy(readings, (r) => r.device_id);
  const labels = [...counts.keys()];
  const data = [...counts.values()];

  const config: ChartConfiguration<"bar"> = {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Leituras",
          data,
          backgroundColor: labels.map((_, i) => colorFor(i)),
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          ticks: {
            color: "#e2e8f0",
            maxRotation: 60,
            minRotation: 0,
            autoSkip: true,
            font: { size: 10 },
          },
          grid: { display: false },
        },
        y: { ticks: { color: "#e2e8f0" }, beginAtZero: true },
      },
    },
  };

  deviceChart?.destroy();
  deviceChart = new Chart(canvas, config);
}

export function renderTimelineChart(canvas: HTMLCanvasElement, readings: SensorReading[]): void {
  const devices = uniqueDevices(readings);

  const datasets = devices.map((device, i) => {
    const deviceReadings = readings.filter((r) => r.device_id === device);
    const dayCounts = groupByDay(deviceReadings);
    const points = [...dayCounts.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, count]) => ({ x: day, y: count }));

    return {
      label: device,
      data: points,
      borderColor: colorFor(i),
      backgroundColor: colorFor(i),
      tension: 0.25,
      pointRadius: 3,
    };
  });

  const config: ChartConfiguration<"line", { x: string; y: number }[]> = {
    type: "line",
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#e2e8f0", boxWidth: 12, font: { size: 11 } },
        },
      },
      scales: {
        x: {
          type: "time",
          time: { unit: "day" },
          ticks: { color: "#e2e8f0", maxRotation: 60, font: { size: 10 } },
          grid: { color: "rgba(255,255,255,0.08)" },
        },
        y: {
          ticks: { color: "#e2e8f0" },
          beginAtZero: true,
          grid: { color: "rgba(255,255,255,0.08)" },
        },
      },
    },
  };

  timelineChart?.destroy();
  timelineChart = new Chart(canvas, config);
}
