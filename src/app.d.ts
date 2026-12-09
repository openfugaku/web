import type { Seo } from "#lib/seo/types.ts";

declare global {
  // File System Access API (Chromium); not yet in TypeScript's DOM library.
  interface Window {
    showDirectoryPicker?: (options?: {
      id?: string;
      mode?: "read" | "readwrite";
    }) => Promise<FileSystemDirectoryHandle>;
  }
  interface FileSystemDirectoryHandle {
    values(): AsyncIterableIterator<FileSystemHandle>;
  }

  namespace App {
    interface PageData {
      /** Per-page SEO, returned from a `+page.ts` load (see src/routes/+page.ts). */
      seo?: Seo;
    }
  }
}

export {};
