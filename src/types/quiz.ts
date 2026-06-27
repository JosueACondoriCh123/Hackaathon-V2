// Contratos de datos del cuestionario y la calificación.
// Reflejan la estructura de src/mocks/quizMock.json y la respuesta de
// calificación (GradeResult) que el backend .NET expondrá más adelante.

export interface QuizOption {
  /** Identificador de la opción: "A" | "B" | "C" | "D" */
  id: string;
  text: string;
}

export interface QuizQuestion {
  questionId: string;
  questionText: string;
  options: QuizOption[];
  /**
   * Id de la opción correcta ("A" | "B" | "C" | "D").
   * Opcional: el backend lo omite en `StudentQuizDto` (al estudiante no se le
   * muestra la respuesta hasta calificar); el mock siempre lo trae.
   */
  correctOption?: string;
  conceptualTopic: string;
  documentReference: string;
  /** Explicación que alimenta el feedback diagnóstico al calificar. Opcional por la misma razón. */
  explanation?: string;
  /** Mensaje de felicitación si el estudiante acierta (IA diagnóstica). */
  congratulation?: string;
  /** Motivo de la confusión si el estudiante falla (IA diagnóstica). */
  confusionReason?: string;
}

export interface Quiz {
  /** Id del cuestionario persistido. Opcional porque el mock no lo trae. */
  quizId?: string;
  quizTitle: string;
  sourceMaterialReference: string;
  questions: QuizQuestion[];
}

// ---- Contrato de calificación (GradeResult) ----

export interface QuestionResult {
  questionId: string;
  conceptualTopic: string;
  selectedOption: string | null;
  correctOption: string;
  isCorrect: boolean;
  diagnosticExplanation: string;
}

export interface GradeResult {
  /** Nota de 0 a 100 */
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  results: QuestionResult[];
}
