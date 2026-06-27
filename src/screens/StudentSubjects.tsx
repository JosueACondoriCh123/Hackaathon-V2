import { useEffect, useState } from 'react';
import {
  fetchStudentMaterias,
  fetchAiAssignments,
  fetchAiSubmissions,
  submitAiAssignment,
} from '../services/api';
import type { StudentMateria } from '../types/student';
import type { Assignment, Submission } from '../types/assignment';

interface StudentSubjectsProps {
  /** Abre la pantalla de unirse a una materia por código (opcional). */
  onJoinClass?: () => void;
  /** Abre el panel de diagnóstico de la tarea. */
  onOpenAiFeedback: (submission: Submission, assignmentTitle: string) => void;
}

// Gradientes para el avatar de cada materia (asignados de forma determinista),
// mismo criterio que la tarjeta del docente.
const GRADIENTS = [
  'linear-gradient(140deg,#2fd8d8,#8b5cf6)',
  'linear-gradient(140deg,#8b5cf6,#ec4899)',
  'linear-gradient(140deg,#3b82f6,#2fd8d8)',
  'linear-gradient(140deg,#f59e0b,#ec4899)',
  'linear-gradient(140deg,#34d9a8,#3b82f6)',
];

function gradientFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(id.length - 1 - i)) % GRADIENTS.length;
  return GRADIENTS[hash];
}

export default function StudentSubjects({ onJoinClass, onOpenAiFeedback }: StudentSubjectsProps) {
  const [materias, setMaterias] = useState<StudentMateria[] | null>(null);

  useEffect(() => {
    let active = true;
    fetchStudentMaterias().then((data) => {
      if (active) setMaterias(data);
    });
    return () => {
      active = false;
    };
  }, []);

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
            <span className="inline-flex items-center gap-2 rounded-full bg-[#0c1130] px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#2fd8d8]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#2fd8d8]" />
              Panel del estudiante
            </span>
            <h1 className="mt-4 font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff]">
              Mis materias
            </h1>
            <p className="mt-1.5 text-[13.5px] text-[#a6b0dc]">
              {materias.length} {materias.length === 1 ? 'materia' : 'materias'} en las que estás inscrito
            </p>
          </div>

          {onJoinClass && (
            <button
              type="button"
              onClick={onJoinClass}
              className="rounded-[14px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] px-5 py-3 text-[14px] font-bold text-[#06122b] shadow-[0_12px_26px_-12px_rgba(47,216,216,0.7)] transition hover:brightness-110"
            >
              + Unirme a una materia
            </button>
          )}
        </header>

        {/* Lista */}
        {materias.length === 0 ? (
          <EmptyState onJoinClass={onJoinClass} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {materias.map((materia) => (
              <MateriaCard
                key={materia.id}
                materia={materia}
                onOpenAiFeedback={onOpenAiFeedback}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Subcomponentes ---------------- */

function MateriaCard({
  materia,
  onOpenAiFeedback,
}: {
  materia: StudentMateria;
  onOpenAiFeedback: (submission: Submission, assignmentTitle: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [assignments, setAssignments] = useState<Assignment[] | null>(null);
  const [submissions, setSubmissions] = useState<Record<number, Submission>>({});
  const [loading, setLoading] = useState(false);
  const [uploadingTaskId, setUploadingTaskId] = useState<number | null>(null);

  const toggleExpand = async () => {
    const nextState = !expanded;
    setExpanded(nextState);

    if (nextState && !assignments) {
      setLoading(true);
      try {
        const data = await fetchAiAssignments(materia.id.toString());
        setAssignments(data);

        // Fetch submissions for each task to display current status
        for (const assign of data) {
          try {
            const subs = await fetchAiSubmissions(assign.id.toString());
            // Filter student submission (mock ID 12 or name matching our active student)
            const mySub = subs.find(
              (s) => s.estudianteId === 12 || s.estudianteNombre.includes('Ticona')
            );
            if (mySub) {
              setSubmissions((prev) => ({ ...prev, [assign.id]: mySub }));
            }
          } catch (e) {
            console.error('Error fetching submission for task', assign.id, e);
          }
        }
      } catch (err) {
        console.error('Error loading AI assignments', err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleFileUpload = async (assignmentId: number, file: File) => {
    setUploadingTaskId(assignmentId);
    try {
      const sub = await submitAiAssignment(assignmentId.toString(), file);
      setSubmissions((prev) => ({ ...prev, [assignmentId]: sub }));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al subir la tarea.');
    } finally {
      setUploadingTaskId(null);
    }
  };

  return (
    <div className="flex flex-col rounded-[20px] border border-[#2a3266] bg-[#1a2150] p-5 gap-4 hover:border-[#2fd8d8]/40 transition duration-200">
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
        </div>
      </div>

      {/* Conteos: cuestionarios, materiales y el promedio del estudiante */}
      <div className="grid grid-cols-3 gap-2">
        <Stat icon="📝" value={materia.cuestionarios} label="Cuestionarios" />
        <Stat icon="📚" value={materia.materiales} label="Materiales" />
        <Stat
          icon="📊"
          value={materia.promedio}
          label="Promedio"
          accent={materia.promedio >= 60 ? 'good' : materia.promedio > 0 ? 'low' : undefined}
        />
      </div>

      {/* Toggle button */}
      <button
        type="button"
        onClick={toggleExpand}
        className={`w-full rounded-[12px] py-2.5 text-[12.5px] font-bold transition flex items-center justify-center gap-1.5 border ${
          expanded
            ? 'bg-[#0c1130] border-[#2a3266] text-[#a6b0dc] hover:text-[#eaf0ff]'
            : 'bg-transparent border-[#2a3266] hover:border-[#2fd8d8]/50 text-[#2fd8d8]'
        }`}
      >
        <span>🤖</span> {expanded ? 'Ocultar Tareas IA' : 'Ver Tareas con IA'}
      </button>

      {/* Expanded section */}
      {expanded && (
        <div className="border-t border-[#2a3266]/40 pt-4 space-y-3.5">
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <div className="w-5 h-5 border-2 border-[#2fd8d8] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : !assignments || assignments.length === 0 ? (
            <p className="text-[11px] text-[#a6b0dc] italic text-center py-2">
              No hay tareas calificadas por IA para esta materia.
            </p>
          ) : (
            <div className="space-y-3">
              {assignments.map((assign) => {
                const sub = submissions[assign.id];
                const isUploading = uploadingTaskId === assign.id;

                return (
                  <div
                    key={assign.id}
                    className="bg-[#0c1130] border border-[#2a3266] rounded-xl p-3.5 space-y-3 text-left"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-[#eaf0ff]">{assign.titulo}</h4>
                      {assign.descripcion && (
                        <p className="text-[10px] text-[#a6b0dc] mt-0.5 leading-relaxed line-clamp-2">
                          {assign.descripcion}
                        </p>
                      )}
                    </div>

                    {isUploading ? (
                      <div className="flex flex-col items-center justify-center py-3 bg-[#080c24] border border-[#2a3266]/60 rounded-xl space-y-2">
                        <div className="w-5 h-5 border-2 border-[#2fd8d8] border-t-transparent rounded-full animate-spin" />
                        <span className="text-[10px] text-[#2fd8d8] font-semibold animate-pulse">
                          IA procesando caligrafía y realizando OCR…
                        </span>
                      </div>
                    ) : !sub ? (
                      /* Upload task file */
                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor={`file-input-${assign.id}`}
                          className="w-full text-center py-2 px-3 text-[11px] font-bold rounded-xl border border-dashed border-[#2fd8d8]/30 hover:border-[#2fd8d8]/80 text-[#2fd8d8] hover:bg-[#2fd8d8]/5 transition cursor-pointer"
                        >
                          📥 Subir foto de mi cuaderno
                        </label>
                        <input
                          id={`file-input-${assign.id}`}
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(assign.id, file);
                          }}
                          className="hidden"
                        />
                      </div>
                    ) : (
                      /* Submission status badges */
                      <div className="flex items-center justify-between bg-[#080c24] p-2.5 border border-[#2a3266]/60 rounded-xl">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[9px] text-[#5c6699] uppercase tracking-wider font-semibold">
                            Mi Entrega
                          </span>
                          <span className="text-[10px] text-[#a6b0dc]">
                            {sub.estado === 'Confirmado' ? 'Publicado' : 'Calificado por IA'}
                          </span>
                        </div>

                        {sub.estado === 'Confirmado' ? (
                          <button
                            type="button"
                            onClick={() => onOpenAiFeedback(sub, assign.titulo)}
                            className="px-3 py-1.5 rounded-lg bg-[#2fd8d8] hover:bg-[#25c4c4] text-[#080c24] text-[11px] font-bold shadow-md transition"
                          >
                            Ver Nota: {sub.notaFinal}/100
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-400 bg-amber-950/30 border border-amber-900/50 px-2.5 py-1 rounded-lg">
                            En revisión docente
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface StatProps {
  icon: string;
  value: number;
  label: string;
  /** Color del valor para el promedio: verde si aprueba, rojo si reprueba. */
  accent?: 'good' | 'low';
}

function Stat({ icon, value, label, accent }: StatProps) {
  const valueColor =
    accent === 'good' ? 'text-[#34d9a8]' : accent === 'low' ? 'text-[#fb7185]' : 'text-[#eaf0ff]';
  return (
    <div className="rounded-[12px] bg-[#0c1130] px-2.5 py-2 text-center">
      <p className={`text-[15px] font-bold ${valueColor}`}>
        <span className="mr-1 text-[12px]">{icon}</span>
        {value}
      </p>
      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.03em] text-[#5c6699]">
        {label}
      </p>
    </div>
  );
}

function EmptyState({ onJoinClass }: { onJoinClass?: () => void }) {
  return (
    <div className="rounded-[24px] border border-dashed border-[#2a3266] bg-[#0c1130] px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#131a40] text-[26px]">
        📚
      </div>
      <h3 className="font-[var(--heading)] text-[18px] font-bold text-[#eaf0ff]">
        Aún no estás en ninguna materia
      </h3>
      <p className="mx-auto mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-[#a6b0dc]">
        Únete a una materia con el código que te comparta tu docente para ver sus cuestionarios y tu progreso.
      </p>
      {onJoinClass && (
        <button
          type="button"
          onClick={onJoinClass}
          className="mt-5 rounded-[12px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] px-5 py-2.5 text-sm font-bold text-[#06122b] transition hover:brightness-110"
        >
          + Unirme a una materia
        </button>
      )}
    </div>
  );
}
