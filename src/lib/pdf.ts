// Utilidades de PDF en el navegador:
//  - render de miniaturas por página (pdfjs-dist) para que el docente elija páginas.
//  - recorte a las páginas seleccionadas (pdf-lib) -> un nuevo PDF (File) que se sube a la API.

import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument } from 'pdf-lib';

// El worker de pdf.js servido por Vite (import ?url devuelve la ruta del asset).
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export interface LoadedPdf {
  numPages: number;
  /** Renderiza una página (1-based) a un data URL PNG para mostrarla como miniatura. */
  renderThumbnail: (pageNumber: number, scale?: number) => Promise<string>;
}

/**
 * Carga un PDF desde sus bytes. Se pasa una COPIA a pdf.js porque puede transferir
 * (detachar) el ArrayBuffer al worker; así los bytes originales siguen sirviendo para recortar.
 */
export async function loadPdf(bytes: ArrayBuffer): Promise<LoadedPdf> {
  const doc = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;

  return {
    numPages: doc.numPages,
    async renderThumbnail(pageNumber, scale = 0.45) {
      const page = await doc.getPage(pageNumber);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo crear el contexto de canvas.');
      await page.render({ canvasContext: context, viewport }).promise;
      return canvas.toDataURL('image/png');
    },
  };
}

/**
 * Recorta el PDF a las páginas indicadas (1-based, en el orden dado) y devuelve un File.
 */
export async function cropPdfToPages(
  bytes: ArrayBuffer,
  pages1Based: number[],
  filename: string,
): Promise<File> {
  const src = await PDFDocument.load(bytes.slice(0));
  const out = await PDFDocument.create();
  const total = src.getPageCount();
  const indices = pages1Based
    .map((p) => p - 1)
    .filter((i) => i >= 0 && i < total);

  const copied = await out.copyPages(src, indices);
  copied.forEach((page) => out.addPage(page));

  const result = await out.save(); // Uint8Array
  // Copiamos a un ArrayBuffer fresco: TS (lib DOM reciente) rechaza asignar
  // diricamente el Uint8Array a BlobPart porque su .buffer podría ser
  // SharedArrayBuffer; extraer un ArrayBuffer independiente lo hace seguro.
  const ab: ArrayBuffer = result.buffer.slice(
    result.byteOffset,
    result.byteOffset + result.byteLength,
  ) as ArrayBuffer;
  return new File([ab], filename, { type: 'application/pdf' });
}
