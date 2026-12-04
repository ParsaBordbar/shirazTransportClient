/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />
/// <reference types="vite-plugin-pwa/client" />
interface ImportMetaEnv {
  /** API origin + version prefix, e.g. https://api.shiraz-transport.ir/api/v2 */
  readonly VITE_API_BASE_URL?: string;
}
