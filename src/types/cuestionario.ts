// Listado de cuestionarios de una materia para el panel del docente.
// Refleja el futuro endpoint GET /Materia/{materiaId}/cuestionarios.

export interface CuestionarioListItem {
  id: string;
  titulo: string;
  descripcion?: string;
  paginaInicio?: number;
  paginaFin?: number;
  createdAt: string;
  preguntasCount: number;
  intentosCount: number;
}