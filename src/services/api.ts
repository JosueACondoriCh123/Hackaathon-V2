// Capa de acceso a datos.
//
// Cada función tiene DOS caminos con la MISMA firma y tipo de retorno:
//   1. Backend real  -> si `VITE_API_URL` está configurada (ver http.ts).
//   2. Mock local    -> si no lo está (desarrollo sin backend).
//
// Cuando el backend .NET + Supabase esté listo, NO hay que tocar las pantallas:
// solo definir VITE_API_URL en un .env. Si los paths del backend cambian,
// ajústalos en `ENDPOINTS` aquí abajo.

import quizData from '../mocks/quizMock.json';
import analyticsData from '../mocks/analyticsMock.json';
import type { GradeResult, Quiz, QuizQuestion } from '../types/quiz';
import type { ClassAnalytics } from '../types/analytics';
import type { AuthUser, RegisterData, UserRole } from '../types/auth';
import type { Materia, MateriaInput } from '../types/materia';
import type { GenerateQuizInput, Material } from '../types/material';
import type { CuestionarioListItem } from '../types/cuestionario';
import type { StudentMateria, StudentRosterEntry } from '../types/student';
import type { Assignment, Correction, Submission } from '../types/assignment';
import type { TranslateResponse } from '../types/translation';
import { apiFetch, isApiConfigured, setAuthToken } from './http';

/** Nota mínima (sobre 100) para aprobar. */
export const PASSING_THRESHOLD = 60;

/**
 * Rutas reales del backend .NET (controllers bajo `/api`, que ya va incluido en
 * VITE_API_URL). ASP.NET enruta sin distinguir mayúsculas, pero usamos la grafía
 * exacta de los controllers para que quede claro a qué apuntamos.
 */
const ENDPOINTS = {
  login: '/Auth/login',
  register: '/Auth/register',
  materias: '/Materia',
  materiasRecientes: '/Materia/recientes',
  // --- Materiales / libros ---
  materialUploadBase: '/LibroMateria/materia', // +/{materiaId}/upload
  materiaMaterialesBase: '/LibroMateria/materia', // +/{materiaId}/list
  // --- Quiz ---
  generateQuiz: '/quiz/generate',
  quizGetBase: '/quiz', // +/{quizId}
  submitAttempt: '/quiz/submit-attempt',
  materiaCuestionariosBase: '/Materia', // +/{materiaId}/cuestionarios
  // --- Inscripciones (panel del estudiante) ---
  joinClass: '/Inscripcion/inscribirse',
  studentMaterias: '/Inscripcion/mis-materias-paginado',
  // --- Aún no existen en el backend (se sirven con mock, ver LIVE) ---
  analytics: '/analytics',
  profile: '/profile',
  students: '/teacher/students',
} as const;

/**
 * Qué partes del backend ya están implementadas. Solo estas pegan al servidor
 * real (cuando VITE_API_URL está definida); el resto sigue en mock hasta que el
 * backend tenga esos endpoints. Al implementar uno nuevo, pon su flag en `true`.
 *
 * Importante: aunque uploadMaterial / generateQuiz / materiaMateriales YA existen
 * en el backend, mantenemos sus flags en false por ahora (corren en mock) hasta
 * que se despliegue y se apruebe el cableado. // TODO flip cuando el backend
 * esté desplegado.
 */
const LIVE = {
  auth: true, // /Auth/login, /Auth/register
  materias: true, // GET /Materia/recientes, POST /Materia (crear)
  quiz: false, // TODO flip cuando el backend esté desplegado (GET /quiz/{id})
  submitQuiz: false, // TODO flip cuando el backend esté desplegado (POST /quiz/submit-attempt)
  analytics: false, // TODO flip cuando el backend esté desplegado
  materialUpload: true, // POST /LibroMateria/materia/{id}/upload (ya desplegado)
  generateQuiz: true, // POST /quiz/generate (ya desplegado)
  profile: false, // TODO flip cuando el backend esté desplegado
  studentMaterias: true, // GET /Inscripcion/mis-materias-paginado (ya desplegado)
  students: false, // TODO flip cuando el backend esté desplegado
  joinClass: true, // POST /Inscripcion/inscribirse (ya desplegado)
  materiaMateriales: true, // GET /LibroMateria/materia/{id}/list (ya desplegado)
  materiaCuestionarios: true, // GET /Materia/{id}/cuestionarios (ya desplegado)
} as const;

/** Institución por defecto para el registro (sembrada por el backend DbSeeder). */
const DEFAULT_INSTITUCION_ID = 1;

/** Respuesta de /Auth/login y /Auth/register. */
interface BackendAuthResponse {
  userId: number;
  token: string;
  role: string; // "Docente" | "Estudiante"
}

/** Materia tal como la devuelve el backend (MateriaResponseDto, camelCase). */
interface BackendMateria {
  id: number;
  nombreMateria: string;
  cuestionarios: number;
  estudiantes: number;
  materiales: number;
  createAt: string;
}

/** Contenedor paginado de materias (PagedMateriaResponseDto). */
interface PagedMaterias {
  items: BackendMateria[];
  totalItems: number;
  pageNumber: number;
  totalPages: number;
}

// ---- DTOs de Quiz (backend) ----
// Reflejan los tipos de HackatonGoogle/Dtos/QuizDtos.cs (PascalCase -> JS respeta
// el camelCase del serializer del backend por defecto).

interface BackendQuizOptionDto {
  id: string;
  text: string;
}

interface BackendQuizQuestionDto {
  questionId: string;
  questionText: string;
  options: BackendQuizOptionDto[];
  correctOption: string;
  conceptualTopic: string;
  documentReference: string;
  explanation: string;
  congratulation: string;
  confusionReason: string;
}

interface BackendQuizDto {
  quizId: number;
  quizTitle: string;
  sourceMaterialReference: string;
  questions: BackendQuizQuestionDto[];
}

interface BackendFeedbackDetailDto {
  questionId: string;
  conceptualTopic: string;
  selectedOption?: string | null;
  correctOption: string;
  isCorrect: boolean;
  diagnosticExplanation: string;
}

interface BackendGradeResultDto {
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  feedbackDetails: BackendFeedbackDetailDto[];
}

// ---- DTOs de LibroMateria (backend) ----

/** Respuesta envuelta del upload: { mensaje, data: MaterialUploadResponseDto }. */
interface BackendMaterialUploadResponse {
  mensaje: string;
  data: {
    id: number;
    url: string;
    extractedTextLength: number;
  };
}

/** Fila del listado (MaterialResponseDto). */
interface BackendMaterialResponseDto {
  materialId: number;
  title: string;
  url: string;
  uploadedAt: string;
}

/** Deriva un nombre legible a partir del correo (el login no devuelve nombre). */
function deriveName(email: string): string {
  return email.split('@')[0].replace(/[._-]/g, ' ');
}

/** Guarda el token y construye el AuthUser que esperan las pantallas. */
function adoptSession(
  res: BackendAuthResponse,
  email: string,
  name?: string,
  institution?: string,
): AuthUser {
  setAuthToken(res.token);
  const role: UserRole = res.role?.toLowerCase() === 'docente' ? 'teacher' : 'student';
  return {
    id: String(res.userId),
    email,
    name: name && name.trim() ? name.trim() : deriveName(email),
    role,
    institution,
  };
}

/** Adapta una materia del backend al contrato del frontend. */
function adaptMateria(m: BackendMateria): Materia {
  return {
    id: String(m.id),
    nombreMateria: m.nombreMateria,
    descripcion: undefined, // el backend aún no guarda descripción
    studentCount: m.estudiantes,
    materialCount: m.materiales,
    quizCount: m.cuestionarios,
    createdAt: m.createAt,
  };
}

/** Adaptador de filas del listado de materiales (MaterialResponseDto -> Material). */
function adaptMaterial(m: BackendMaterialResponseDto): Material {
  return {
    materialId: String(m.materialId),
    title: m.title,
    url: m.url,
    // MaterialResponseDto no trae la longitud del texto extraído; se rellena con 0.
    extractedTextLength: 0,
    uploadedAt: m.uploadedAt,
  };
}

/** Adaptador QuizDto -> Quiz (incluye quizId y los campos diagnósticos). */
function adaptQuiz(dto: BackendQuizDto): Quiz {
  return {
    quizId: String(dto.quizId),
    quizTitle: dto.quizTitle,
    sourceMaterialReference: dto.sourceMaterialReference,
    questions: dto.questions.map(
      (q): QuizQuestion => ({
        questionId: q.questionId,
        questionText: q.questionText,
        options: q.options,
        correctOption: q.correctOption,
        conceptualTopic: q.conceptualTopic,
        documentReference: q.documentReference,
        explanation: q.explanation,
        congratulation: q.congratulation,
        confusionReason: q.confusionReason,
      }),
    ),
  };
}

/** Cierra la sesión: limpia el token JWT almacenado. */
export function logout(): void {
  setAuthToken(null);
}

/** Simula la latencia de red devolviendo el valor tras un retardo. */
function delay<T>(value: T, ms = 500): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/**
 * Autenticación. Real: POST /auth/login -> AuthUser.
 * Mock: el rol se infiere del correo (el backend lo devolverá realmente).
 */
export async function login(email: string, password: string): Promise<AuthUser> {
  const cleanEmail = email.trim().toLowerCase();

  if (isApiConfigured && LIVE.auth) {
    const res = await apiFetch<BackendAuthResponse>(ENDPOINTS.login, {
      method: 'POST',
      body: { email: cleanEmail, password },
    });
    return adoptSession(res, cleanEmail);
  }

  // --- Mock ---
  await delay(null, 600);
  if (!cleanEmail.includes('@') || password.length < 4) {
    throw new Error('Credenciales inválidas. Verifica tu correo y contraseña.');
  }
  const isTeacher = /docente|profesor|teacher|admin/.test(cleanEmail);
  return {
    id: crypto.randomUUID(),
    email: cleanEmail,
    name: cleanEmail.split('@')[0].replace(/[._-]/g, ' '),
    role: isTeacher ? 'teacher' : 'student',
  };
}

/**
 * Registro de cuenta. Real: POST /auth/register -> AuthUser.
 * Mock: valida los campos y construye el usuario con el rol elegido.
 */
export async function register(data: RegisterData): Promise<AuthUser> {
  const name = data.name.trim();
  const cleanEmail = data.email.trim().toLowerCase();
  const institution = data.institution.trim();

  if (isApiConfigured && LIVE.auth) {
    // El backend espera Nombre + Apellido separados, InstitucionId (FK) y el rol
    // como enum en español ("Docente"/"Estudiante").
    const parts = name.split(/\s+/);
    const nombre = parts[0] ?? name;
    const apellido = parts.slice(1).join(' ') || nombre;
    const res = await apiFetch<BackendAuthResponse>(ENDPOINTS.register, {
      method: 'POST',
      body: {
        nombre,
        apellido,
        institucionId: DEFAULT_INSTITUCION_ID,
        email: cleanEmail,
        password: data.password,
        // El enum RolUsuario se enlaza por número: Estudiante=0, Docente=1.
        rolUsuario: data.role === 'teacher' ? 1 : 0,
      },
    });
    return adoptSession(res, cleanEmail, name, institution);
  }

  // --- Mock ---
  await delay(null, 700);
  if (name.length < 2) {
    throw new Error('Ingresa tu nombre completo.');
  }
  if (!cleanEmail.includes('@')) {
    throw new Error('Ingresa un correo electrónico válido.');
  }
  if (institution.length < 2) {
    throw new Error('Ingresa el nombre de tu institución.');
  }
  if (data.password.length < 4) {
    throw new Error('La contraseña debe tener al menos 4 caracteres.');
  }
  return {
    id: crypto.randomUUID(),
    email: cleanEmail,
    name,
    role: data.role,
    institution,
  };
}

/** Obtiene un cuestionario para rendir. Real: GET /quiz/{quizId} (StudentQuizDto sin respuestas). */
export async function fetchQuiz(quizId: string): Promise<Quiz> {
  if (isApiConfigured && LIVE.quiz) {
    const dto = await apiFetch<BackendQuizDto>(
      `${ENDPOINTS.quizGetBase}/${quizId}`,
    );
    return adaptQuiz(dto);
  }

  // --- Mock ---
  void quizId; // el mock siempre devuelve el mismo cuestionario de ejemplo
  return delay(quizData as Quiz);
}

/**
 * Envía las respuestas y devuelve la calificación con feedback diagnóstico.
 * Real: POST /quiz/submit-attempt { quizId, answers:[{questionId, selectedOption}] }
 * -> GradeResult (la corrección es del servidor). Mock: se califica localmente
 * contra el mock del cuestionario.
 */
export async function submitQuiz(
  quizId: string,
  answers: Record<string, string | undefined>,
): Promise<GradeResult> {
  if (isApiConfigured && LIVE.submitQuiz) {
    const dto = await apiFetch<BackendGradeResultDto>(
      ENDPOINTS.submitAttempt,
      {
        method: 'POST',
        body: {
          quizId: Number(quizId),
          answers: Object.entries(answers).map(([questionId, selectedOption]) => ({
            questionId,
            selectedOption: selectedOption ?? null,
          })),
        },
      },
    );
    // Map feedbackDetails -> results (selectedOption normalizado a null).
    return {
      score: dto.score,
      correctCount: dto.correctCount,
      totalQuestions: dto.totalQuestions,
      passed: dto.passed,
      results: dto.feedbackDetails.map((f) => ({
        questionId: f.questionId,
        conceptualTopic: f.conceptualTopic,
        selectedOption: f.selectedOption ?? null,
        correctOption: f.correctOption,
        isCorrect: f.isCorrect,
        diagnosticExplanation: f.diagnosticExplanation,
      })),
    };
  }

  // --- Mock ---
  void quizId;
  const quiz = quizData as Quiz;

  const results = quiz.questions.map((q) => {
    const selectedOption = answers[q.questionId] ?? null;
    const correctOption = q.correctOption ?? '';
    return {
      questionId: q.questionId,
      conceptualTopic: q.conceptualTopic,
      selectedOption,
      correctOption,
      isCorrect: selectedOption !== null && selectedOption === correctOption,
      diagnosticExplanation: q.explanation ?? '',
    };
  });

  const correctCount = results.filter((r) => r.isCorrect).length;
  const totalQuestions = quiz.questions.length;
  const score = Math.round((correctCount / totalQuestions) * 100);

  return delay(
    {
      score,
      correctCount,
      totalQuestions,
      passed: score >= PASSING_THRESHOLD,
      results,
    },
    700,
  );
}

/** Métricas agregadas del curso para el panel del docente. Real: GET /analytics. */
export async function fetchAnalytics(): Promise<ClassAnalytics> {
  if (isApiConfigured && LIVE.analytics) {
    return apiFetch<ClassAnalytics>(ENDPOINTS.analytics);
  }

  // --- Mock ---
  return delay(analyticsData as ClassAnalytics);
}

// ---- Materias del docente ----
//
// El backend filtrará por el docente autenticado (DocenteId del JWT). En el mock
// mantenemos un arreglo en memoria para que crear/editar/eliminar sea funcional
// durante la sesión (se reinicia al recargar la página).

let mockMaterias: Materia[] = [
  {
    id: 'mat_arq',
    nombreMateria: 'Arquitectura de Software',
    descripcion: 'Patrones de diseño, microservicios y escalabilidad.',
    studentCount: 34,
    materialCount: 3,
    quizCount: 7,
    createdAt: '2026-03-04T14:00:00.000Z',
  },
  {
    id: 'mat_bd',
    nombreMateria: 'Bases de Datos',
    descripcion: 'Modelo relacional, normalización y SQL avanzado.',
    studentCount: 41,
    materialCount: 5,
    quizCount: 9,
    createdAt: '2026-03-10T14:00:00.000Z',
  },
  {
    id: 'mat_prog',
    nombreMateria: 'Programación II',
    descripcion: 'POO, estructuras de datos y algoritmos.',
    studentCount: 52,
    materialCount: 4,
    quizCount: 6,
    createdAt: '2026-02-20T14:00:00.000Z',
  },
];

/** Lista las materias del docente. Real: GET /materias. */
export async function fetchMaterias(): Promise<Materia[]> {
  if (isApiConfigured && LIVE.materias) {
    const paged = await apiFetch<PagedMaterias>(`${ENDPOINTS.materiasRecientes}?pageNumer=1`);
    return paged.items.map(adaptMateria);
  }

  // --- Mock ---
  return delay([...mockMaterias]);
}

/** Crea una materia. Real: POST /materias -> Materia. */
export async function createMateria(input: MateriaInput): Promise<Materia> {
  const nombreMateria = input.nombreMateria.trim();
  const descripcion = input.descripcion?.trim();

  if (isApiConfigured && LIVE.materias) {
    // El backend solo recibe NombreMateria (aún no guarda descripción) y devuelve
    // { mensaje, data: MateriaResponseDto }.
    const res = await apiFetch<{ mensaje: string; data: BackendMateria }>(ENDPOINTS.materias, {
      method: 'POST',
      body: { nombreMateria },
    });
    return adaptMateria(res.data);
  }

  // --- Mock ---
  await delay(null, 500);
  if (nombreMateria.length < 3) {
    throw new Error('El nombre de la materia debe tener al menos 3 caracteres.');
  }
  const nueva: Materia = {
    id: crypto.randomUUID(),
    nombreMateria,
    descripcion: descripcion || undefined,
    studentCount: 0,
    materialCount: 0,
    quizCount: 0,
    createdAt: new Date().toISOString(),
  };
  mockMaterias = [nueva, ...mockMaterias];
  return nueva;
}

/**
 * Edita una materia. El backend aún no expone PUT, así que la edición es
 * optimista (solo cliente). TODO: cuando exista PUT /Materia/:id, cablearlo.
 */
export async function updateMateria(
  id: string,
  input: MateriaInput,
): Promise<Materia> {
  const nombreMateria = input.nombreMateria.trim();
  const descripcion = input.descripcion?.trim();

  await delay(null, 400);
  if (nombreMateria.length < 3) {
    throw new Error('El nombre de la materia debe tener al menos 3 caracteres.');
  }
  let updated: Materia | undefined;
  mockMaterias = mockMaterias.map((m) => {
    if (m.id !== id) return m;
    updated = { ...m, nombreMateria, descripcion: descripcion || undefined };
    return updated;
  });
  // Si la materia vino del backend real (no está en el arreglo mock), devolvemos
  // una versión optimista preservando su id.
  return (
    updated ?? {
      id,
      nombreMateria,
      descripcion: descripcion || undefined,
      studentCount: 0,
      materialCount: 0,
      quizCount: 0,
      createdAt: new Date().toISOString(),
    }
  );
}

/**
 * Elimina una materia. El backend aún no expone DELETE, así que el borrado es
 * optimista (solo cliente). TODO: cuando exista DELETE /Materia/:id, cablearlo.
 */
export async function deleteMateria(id: string): Promise<void> {
  await delay(null, 400);
  mockMaterias = mockMaterias.filter((m) => m.id !== id);
}

// ---- Material y generación de cuestionarios ----

/**
 * Sube un documento como base conceptual. Real: POST
 * /LibroMateria/materia/{materiaId}/upload (FormData con 'Title' y 'File') ->
 * { mensaje, data: MaterialUploadResponseDto } -> Material. Mock: simula la
 * extracción de texto y devuelve un material falso.
 */
export async function uploadMaterial(
  file: File,
  title: string,
  materiaId: string,
): Promise<Material> {
  const cleanTitle = title.trim();

  if (isApiConfigured && LIVE.materialUpload) {
    const form = new FormData();
    // Las keys deben coincidir con [FromForm] UploadMaterialDto (Title, File).
    form.append('Title', cleanTitle);
    form.append('File', file);
    const res = await apiFetch<BackendMaterialUploadResponse>(
      `${ENDPOINTS.materialUploadBase}/${materiaId}/upload`,
      { method: 'POST', body: form },
    );
    return {
      materialId: String(res.data.id),
      title: cleanTitle,
      url: res.data.url,
      extractedTextLength: res.data.extractedTextLength,
      uploadedAt: new Date().toISOString(),
    };
  }

  // --- Mock ---
  await delay(null, 900);
  if (!file) {
    throw new Error('Selecciona un archivo para subir.');
  }
  if (cleanTitle.length < 3) {
    throw new Error('El título del material debe tener al menos 3 caracteres.');
  }
  // Reflejamos la subida en el conteo de la materia.
  mockMaterias = mockMaterias.map((m) =>
    m.id === materiaId ? { ...m, materialCount: m.materialCount + 1 } : m,
  );
  return {
    materialId: crypto.randomUUID(),
    title: cleanTitle,
    url: `mock://storage/${encodeURIComponent(file.name)}`,
    // Aproximación del texto extraído usando el tamaño del archivo.
    extractedTextLength: Math.max(500, Math.round(file.size * 0.6)),
    uploadedAt: new Date().toISOString(),
  };
}

/**
 * Genera un cuestionario con IA a partir de un material. Real: POST
 * /quiz/generate (GenerateQuizReqDto) -> QuizDto -> Quiz (con quizId). Mock:
 * recorta el cuestionario de ejemplo al número de preguntas pedido.
 */
export async function generateQuiz(input: GenerateQuizInput): Promise<Quiz> {
  if (isApiConfigured && LIVE.generateQuiz) {
    const formData = new FormData();
    formData.append('MaterialId', String(input.materialId));
    formData.append('NumberOfQuestions', String(input.numberOfQuestions));
    formData.append('Difficulty', input.difficulty);
    if (input.description) formData.append('Description', input.description);
    if (input.file) {
      formData.append('File', input.file);
    }

    const dto = await apiFetch<BackendQuizDto>(ENDPOINTS.generateQuiz, {
      method: 'POST',
      body: formData,
    });
    return adaptQuiz(dto);
  }

  // --- Mock ---
  await delay(null, 1300);
  const base = quizData as Quiz;
  const count = Math.min(Math.max(input.numberOfQuestions, 1), base.questions.length);
  return {
    ...base,
    questions: base.questions.slice(0, count),
  };
}

// ---- Perfil ----

/** Actualiza el perfil del usuario. Real: PUT /profile -> AuthUser. */
export async function updateProfile(user: AuthUser): Promise<AuthUser> {
  if (isApiConfigured && LIVE.profile) {
    return apiFetch<AuthUser>(ENDPOINTS.profile, { method: 'PUT', body: user });
  }

  // --- Mock ---
  await delay(null, 600);
  if (user.name.trim().length < 2) {
    throw new Error('El nombre no puede estar vacío.');
  }
  return { ...user, name: user.name.trim() };
}

// ---- Materias del estudiante ----

/** Item de materia inscrita tal como lo devuelve el backend (InscripcionResponseDto). */
interface BackendInscripcionMateria {
  id: number;
  nombreMateria: string;
  cuestionarios: number;
  materiales: number;
  /** Promedio del estudiante (0-100); 0 si aún no tiene intentos. */
  promedioNotas: number;
  createAt: string;
}

/** Contenedor paginado de inscripciones (PageInscripcionResponseDto). */
interface PagedInscripciones {
  items: BackendInscripcionMateria[];
  totalItems: number;
  pageNumber: number;
  totalPages: number;
}

/** Adapta una materia inscrita del backend al contrato del frontend. */
function adaptStudentMateria(m: BackendInscripcionMateria): StudentMateria {
  return {
    id: String(m.id),
    nombreMateria: m.nombreMateria,
    cuestionarios: m.cuestionarios,
    materiales: m.materiales,
    promedio: Math.round(m.promedioNotas),
    createdAt: m.createAt,
  };
}

/**
 * Materias en las que el estudiante está inscrito, con sus contadores y el
 * promedio del propio estudiante. Real: GET
 * /Inscripcion/mis-materias-paginado?pageNumber=1 (PageInscripcionResponseDto).
 */
export async function fetchStudentMaterias(): Promise<StudentMateria[]> {
  if (isApiConfigured && LIVE.studentMaterias) {
    const paged = await apiFetch<PagedInscripciones>(
      `${ENDPOINTS.studentMaterias}?pageNumber=1`,
    );
    return paged.items.map(adaptStudentMateria);
  }

  // --- Mock ---
  return delay([
    {
      id: 'mat_arq',
      nombreMateria: 'Arquitectura de Software',
      cuestionarios: 7,
      materiales: 3,
      promedio: 78,
      createdAt: '2026-03-04T14:00:00.000Z',
    },
    {
      id: 'mat_bd',
      nombreMateria: 'Bases de Datos',
      cuestionarios: 9,
      materiales: 5,
      promedio: 84,
      createdAt: '2026-03-10T14:00:00.000Z',
    },
    {
      id: 'mat_prog',
      nombreMateria: 'Programación II',
      cuestionarios: 6,
      materiales: 4,
      promedio: 0,
      createdAt: '2026-02-20T14:00:00.000Z',
    },
  ]);
}

// ---- Materiales y cuestionarios de una materia (panel del docente) ----

/**
 * Listado de materiales/libros de una materia. Real: GET
 * /LibroMateria/materia/{materiaId}/list -> MaterialResponseDto[] -> Material[].
 */
export async function fetchMateriaMateriales(materiaId: string): Promise<Material[]> {
  if (isApiConfigured && LIVE.materiaMateriales) {
    const rows = await apiFetch<BackendMaterialResponseDto[]>(
      `${ENDPOINTS.materiaMaterialesBase}/${materiaId}/list`,
    );
    return rows.map(adaptMaterial);
  }

  // --- Mock ---
  await delay(null, 500);
  void materiaId;
  return delay([
    {
      materialId: 'mat_arq_lib_1',
      title: 'Introducción a la Arquitectura de Software',
      url: 'mock://storage/intro-arq.pdf',
      extractedTextLength: 12480,
      uploadedAt: '2026-03-04T14:00:00.000Z',
    },
    {
      materialId: 'mat_arq_lib_2',
      title: 'Patrones de Diseño (GoF)',
      url: 'mock://storage/patrones-gof.pdf',
      extractedTextLength: 9650,
      uploadedAt: '2026-03-08T14:00:00.000Z',
    },
  ]);
}

/** Cuestionario del listado tal como lo devuelve el backend (CuestionarioListItemDto). */
interface BackendCuestionarioListItem {
  id: number;
  titulo: string;
  descripcion?: string | null;
  paginaInicio?: number | null;
  paginaFin?: number | null;
  createdAt: string;
  preguntasCount: number;
  intentosCount: number;
}

/** Adapta un cuestionario del backend al contrato del frontend (id -> string, null -> undefined). */
function adaptCuestionario(c: BackendCuestionarioListItem): CuestionarioListItem {
  return {
    id: String(c.id),
    titulo: c.titulo,
    descripcion: c.descripcion ?? undefined,
    paginaInicio: c.paginaInicio ?? undefined,
    paginaFin: c.paginaFin ?? undefined,
    createdAt: c.createdAt,
    preguntasCount: c.preguntasCount,
    intentosCount: c.intentosCount,
  };
}

/**
 * Listado de cuestionarios de una materia. Real: GET
 * /Materia/{materiaId}/cuestionarios -> CuestionarioListItemDto[].
 */
export async function fetchMateriaCuestionarios(
  materiaId: string,
): Promise<CuestionarioListItem[]> {
  if (isApiConfigured && LIVE.materiaCuestionarios) {
    const rows = await apiFetch<BackendCuestionarioListItem[]>(
      `${ENDPOINTS.materiaCuestionariosBase}/${materiaId}/cuestionarios`,
    );
    return rows.map(adaptCuestionario);
  }

  // --- Mock ---
  void materiaId;
  return delay([
    {
      id: 'cq_arq_1',
      titulo: 'Introducción a la Arquitectura',
      descripcion: 'Conceptos básicos de arquitectura de software.',
      createdAt: '2026-03-05T14:00:00.000Z',
      preguntasCount: 5,
      intentosCount: 30,
    },
    {
      id: 'cq_arq_2',
      titulo: 'Patrones de Descomposición',
      descripcion: 'Patrones para dividir monolitos en servicios.',
      paginaInicio: 24,
      paginaFin: 58,
      createdAt: '2026-03-10T14:00:00.000Z',
      preguntasCount: 7,
      intentosCount: 26,
    },
  ]);
}

// ---- Inscripción del estudiante por código ----

/**
 * Une al estudiante a una materia mediante su código de acceso. Real: POST
 * /Inscripcion/inscribirse { codigoAcceso } -> { mensaje } (solo confirma; el
 * backend no devuelve los datos de la materia). El llamador debe recargar la
 * lista de materias para ver la recién agregada. Lanza ApiError con el mensaje
 * del backend si el código no existe (404) o si ya está inscrito (400).
 */
export async function joinClass(codigo: string): Promise<void> {
  const cleanCodigo = codigo.trim().toUpperCase();

  if (isApiConfigured && LIVE.joinClass) {
    await apiFetch<{ mensaje: string }>(ENDPOINTS.joinClass, {
      method: 'POST',
      body: { codigoAcceso: cleanCodigo },
    });
    return;
  }

  // --- Mock ---
  await delay(null, 600);
  if (cleanCodigo.length < 3) {
    throw new Error('Ingresa un código de materia válido.');
  }
}

// ---- Estudiantes del docente ----

/** Listado de estudiantes inscritos en las materias del docente. */
export async function fetchStudents(): Promise<StudentRosterEntry[]> {
  if (isApiConfigured && LIVE.students) {
    return apiFetch<StudentRosterEntry[]>(ENDPOINTS.students);
  }

  // --- Mock ---
  return delay([
    { id: 's1', name: 'Ana Mamani Quispe', email: 'ana.mamani@eduai.bo', materia: 'Arquitectura de Software', completedQuizzes: 6, totalQuizzes: 7, averageScore: 84 },
    { id: 's2', name: 'Carlos Quispe Apaza', email: 'carlos.quispe@eduai.bo', materia: 'Arquitectura de Software', completedQuizzes: 4, totalQuizzes: 7, averageScore: 58 },
    { id: 's3', name: 'María Fernández Loayza', email: 'maria.fernandez@eduai.bo', materia: 'Bases de Datos', completedQuizzes: 9, totalQuizzes: 9, averageScore: 91 },
    { id: 's4', name: 'José Condori Mamani', email: 'jose.condori@eduai.bo', materia: 'Programación II', completedQuizzes: 5, totalQuizzes: 6, averageScore: 76 },
    { id: 's5', name: 'Lucía Apaza Choque', email: 'lucia.apaza@eduai.bo', materia: 'Bases de Datos', completedQuizzes: 7, totalQuizzes: 9, averageScore: 68 },
    { id: 's6', name: 'Diego Mendoza Ticona', email: 'diego.mendoza@eduai.bo', materia: 'Arquitectura de Software', completedQuizzes: 7, totalQuizzes: 7, averageScore: 79 },
    { id: 's7', name: 'Valentina Choque Flores', email: 'valentina.choque@eduai.bo', materia: 'Programación II', completedQuizzes: 6, totalQuizzes: 6, averageScore: 95 },
    { id: 's8', name: 'Sebastián Flores Vargas', email: 'sebastian.flores@eduai.bo', materia: 'Bases de Datos', completedQuizzes: 2, totalQuizzes: 9, averageScore: 45 },
    { id: 's9', name: 'Camila Vargas Gutiérrez', email: 'camila.vargas@eduai.bo', materia: 'Arquitectura de Software', completedQuizzes: 5, totalQuizzes: 7, averageScore: 82 },
    { id: 's10', name: 'Mateo Gutiérrez Calle', email: 'mateo.gutierrez@eduai.bo', materia: 'Programación II', completedQuizzes: 0, totalQuizzes: 6, averageScore: -1 },
    { id: 's11', name: 'Sofía Ramírez Huanca', email: 'sofia.ramirez@eduai.bo', materia: 'Bases de Datos', completedQuizzes: 8, totalQuizzes: 9, averageScore: 87 },
    { id: 's12', name: 'Daniel Ticona Mamani', email: 'daniel.ticona@eduai.bo', materia: 'Arquitectura de Software', completedQuizzes: 3, totalQuizzes: 7, averageScore: 61 },
  ]);
}

// ==========================================
// ---- Calificación Automatizada y Diagnóstico con IA ----
// ==========================================

let mockAiAssignments: Assignment[] = [
  {
    id: 101,
    materiaId: 1,
    titulo: "Laboratorio 1: Normalización de Bases de Datos",
    descripcion: "Sube tu solucionario para evaluar la normalización de la tabla de estudiantes y cursos hasta 3NF.",
    solucionarioUrl: "https://res.cloudinary.com/dfoe7gesw/image/upload/v1/solucionarios/lab1.pdf",
    fechaLimite: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

let mockAiSubmissions: Submission[] = [
  {
    id: 201,
    tareaIAId: 101,
    estudianteId: 10,
    estudianteNombre: "Mateo Gutiérrez Calle",
    archivoTareaUrl: "https://res.cloudinary.com/dfoe7gesw/image/upload/v1/tareas/mateo_lab1.jpg",
    textoExtraidoOCR: "1. Estudiante(id, nombre, cursoId)\n2. Curso(id, nombreCurso, docente)\nSe dividió la tabla original en dos para eliminar la dependencia transitiva de docente sobre curso y cumplir con la 3NF.",
    notaFinal: 85,
    notaIA: 85,
    retroalimentacionGeneral: "Excelente trabajo de normalización. Identificaste correctamente la dependencia transitiva, aunque podrías especificar mejor las claves primarias de cada relación.",
    correcciones: [
      {
        questionNumber: 1,
        questionText: "Identificar dependencias funcionales transitorias en la tabla original.",
        expectedAnswer: "Estudiante -> CursoId, CursoId -> Docente. Por lo tanto, Estudiante -> Docente es una dependencia transitoria.",
        studentAnswer: "El docente depende del curso, y el curso depende del estudiante, entonces el docente depende indirectamente del estudiante.",
        score: 90,
        conceptualTopic: "Dependencias Transitivas",
        explanation: "Correcto. El estudiante identificó la relación indirecta (transitiva), cumpliendo con el objetivo de la pregunta."
      },
      {
        questionNumber: 2,
        questionText: "Crear el esquema relacional resultante en 3NF.",
        expectedAnswer: "Estudiante(id, nombre, cursoId) y Curso(id, nombreCurso, docenteId) y Docente(id, nombreDocente).",
        studentAnswer: "Estudiante(id, nombre, cursoId) y Curso(id, nombreCurso, docente).",
        score: 80,
        conceptualTopic: "Esquema Relacional 3NF",
        explanation: "Casi perfecto. Omitió crear una tabla separada para el Docente, dejando el nombre del docente en la tabla Curso, lo cual podría provocar anomalías si un docente dicta múltiples cursos."
      }
    ],
    estado: "CalificadoPorIA",
    submittedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  }
];

export async function fetchAiAssignments(materiaId: string): Promise<Assignment[]> {
  if (isApiConfigured) {
    return apiFetch<Assignment[]>(`/AiGrading/materia/${materiaId}/assignments`);
  }

  // --- Mock ---
  await delay(null, 300);
  const mid = parseInt(materiaId, 10) || 1;
  return mockAiAssignments.filter((a) => a.materiaId === mid);
}

export async function createAiAssignment(
  materiaId: string,
  title: string,
  description: string,
  keyFile: File
): Promise<Assignment> {
  if (isApiConfigured) {
    const formData = new FormData();
    formData.append('Titulo', title);
    if (description) formData.append('Descripcion', description);
    formData.append('File', keyFile);

    return apiFetch<Assignment>(`/AiGrading/materia/${materiaId}/create`, {
      method: 'POST',
      body: formData,
    });
  }

  // --- Mock ---
  await delay(null, 800);
  const newAssignment: Assignment = {
    id: mockAiAssignments.length + 101,
    materiaId: parseInt(materiaId, 10) || 1,
    titulo: title,
    descripcion: description || undefined,
    solucionarioUrl: URL.createObjectURL(keyFile),
    createdAt: new Date().toISOString(),
  };
  mockAiAssignments = [...mockAiAssignments, newAssignment];
  return newAssignment;
}

export async function submitAiAssignment(
  assignmentId: string,
  file: File
): Promise<Submission> {
  if (isApiConfigured) {
    const formData = new FormData();
    formData.append('File', file);

    return apiFetch<Submission>(`/AiGrading/assignment/${assignmentId}/submit`, {
      method: 'POST',
      body: formData,
    });
  }

  // --- Mock ---
  await delay(null, 1500);
  const aid = parseInt(assignmentId, 10) || 101;
  const newSubmission: Submission = {
    id: mockAiSubmissions.length + 201,
    tareaIAId: aid,
    estudianteId: 12,
    estudianteNombre: "Daniel Ticona Mamani",
    archivoTareaUrl: URL.createObjectURL(file),
    textoExtraidoOCR: "Normalización de la tabla. 1. Estudiante(id, nombre, cursoId). 2. Curso(id, nombreCurso, docente). El docente depende directamente de la materia.",
    notaFinal: 75,
    notaIA: 75,
    retroalimentacionGeneral: "Buen intento de normalización. Separaste la relación correctamente pero cometiste una imprecisión conceptual sobre las dependencias transitivas.",
    correcciones: [
      {
        questionNumber: 1,
        questionText: "Identificar dependencias funcionales transitorias en la tabla original.",
        expectedAnswer: "Estudiante -> CursoId, CursoId -> Docente. Por lo tanto, Estudiante -> Docente es una dependencia transitoria.",
        studentAnswer: "El docente depende directamente de la materia y la materia depende del estudiante.",
        score: 70,
        conceptualTopic: "Dependencias Transitivas",
        explanation: "La materia no depende del estudiante, sino que el estudiante se inscribe en la materia. Existe una confusión sobre la dirección de la dependencia."
      },
      {
        questionNumber: 2,
        questionText: "Crear el esquema relacional resultante en 3NF.",
        expectedAnswer: "Estudiante(id, nombre, cursoId) y Curso(id, nombreCurso, docenteId) y Docente(id, nombreDocente).",
        studentAnswer: "Estudiante(id, nombre, cursoId) y Curso(id, nombreCurso, docente).",
        score: 80,
        conceptualTopic: "Esquema Relacional 3NF",
        explanation: "Correcto, es una aproximación viable si se asume que un docente solo dicta un curso."
      }
    ],
    estado: "CalificadoPorIA",
    submittedAt: new Date().toISOString(),
  };
  mockAiSubmissions = [...mockAiSubmissions, newSubmission];
  return newSubmission;
}

export async function fetchAiSubmissions(assignmentId: string): Promise<Submission[]> {
  if (isApiConfigured) {
    return apiFetch<Submission[]>(`/AiGrading/assignment/${assignmentId}/submissions`);
  }

  // --- Mock ---
  await delay(null, 400);
  const aid = parseInt(assignmentId, 10) || 101;
  return mockAiSubmissions.filter((s) => s.tareaIAId === aid);
}

export async function fetchAiSubmissionDetail(submissionId: string): Promise<Submission> {
  if (isApiConfigured) {
    return apiFetch<Submission>(`/AiGrading/submission/${submissionId}`);
  }

  // --- Mock ---
  await delay(null, 300);
  const sid = parseInt(submissionId, 10) || 201;
  const item = mockAiSubmissions.find((s) => s.id === sid);
  if (!item) throw new Error("La entrega no existe.");
  return item;
}

export async function confirmAiSubmission(
  submissionId: string,
  score: number,
  feedback: string,
  corrections: Correction[]
): Promise<Submission> {
  if (isApiConfigured) {
    return apiFetch<Submission>(`/AiGrading/submission/${submissionId}/confirm`, {
      method: 'POST',
      body: { score, feedback, corrections },
    });
  }

  // --- Mock ---
  await delay(null, 500);
  const sid = parseInt(submissionId, 10) || 201;
  const index = mockAiSubmissions.findIndex((s) => s.id === sid);
  if (index === -1) throw new Error("La entrega no existe.");
  const updated = {
    ...mockAiSubmissions[index],
    notaFinal: score,
    retroalimentacionGeneral: feedback,
    correcciones: corrections,
    estado: "Confirmado" as const,
  };
  mockAiSubmissions = [
    ...mockAiSubmissions.slice(0, index),
    updated,
    ...mockAiSubmissions.slice(index + 1),
  ];
  return updated;
}

export async function translateText(text: string, targetLanguage: 'Aymara' | 'Castellano'): Promise<string> {
  if (isApiConfigured) {
    const res = await apiFetch<TranslateResponse>('/Translation/translate', {
      method: 'POST',
      body: { text, targetLanguage },
    });
    return res.translatedText;
  }

  // --- Mock ---
  await delay(null, 450);
  if (targetLanguage === 'Aymara') {
    if (text.toLowerCase().includes('base de datos')) return 'Uka yatiyäwi tantachawi (Base de Datos)';
    if (text.toLowerCase().includes('cuestionario')) return 'Yatichawi jiskt\'anaka (Cuestionario)';
    if (text.toLowerCase().includes('normalización')) return 'Kuskachaña yatiyäwi (Normalización)';
    if (text.toLowerCase().includes('estudiante')) return 'Yatiqiri (Estudiante)';
    if (text.toLowerCase().includes('docente')) return 'Yatichiri (Docente)';
    return `[Aymara] ${text}`;
  }
  return text.replace('[Aymara] ', '');
}

export async function generateRemedial(concept: string, materia: string): Promise<string> {
  if (isApiConfigured) {
    const res = await apiFetch<{ remedialText: string }>('/Quiz/generate-remedial', {
      method: 'POST',
      body: { concept, materia },
    });
    return res.remedialText;
  }

  // --- Mock ---
  await delay(null, 1000);
  return `
# Ficha de Repaso: ${concept}

## 💡 ¿Qué significa este concepto?
El concepto **${concept}** en la materia **${materia}** se refiere a uno de los pilares de la asignatura. Para entenderlo de manera amigable: imagina que estás ordenando una biblioteca de libros; en lugar de apilar todos los libros en una gran mesa desordenada (monolito/tabla plana), decides agruparlos cuidadosamente en estantes específicos por categoría o autor para encontrar cada libro al instante y sin redundancia.

## 🛠️ Ejemplos Prácticos
- **Ejemplo 1 (Contexto Real)**: En un sistema de ventas, almacenar el nombre y teléfono del cliente repetidamente en cada fila de compra genera anomalías. Al aplicar este concepto, separamos la información en una tabla independiente de clientes.
- **Ejemplo 2 (Contexto Real)**: En una escuela, separar los datos de las materias y las inscripciones en tablas separadas para evitar redundancia y garantizar la integridad referencial.

## 📝 Pregunta de Autoevaluación Rápida
**Pregunta**: ¿Qué tipo de anomalía evitamos principalmente al estructurar correctamente este concepto?
*A) Anomalías de inserción y actualización*  
*B) Lentitud al encender el servidor*  
*C) Pérdida total del código fuente*  

**Respuesta Correcta**: **A**. Al organizar los esquemas, prevenimos inconsistencias de datos al registrar información duplicada.

## 🚀 Consejos Clave para el Docente
1. **Dibujar en la Pizarra**: Dibuja una tabla redundante con datos reales de la vida cotidiana (ej. facturación) y muestra cómo se genera inconsistencia al modificar un valor.
2. **Atajar Malentendidos**: Los estudiantes a menudo confunden la clave foránea con una duplicación innecesaria. Explícales que la referencia mínima es clave para la consistencia.
  `;
}

