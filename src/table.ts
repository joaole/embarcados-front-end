import type { SensorReading } from "./types";
import { formatDateTime } from "./utils";

const PAGE_SIZE = 15;
let currentPage = 1;

export function renderTable(container: HTMLElement, readings: SensorReading[]): void {
  const totalPages = Math.max(1, Math.ceil(readings.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, totalPages);

  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = readings.slice(start, start + PAGE_SIZE);

  const rows = pageItems
    .map(
      (r) => `
        <tr>
          <td>${formatDateTime(r.timestamp)}</td>
          <td>${escapeHtml(r.device_id)}</td>
          <td><span class="badge badge--${slug(r.status)}">${escapeHtml(r.status)}</span></td>
        </tr>`,
    )
    .join("");

  container.innerHTML = `
    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th>Data/Hora</th>
            <th>Dispositivo</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="3" class="empty">Sem dados</td></tr>`}</tbody>
      </table>
    </div>
    <p class="scroll-hint">‹ arraste para o lado ›</p>
    <div class="pagination">
      <button id="prev-page" ${currentPage <= 1 ? "disabled" : ""}>‹ Anterior</button>
      <span>Página ${currentPage} de ${totalPages}</span>
      <button id="next-page" ${currentPage >= totalPages ? "disabled" : ""}>Próxima ›</button>
    </div>
  `;

  container.querySelector<HTMLButtonElement>("#prev-page")?.addEventListener("click", () => {
    currentPage -= 1;
    renderTable(container, readings);
  });
  container.querySelector<HTMLButtonElement>("#next-page")?.addEventListener("click", () => {
    currentPage += 1;
    renderTable(container, readings);
  });
}

export function resetTablePage(): void {
  currentPage = 1;
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-");
}

function escapeHtml(value: string): string {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}
