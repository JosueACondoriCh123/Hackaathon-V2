// Contrato de métricas agregadas para el docente.
// Refleja la estructura de src/mocks/analyticsMock.json.

export interface TopicAnalytics {
  conceptualTopic: string;
  totalQuestionsEvaluated: number;
  totalErrors: number;
  /** Porcentaje de fallo (0-100) sobre el total evaluado */
  failureRatePercentage: number;
  /** Texto de una pregunta representativa con alta tasa de error */
  criticalQuestionSample: string;
  /** Opción incorrecta más seleccionada ("A" | "B" | "C" | "D") */
  commonWrongOptionSelected: string;
  affectedStudentsCount: number;
}

export interface ClassAnalytics {
  quizTitle: string;
  totalStudents: number;
  /** Promedio de la nota del curso (0-100) */
  averageScore: number;
  topics: TopicAnalytics[];
}
