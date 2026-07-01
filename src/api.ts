import type { SensorReading } from "./types";

const API_URL = "https://embarcados-server.onrender.com/api/sensor";

export async function fetchSensorReadings(): Promise<SensorReading[]> {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error(`Falha ao buscar dados: ${response.status} ${response.statusText}`);
  }
  const data: SensorReading[] = await response.json();
  return data.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}
