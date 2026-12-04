import { useSyncExternalStore } from "react";
import {
  applyUpdate,
  checkForUpdate,
  getSnapshot,
  hardRefresh,
  subscribe,
} from "./updateStore";

export function usePwaUpdate() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return { ...state, checkForUpdate, applyUpdate, hardRefresh };
}
