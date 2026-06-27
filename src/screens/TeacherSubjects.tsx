import { useEffect, useMemo, useState } from 'react';
import {
  createMateria,
  deleteMateria,
  fetchMaterias,
  updateMateria,
} from '../services/api';
import type { Materia } from '../types/materia';

// Gradientes para el avatar de cada materia (asignados de forma determinista).
const GRADIENTS = [
  'linear-gradient(140deg,#2fd8d8,#8b5cf6)',
  'linear-gradient(140deg,#8b5cf6,#ec4899)',
  'linear-gradient(140deg,#3b82f6,#2fd8d8)',
  'linear-gradient(140deg,#f59e0b,#ec4899)',
  'linear-gradient(140deg,#34d9a8,#3b82f6)',
];

function gradientFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i)) % GRADIENTS.length;
  return GRADIENTS[hash];
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

interface TeacherSubjectsProps {
  /** Abre la generación de cuestionarios en el contexto de la materia. */
  onCreateQuiz: (materia: Materia) => void;
  /** Abre el panel de materiales de la materia. */
  onOpenMateriales: (materia: Materia) => void;
  /** Abre el panel de cuestionarios de la materia. */
  onOpenCuestionarios: (materia: Materia) => void;
  /** Abre el panel de tareas calificadas por IA. */
  onOpenAiGrading: (materia: Materia) => void;
}

export default function TeacherSubjects({
  onCreateQuiz,
  onOpenMateriales,
  onOpenCuestionarios,
  onOpenAiGrading,
}: TeacherSubjectsProps) {
  const [materias, setMaterias] = useState<Materia[] | null>(null);
  const [query, setQuery] = useState('');

  // Formulario crear/editar
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Materia | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Confirmación de borrado
  const [pendingDelete, setPendingDelete] = useState<Materia | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMaterias().then((data) => {
      if (active) setMaterias(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!materias) return [];
    const q = query.trim().toLowerCase();
    if (!q) return materias;
    return materias.filter(
      (m) =>
        m.nombreMateria.toLowerCase().includes(q) ||
        m.descripcion?.toLowerCase().includes(q),
    );
  }, [materias, query]);

  const totalStudents = useMemo(
    () => (materias ? materias.reduce((sum, m) => sum + m.studentCount, 0) : 0),
    [materias],
  );

  function openCreate() {
    setEditing(null);
    setName('');
    setDesc('');
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(materia: Materia) {
    setEditing(materia);
    setName(materia.nombreMateria);
    setDesc(materia.descripcion ?? '');
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      if (editing) {
        const updated = await updateMateria(editing.id, {
          nombreMateria: name,
          descripcion: desc,
        });
        setMaterias((prev) =>
          prev ? prev.map((m) => (m.id === updated.id ? updated : m)) : [updated],
        );
      } else {
        const created = await createMateria({ nombreMateria: name, descripcion: desc });
        setMaterias((prev) => (prev ? [created, ...prev] : [created]));
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No se pudo guardar la materia.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteMateria(pendingDelete.id);
      setMaterias((prev) =>
        prev ? prev.filter((m) => m.id !== pendingDelete.id) : prev,
      );
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  if (!materias) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#080c24] text-[#5c6699]">
        Cargando materias…
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
      <div className="mx-auto max-w-4xl">
        {/* Encabezado */}
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#241f44] px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#b794f6]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#8b5cf6]" />
              Panel del docente
            </span>
            <h1 className="mt-4 font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff]">
              Mis materias
            </h1>
            <p className="mt-1.5 text-[13.5px] text-[#a6b0dc]">
              {materias.length}{' '}
              {materias.length === 1 ? 'materia' : 'materias'} ·{' '}
              {totalStudents} estudiantes en total
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="rounded-[14px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] px-5 py-3 text-[14px] font-bold text-[#06122b] shadow-[0_12px_26px_-12px_rgba(139,92,246,0.7)] transition hover:brightness-110"
          >
            + Nueva materia
          </button>
        </header>

        {/* Búsqueda */}
        {materias.length > 0 && (
          <div className="mb-6 flex items-center gap-2.5 rounded-[14px] border-[1.5px] border-[#2a3266] bg-[#0c1130] px-3.5 transition focus-within:border-[#2fd8d8] focus-within:shadow-[0_0_0_3px_rgba(47,216,216,0.2)]">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5c6699" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar materia…"
              className="flex-1 border-none bg-transparent py-3 text-sm text-[#eaf0ff] outline-none placeholder:text-[#5c6699]"
            />
          </div>
        )}

        {/* Lista */}
        {materias.length === 0 ? (
          <EmptyState
            title="Aún no tienes materias"
            message="Crea tu primera materia para empezar a cargar material y generar cuestionarios."
            actionLabel="Crear materia"
            onAction={openCreate}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Sin resultados"
            message={`No hay materias que coincidan con “${query}”.`}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtered.map((materia) => (
              <MateriaCard
                key={materia.id}
                materia={materia}
                onCreateQuiz={() => onCreateQuiz(materia)}
                onOpenMateriales={() => onOpenMateriales(materia)}
                onOpenCuestionarios={() => onOpenCuestionarios(materia)}
                onOpenAiGrading={() => onOpenAiGrading(materia)}
                onEdit={() => openEdit(materia)}
                onDelete={() => setPendingDelete(materia)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal crear/editar */}
      {formOpen && (
        <Overlay onClose={() => !saving && setFormOpen(false)}>
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-[24px] border border-[#2a3266] bg-[#0c1130] p-7 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.7)]"
          >
            <h2 className="font-[var(--heading)] text-[21px] font-bold text-[#eaf0ff]">
              {editing ? 'Editar materia' : 'Nueva materia'}
            </h2>
            <p className="mt-1 text-[13px] text-[#a6b0dc]">
              {editing
                ? 'Actualiza el nombre o la descripción.'
                : 'Define el nombre de la materia que vas a dictar.'}
            </p>

            {formError && (
              <div className="mt-4 rounded-xl border border-[#7a3350] bg-[#3a1622] px-4 py-3 text-sm text-[#ffc2cc]">
                {formError}
              </div>
            )}

            <label className="mt-5 block">
              <span className="mb-[7px] block text-[13px] font-semibold text-[#c2cbf0]">
                Nombre de la materia
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                placeholder="Ej. Arquitectura de Software"
                className="w-full rounded-[14px] border-[1.5px] border-[#2a3266] bg-[#131a40] px-3.5 py-3 text-sm text-[#eaf0ff] outline-none transition placeholder:text-[#5c6699] focus:border-[#2fd8d8] focus:shadow-[0_0_0_3px_rgba(47,216,216,0.2)]"
              />
            </label>

            <label className="mt-4 block">
              <span className="mb-[7px] block text-[13px] font-semibold text-[#c2cbf0]">
                Descripción <span className="font-normal text-[#5c6699]">(opcional)</span>
              </span>
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                rows={3}
                placeholder="¿De qué trata la materia?"
                className="w-full resize-none rounded-[14px] border-[1.5px] border-[#2a3266] bg-[#131a40] px-3.5 py-3 text-sm text-[#eaf0ff] outline-none transition placeholder:text-[#5c6699] focus:border-[#2fd8d8] focus:shadow-[0_0_0_3px_rgba(47,216,216,0.2)]"
              />
            </label>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                disabled={saving}
                className="rounded-[12px] border border-[#2a3266] bg-[#131a40] px-4 py-2.5 text-sm font-semibold text-[#c2cbf0] transition hover:bg-[#1a2150] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-[12px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] px-5 py-2.5 text-sm font-bold text-[#06122b] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear materia'}
              </button>
            </div>
          </form>
        </Overlay>
      )}

      {/* Confirmación de borrado */}
      {pendingDelete && (
        <Overlay onClose={() => !deleting && setPendingDelete(null)}>
          <div className="w-full max-w-sm rounded-[24px] border border-[#2a3266] bg-[#0c1130] p-7 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.7)]">
            <h2 className="font-[var(--heading)] text-[20px] font-bold text-[#eaf0ff]">
              Eliminar materia
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#a6b0dc]">
              ¿Seguro que quieres eliminar{' '}
              <strong className="text-[#eaf0ff]">{pendingDelete.nombreMateria}</strong>? Se
              perderán sus materiales y cuestionarios asociados. Esta acción no se puede
              deshacer.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={deleting}
                className="rounded-[12px] border border-[#2a3266] bg-[#131a40] px-4 py-2.5 text-sm font-semibold text-[#c2cbf0] transition hover:bg-[#1a2150] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-[12px] bg-[#fb7185] px-5 py-2.5 text-sm font-bold text-[#3a1622] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? 'Eliminando…' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </Overlay>
      )}
    </div>
  );
}

/* ---------------- Subcomponentes ---------------- */

interface MateriaCardProps {
  materia: Materia;
  onCreateQuiz: () => void;
  onOpenMateriales: () => void;
  onOpenCuestionarios: () => void;
  onOpenAiGrading: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function MateriaCard({
  materia,
  onCreateQuiz,
  onOpenMateriales,
  onOpenCuestionarios,
  onOpenAiGrading,
  onEdit,
  onDelete,
}: MateriaCardProps) {
  return (
    <div className="flex flex-col rounded-[20px] border border-[#2a3266] bg-[#1a2150] p-5 transition hover:border-[#8b5cf6]/50">
      <div className="flex items-start gap-3.5">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] font-[var(--heading)] text-[20px] font-bold text-[#06122b]"
          style={{ background: gradientFor(materia.id) }}
        >
          {materia.nombreMateria.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[16.5px] font-bold leading-snug text-[#eaf0ff]">
            {materia.nombreMateria}
          </h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#a6b0dc]">
            {materia.descripcion ?? 'Sin descripción.'}
          </p>
        </div>
      </div>

      {/* Conteos */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat icon="👥" value={materia.studentCount} label="Estudiantes" />
        <Stat icon="📚" value={materia.materialCount} label="Materiales" />
        <Stat icon="📝" value={materia.quizCount} label="Cuestionarios" />
      </div>

      {/* Acción principal */}
      <button
        type="button"
        onClick={onCreateQuiz}
        className="mt-4 w-full rounded-[12px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] py-2.5 text-[13.5px] font-bold text-[#06122b] transition hover:brightness-110"
      >
        ✨ Crear cuestionario
      </button>

      {/* Accesos a materiales, cuestionarios y tareas IA */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onOpenMateriales}
          className="rounded-[12px] border border-[#2a3266] bg-[#0c1130] px-2 py-2.5 text-[11.5px] font-semibold text-[#c2cbf0] transition hover:border-[#2fd8d8]/50 hover:bg-[#131a40]"
        >
          📚 Libros
        </button>
        <button
          type="button"
          onClick={onOpenCuestionarios}
          className="rounded-[12px] border border-[#2a3266] bg-[#0c1130] px-2 py-2.5 text-[11.5px] font-semibold text-[#c2cbf0] transition hover:border-[#2fd8d8]/50 hover:bg-[#131a40]"
        >
          📝 Quizzes
        </button>
        <button
          type="button"
          onClick={onOpenAiGrading}
          className="rounded-[12px] border border-[#2a3266] bg-[#0c1130] px-2 py-2.5 text-[11.5px] font-semibold text-[#c2cbf0] transition hover:border-[#8b5cf6]/50 hover:bg-[#131a40]"
        >
          🤖 Tareas IA
        </button>
      </div>

      {/* Pie */}
      <div className="mt-4 flex items-center justify-between border-t border-[#2a3266] pt-3.5">
        <span className="text-[11.5px] text-[#5c6699]">
          Creada el {formatDate(materia.createdAt)}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            title="Editar materia"
            className="rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-[#8b9bf0] transition hover:bg-[#131a40]"
          >
            Editar
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="Eliminar materia"
            className="rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-[#fb7185] transition hover:bg-[#3a1622]"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

interface StatProps {
  icon: string;
  value: number;
  label: string;
}

function Stat({ icon, value, label }: StatProps) {
  return (
    <div className="rounded-[12px] bg-[#0c1130] px-2.5 py-2 text-center">
      <p className="text-[15px] font-bold text-[#eaf0ff]">
        <span className="mr-1 text-[12px]">{icon}</span>
        {value}
      </p>
      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.03em] text-[#5c6699]">
        {label}
      </p>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

function EmptyState({ title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="rounded-[24px] border border-dashed border-[#2a3266] bg-[#0c1130] px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#131a40] text-[26px]">
        📚
      </div>
      <h3 className="font-[var(--heading)] text-[18px] font-bold text-[#eaf0ff]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-[#a6b0dc]">
        {message}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-[12px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] px-5 py-2.5 text-sm font-bold text-[#06122b] transition hover:brightness-110"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface OverlayProps {
  onClose: () => void;
  children: React.ReactNode;
}

function Overlay({ onClose, children }: OverlayProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04061a]/70 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
