// Contratos para subida de material y generación de cuestionarios.
// Reflejan los endpoints del PDF: POST /material/upload y POST /quiz/generate.

export interface Material {
  materialId: string;
  title: string;
  /** Enlace al objeto en Cloudinary (mock en desarrollo). */
  url: string;
  /**
   * Longitud del texto extraído del documento (caracteres). El endpoint de
   * upload lo devuelve; el de `/list` no, así que ahí se rellena con 0.
   */
  extractedTextLength: number;
  uploadedAt: string;
}

export type Difficulty = 'facil' | 'intermedio' | 'dificil';

export interface GenerateQuizInput {
  materialId: string;
  numberOfQuestions: number;
  difficulty: Difficulty;
  /** Descripción/tema de la sección a evaluar (opcional). */
  description?: string;
  /** Página inicial de la sección del libro (opcional). */
  pageStart?: number;
  /** Página final de la sección del libro (opcional). */
  pageEnd?: number;
  /** El fragmento de PDF recortado (requerido por el backend real). */
  file?: File;
}
