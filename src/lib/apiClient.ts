import axios from "axios";

const baseURL: string | undefined = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  // Without a base URL, requests resolve against the dev server origin and
  // Vite's SPA fallback answers them with index.html and a 200 — so the app
  // silently stores an HTML string where it expects JSON. Fail loudly instead.
  throw new Error(
    "VITE_API_BASE_URL is not set. Copy .env.example to .env and set it.",
  );
}

/** API origin + version prefix, without a trailing slash. For raw `fetch` callers. */
export const API_BASE_URL: string = baseURL.replace(/\/+$/, "");

const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Second line of defence for the same failure mode: a misconfigured base URL
// can still return an HTML error page with a 2xx status.
apiClient.interceptors.response.use((response) => {
  const contentType = response.headers["content-type"];

  if (typeof contentType === "string" && contentType.includes("text/html")) {
    throw new Error(
      `Expected JSON from ${response.config.url} but received HTML. Check VITE_API_BASE_URL.`,
    );
  }

  return response;
});

export default apiClient;
