/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPER_ADMIN_PHONE?: string;
  readonly VITE_SUPER_ADMIN_PASSWORD?: string;
  readonly VITE_SUPER_ADMIN_NAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
