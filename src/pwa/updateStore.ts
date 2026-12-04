import { registerSW } from "virtual:pwa-register";

interface PwaState {
  needRefresh: boolean;
  checking: boolean;
}

let state: PwaState = { needRefresh: false, checking: false };
const listeners = new Set<() => void>();

const setState = (patch: Partial<PwaState>) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
};

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getSnapshot = () => state;

let registration: ServiceWorkerRegistration | undefined;
let updateSW: ((reloadPage?: boolean) => Promise<void>) | undefined;

const CHECK_INTERVAL = 60 * 60 * 1000; // hourly background check

if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  updateSW = registerSW({
    onNeedRefresh() {
      setState({ needRefresh: true });
    },
    onRegisteredSW(_url, reg) {
      registration = reg;
      if (!reg) return;

      setInterval(() => reg.update().catch(() => {}), CHECK_INTERVAL);

      // already waiting from a previous visit
      if (reg.waiting) setState({ needRefresh: true });
    },
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      registration?.update().catch(() => {});
    }
  });
}

/** Look for a new service worker. Resolves true if an update is ready. */
export async function checkForUpdate(): Promise<boolean> {
  if (!registration) return state.needRefresh;

  setState({ checking: true });

  try {
    await registration.update();

    const installing = registration.installing;
    if (installing) {
      await new Promise<void>((resolve) => {
        const timeout = setTimeout(resolve, 10_000);
        installing.addEventListener("statechange", () => {
          if (
            installing.state === "installed" ||
            installing.state === "redundant"
          ) {
            clearTimeout(timeout);
            resolve();
          }
        });
      });
    }

    if (registration.waiting) setState({ needRefresh: true });
  } catch {
    // offline or fetch failed: keep the current state
  } finally {
    setState({ checking: false });
  }

  return state.needRefresh;
}

/** Activate the waiting service worker and reload. */
export async function applyUpdate() {
  if (updateSW) await updateSW(true);
  else window.location.reload();
}

/** Unregister service workers, clear all caches, reload from network. */
export async function hardRefresh() {
  try {
    if ("serviceWorker" in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((reg) => reg.unregister()));
    }

    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } finally {
    window.location.reload();
  }
}