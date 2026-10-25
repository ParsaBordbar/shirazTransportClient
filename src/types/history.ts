export interface HistoryToken {
  token: string;
  header: string;
  max_entries: number;
  idle_expiry_days: number;
}

export type HistoryMode = "metro" | "bus";

export interface HistoryPlace {
  id: string;
  name: string;
  name_en: string;
}

export interface HistoryEntry {
  at: string;
  dest: HistoryPlace;
  mode: HistoryMode;
  origin: HistoryPlace;
  wheelchair: boolean;
}

export interface HistoryResponse {
  count: number;
  entries: HistoryEntry[];
}

export interface AddHistoryBody {
  origin: string;
  dest: string;
  mode: HistoryMode;
  wheelchair: boolean;
}

// same shape as one item in the GET /history entries
export type AddHistoryResponse = HistoryEntry;


export interface HistoryPlace {
  id: string;
  name: string;
  name_en: string;
}

export interface HistoryResponse {
  count: number;
  entries: HistoryEntry[];
}
