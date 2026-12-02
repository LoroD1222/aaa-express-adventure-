type DataConnection = EventTarget & { saveData?: boolean };

export const reducedDataQuery = "(prefers-reduced-data: reduce)";

export function dataConnection() {
  return (navigator as Navigator & { connection?: DataConnection }).connection;
}

export function savesData() {
  return window.matchMedia(reducedDataQuery).matches || dataConnection()?.saveData === true;
}
