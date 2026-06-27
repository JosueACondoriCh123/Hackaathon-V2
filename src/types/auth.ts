// Contrato de autenticación. La sesión real se gestionará con Supabase Auth;
// por ahora se simula en services/api.ts.

export type UserRole = 'student' | 'teacher';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  /** Institución educativa. Opcional: el login no la devuelve, el registro sí. */
  institution?: string;
  // ---- Campos de perfil (editables por el usuario) ----
  /** Teléfono de contacto. */
  phone?: string;
  /** Carrera (estudiante) o área de especialidad (docente). */
  field?: string;
  /** Breve descripción "Sobre mí". */
  bio?: string;
}

/** Datos que captura el formulario de registro. */
export interface RegisterData {
  name: string;
  email: string;
  institution: string;
  password: string;
  role: UserRole;
}
