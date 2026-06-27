export interface Assignment {
  id: number;
  materiaId: number;
  titulo: string;
  descripcion?: string;
  solucionarioUrl: string;
  fechaLimite?: string;
  createdAt: string;
}

export interface Correction {
  questionNumber: number;
  questionText: string;
  expectedAnswer: string;
  studentAnswer: string;
  score: number;
  conceptualTopic: string;
  explanation: string;
}

export interface Submission {
  id: number;
  tareaIAId: number;
  estudianteId: number;
  estudianteNombre: string;
  archivoTareaUrl: string;
  textoExtraidoOCR?: string;
  notaFinal: number;
  notaIA: number;
  retroalimentacionGeneral?: string;
  correcciones: Correction[];
  estado: 'Pendiente' | 'CalificadoPorIA' | 'Confirmado';
  submittedAt: string;
}
