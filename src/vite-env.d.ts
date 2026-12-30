/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_USE_SANITY?: string;
  readonly VITE_SANITY_PROJECT_ID?: string;
  readonly VITE_SANITY_DATASET?: string;
  readonly VITE_SANITY_API_VERSION?: string;
}
