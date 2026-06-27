import { useEffect, useState } from 'react';
import { fetchAiAssignments, createAiAssignment } from '../services/api';
import type { Assignment } from '../types/assignment';
import type { Materia } from '../types/materia';

interface TeacherAiAssignmentsProps {
  materia: Materia;
  onBack: () => void;
  onOpenGrading: (assignmentId: number, title: string) => void;
}

export default function TeacherAiAssignments({
  materia,
  onBack,
  onOpenGrading,
}: TeacherAiAssignmentsProps) {
  const [assignments, setAssignments] = useState<Assignment[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [triggerLoad, setTriggerLoad] = useState(0);

  // Form states for creation
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [keyFile, setKeyFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      setLoading(true);
      setError(null);
    });

    fetchAiAssignments(materia.id)
      .then((data) => {
        if (active) setAssignments(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Error al cargar tareas.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [materia.id, triggerLoad]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Por favor ingresa un título.');
      return;
    }
    if (!keyFile) {
      setFormError('Por favor selecciona un solucionario.');
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      await createAiAssignment(materia.id, title, description, keyFile);
      setFormOpen(false);
      setTitle('');
      setDescription('');
      setKeyFile(null);
      setTriggerLoad((prev) => prev + 1);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error al crear la tarea.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080c24] text-[#eaf0ff] px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2a3266] pb-6">
          <div className="space-y-1">
            <h1 className="font-[var(--heading)] text-2xl sm:text-3xl font-bold tracking-tight text-[#eaf0ff]">
              Tareas Calificadas por IA
            </h1>
            <p className="text-sm text-[#a6b0dc]">
              Materia: <span className="font-semibold text-[#8b5cf6]">{materia.nombreMateria}</span>
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="px-4 py-2.5 text-sm font-bold rounded-xl bg-gradient-to-r from-[#2fd8d8] to-[#8b5cf6] text-[#080c24] shadow-[0_4px_15px_rgba(139,92,246,0.3)] hover:brightness-110 transition"
            >
              + Crear Tarea con IA
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#1a2150] border border-[#2a3266] text-[#a6b0dc] hover:bg-[#242d6c] hover:text-[#eaf0ff] transition"
            >
              ← Volver
            </button>
          </div>
        </div>

        {/* List content */}
        <div className="space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-16 bg-[#0c1130] border border-[#2a3266] rounded-2xl space-y-3">
              <div className="w-8 h-8 border-4 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-[#a6b0dc]">Cargando tareas con IA de la materia…</p>
            </div>
          ) : error ? (
            <div className="p-6 bg-[#221a14] border border-red-900 rounded-2xl text-center space-y-4">
              <p className="text-sm text-red-400 font-semibold">{error}</p>
              <button
                type="button"
                onClick={() => setTriggerLoad((prev) => prev + 1)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-950/40 border border-red-900 text-red-300 hover:bg-red-900/40 transition"
              >
                Reintentar
              </button>
            </div>
          ) : !assignments || assignments.length === 0 ? (
            <div className="text-center p-16 bg-[#0c1130]/60 border border-[#2a3266] border-dashed rounded-2xl space-y-3">
              <span className="text-4xl">🤖</span>
              <h3 className="text-sm font-semibold text-[#eaf0ff]">Sin tareas con IA creadas</h3>
              <p className="text-xs text-[#a6b0dc] max-w-xs mx-auto">
                No has configurado evaluaciones de fotos manuscritas. Crea una nueva tarea y sube el solucionario de referencia.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {assignments.map((assign) => (
                <div
                  key={assign.id}
                  className="flex flex-col justify-between p-6 bg-[#0c1130] border border-[#2a3266] rounded-2xl hover:border-[#8b5cf6]/50 transition duration-200 space-y-4 text-left"
                >
                  <div className="space-y-3">
                    <h3 className="font-bold text-base text-[#eaf0ff] leading-tight">
                      {assign.titulo}
                    </h3>
                    {assign.descripcion && (
                      <p className="text-xs text-[#a6b0dc] leading-relaxed line-clamp-2">
                        {assign.descripcion}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#2a3266]/40 flex items-center justify-between text-xs text-[#a6b0dc]">
                    <span className="text-[11px] text-[#5c6699] font-medium">
                      Creado: {new Date(assign.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenGrading(assign.id, assign.titulo)}
                      className="px-4 py-2 rounded-lg bg-[#8b5cf6] hover:bg-[#7c4ee0] text-[#eaf0ff] font-bold text-xs shadow-md transition"
                    >
                      Revisar entregas
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Creation Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080c24]/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-3xl border border-[#2a3266] bg-[#0c1130] p-7 shadow-[0_30px_70px_rgba(0,0,0,0.8)] space-y-5 text-left"
          >
            <h2 className="font-[var(--heading)] text-lg font-bold text-[#eaf0ff]">
              Nueva Tarea Evaluada por IA
            </h2>

            {formError && (
              <div className="p-3 text-xs text-red-400 bg-red-950/40 border border-red-900 rounded-xl text-center">
                {formError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="task-title" className="block text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider">
                Título de la Tarea
              </label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Laboratorio 1: Base de Datos"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#2a3266] bg-[#080c24] text-[#eaf0ff] focus:border-[#8b5cf6] focus:outline-none placeholder:text-[#5c6699]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-desc" className="block text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider">
                Descripción / Instrucciones
              </label>
              <textarea
                id="task-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Indica qué preguntas deben responder los alumnos..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#2a3266] bg-[#080c24] text-[#eaf0ff] focus:border-[#8b5cf6] focus:outline-none placeholder:text-[#5c6699]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-file" className="block text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider">
                Solucionario o Rúbrica (PDF o Imagen)
              </label>
              <input
                id="task-file"
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setKeyFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-[#a6b0dc] file:mr-4 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#1a2150] file:text-[#eaf0ff] file:hover:bg-[#242d6c] border border-[#2a3266] rounded-xl bg-[#080c24] p-1.5"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                disabled={saving}
                className="rounded-xl border border-[#2a3266] bg-[#131a40] px-4 py-2.5 text-xs font-semibold text-[#c2cbf0] hover:bg-[#1a2150] transition disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-[#2fd8d8] to-[#8b5cf6] px-5 py-2.5 text-xs font-bold text-[#06122b] hover:brightness-110 transition disabled:opacity-50"
              >
                {saving ? 'Creando…' : 'Crear Tarea'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
