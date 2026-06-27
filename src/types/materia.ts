// Contrato de Materia para el panel del docente.
// Refleja el modelo `Materia` del backend (NombreMateria, CreateAt y las
// relaciones LibrosMateria / InscripcionesMateria), exponiendo además los
// conteos agregados que la tarjeta necesita mostrar.

export interface Materia {
  id: string;
  nombreMateria: string;
  /** Descripción corta. Nota: el backend aún no tiene esta columna en `Materia`. */
  descripcion?: string;
  /** Estudiantes inscritos (InscripcionesMateria). */
  studentCount: number;
  /** Materiales/libros cargados (LibrosMateria). */
  materialCount: number;
  /** Cuestionarios generados a partir de los materiales. */
  quizCount: number;
  /** Fecha de creación en ISO (CreateAt). */
  createdAt: string;
}

/** Datos que captura el formulario para crear o editar una materia. */
export interface MateriaInput {
  nombreMateria: string;
  descripcion?: string;
}
