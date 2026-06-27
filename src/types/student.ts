// Contratos para la vista del estudiante (sus materias) y para el listado de
// estudiantes que ve el docente.

// Refleja `InscripcionResponseDto` del backend: una materia en la que el
// estudiante está inscrito, con sus contadores agregados. Igual que la tarjeta
// del docente pero el tercer dato es el promedio del estudiante (no "estudiantes").
export interface StudentMateria {
  id: string;
  nombreMateria: string;
  /** Cuestionarios disponibles en la materia. */
  cuestionarios: number;
  /** Materiales/libros cargados por el docente. */
  materiales: number;
  /** Promedio del estudiante en los cuestionarios de la materia (0-100). */
  promedio: number;
  /** Fecha de inscripción/creación en ISO. */
  createdAt: string;
}

/** Una fila del listado de estudiantes del docente. */
export interface StudentRosterEntry {
  id: string;
  name: string;
  email: string;
  materia: string;
  completedQuizzes: number;
  totalQuizzes: number;
  /** Promedio (0-100); -1 si aún no rinde ningún cuestionario. */
  averageScore: number;
}
