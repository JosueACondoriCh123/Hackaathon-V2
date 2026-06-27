/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * URL base del backend .NET (p. ej. "http://localhost:5029").
   * Si no está definida, la app funciona con datos mock.
   */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
