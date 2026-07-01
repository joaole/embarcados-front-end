import "./style.css";
import { fetchSensorReadings } from "./api";
import { renderDeviceChart, renderStatusChart, renderTimelineChart } from "./charts";
import { renderTable, resetTablePage } from "./table";
import type { SensorReading } from "./types";
import { uniqueDevices } from "./utils";

const app = document.querySelector<HTMLDivElement>("#app")!;

app.innerHTML = `
  <div class="page">
    <header class="page__header">
      <div>
        <h1>Painel de Sensores Embarcados</h1>
        <p class="subtitle">Dados em tempo real de <code>/api/sensor</code></p>
      </div>
      <div class="controls">
        <select id="device-filter">
          <option value="">Todos os dispositivos</option>
        </select>
        <button id="refresh-btn">↻ Atualizar</button>
      </div>
    </header>

    <section class="cards" id="summary-cards"></section>

    <section class="charts-grid">
      <div class="card">
        <h2>Distribuição por Status</h2>
        <div class="chart-wrap"><canvas id="status-chart"></canvas></div>
      </div>
      <div class="card">
        <h2>Leituras por Dispositivo</h2>
        <div class="chart-wrap"><canvas id="device-chart"></canvas></div>
      </div>
      <div class="card card--wide">
        <h2>Leituras por Dia</h2>
        <div class="chart-wrap"><canvas id="timeline-chart"></canvas></div>
      </div>
    </section>

    <section class="card">
      <h2>Histórico de Leituras</h2>
      <div id="table-container"></div>
    </section>

    <p id="status-message" class="status-message" role="status"></p>
  </div>
`;

const deviceFilter = app.querySelector<HTMLSelectElement>("#device-filter")!;
const refreshBtn = app.querySelector<HTMLButtonElement>("#refresh-btn")!;
const summaryCards = app.querySelector<HTMLElement>("#summary-cards")!;
const tableContainer = app.querySelector<HTMLElement>("#table-container")!;
const statusMessage = app.querySelector<HTMLElement>("#status-message")!;

let allReadings: SensorReading[] = [];

async function loadData(): Promise<void> {
  setStatus("Carregando dados...");
  refreshBtn.disabled = true;
  try {
    allReadings = await fetchSensorReadings();
    populateDeviceFilter(allReadings);
    resetTablePage();
    applyFilterAndRender();
    setStatus(`Atualizado em ${new Date().toLocaleTimeString("pt-BR")}`);
  } catch (err) {
    setStatus(`Erro ao carregar dados: ${(err as Error).message}`, true);
  } finally {
    refreshBtn.disabled = false;
  }
}

function populateDeviceFilter(readings: SensorReading[]): void {
  const selected = deviceFilter.value;
  const devices = uniqueDevices(readings);
  deviceFilter.innerHTML =
    `<option value="">Todos os dispositivos</option>` +
    devices.map((d) => `<option value="${d}">${d}</option>`).join("");
  deviceFilter.value = devices.includes(selected) ? selected : "";
}

function applyFilterAndRender(): void {
  const selectedDevice = deviceFilter.value;
  const filtered = selectedDevice
    ? allReadings.filter((r) => r.device_id === selectedDevice)
    : allReadings;

  renderSummary(filtered);
  renderStatusChart(document.querySelector("#status-chart")!, filtered);
  renderDeviceChart(document.querySelector("#device-chart")!, filtered);
  renderTimelineChart(document.querySelector("#timeline-chart")!, filtered);
  renderTable(tableContainer, filtered);
}

function renderSummary(readings: SensorReading[]): void {
  const total = readings.length;
  const devices = uniqueDevices(readings).length;
  const latest = readings[0];
  const lastStatus = latest ? latest.status : "-";

  summaryCards.innerHTML = `
    <div class="card card--stat">
      <span class="stat-label">Total de Leituras</span>
      <span class="stat-value">${total}</span>
    </div>
    <div class="card card--stat">
      <span class="stat-label">Dispositivos</span>
      <span class="stat-value">${devices}</span>
    </div>
    <div class="card card--stat">
      <span class="stat-label">Último Status</span>
      <span class="stat-value">${lastStatus}</span>
    </div>
  `;
}

function setStatus(message: string, isError = false): void {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("status-message--error", isError);
}

deviceFilter.addEventListener("change", () => {
  resetTablePage();
  applyFilterAndRender();
});
refreshBtn.addEventListener("click", () => loadData());

loadData();
