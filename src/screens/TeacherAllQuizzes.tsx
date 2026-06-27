import { useEffect, useState } from 'react';
import { fetchMaterias, fetchMateriaCuestionarios } from '../services/api';
import type { CuestionarioListItem } from '../types/cuestionario';
import type { Materia } from '../types/materia';

interface TeacherAllQuizzesProps {
  onBack: () => void;
  onSelectMateria: (materia: Materia) => void;
}

interface AggregatedQuiz extends CuestionarioListItem {
  materiaNombre: string;
}

export default function TeacherAllQuizzes({ onBack, onSelectMateria }: TeacherAllQuizzesProps) {
  const [quizzes, setQuizzes] = useState<AggregatedQuiz[] | null>(null);
  const [materias, setMaterias] = useState<Materia[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadAllData = async () => {
      try {
        setLoading(true);
        const mats = await fetchMaterias();
        if (!active) return;
        setMaterias(mats);

        const list: AggregatedQuiz[] = [];
        // Fetch quizzes for each materia in parallel
        await Promise.all(
          mats.map(async (mat) => {
            const matQuizzes = await fetchMateriaCuestionarios(mat.id);
            if (active) {
              list.push(
                ...matQuizzes.map((q) => ({
                  ...q,
                  materiaNombre: mat.nombreMateria,
                }))
              );
            }
          })
        );

        if (active) {
          // Sort by creation date descending
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setQuizzes(list);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Error al cargar los cuestionarios.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAllData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#080c24] text-[#eaf0ff] px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2a3266] pb-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#1b2559] px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#8b5cf6]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#8b5cf6]" />
              Resumen Global
            </span>
            <h1 className="font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff] text-left">
              Cuestionarios Creados
            </h1>
            <p className="text-sm text-[#a6b0dc] text-left">
              Gestiona todas las evaluaciones generadas con IA en tus materias
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="self-start sm:self-center px-4 py-2 text-sm font-semibold rounded-lg bg-[#1a2150] border border-[#2a3266] text-[#a6b0dc] hover:bg-[#242d6c] hover:text-[#eaf0ff] transition duration-200"
          >
            ← Volver
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 bg-[#0c1130] border border-[#2a3266] rounded-2xl space-y-3">
            <div className="w-8 h-8 border-4 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-[#a6b0dc]">Cargando todos los cuestionarios…</p>
          </div>
        ) : error ? (
          <div className="p-6 bg-[#221a14] border border-red-900 rounded-2xl text-center">
            <p className="text-sm text-red-400 font-semibold">{error}</p>
          </div>
        ) : !quizzes || quizzes.length === 0 ? (
          <div className="text-center p-16 bg-[#0c1130]/60 border border-[#2a3266] border-dashed rounded-2xl space-y-3">
            <span className="text-4xl">📝</span>
            <h3 className="text-sm font-semibold text-[#eaf0ff]">Sin cuestionarios generados</h3>
            <p className="text-xs text-[#a6b0dc] max-w-xs mx-auto">
              Ingresa a tus materias en la sección de Libros para subir tus temas de referencia y generar quizzes con IA.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {quizzes.map((quiz) => {
              const matchedMateria = materias?.find(
                (m) => m.nombreMateria.toLowerCase() === quiz.materiaNombre.toLowerCase()
              );
              return (
                <div
                  key={quiz.id}
                  className="flex flex-col justify-between p-6 bg-[#0c1130] border border-[#2a3266] rounded-2xl hover:border-[#8b5cf6]/50 transition duration-200 space-y-4 text-left"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold text-[#2fd8d8] bg-[#2fd8d8]/10 rounded-full uppercase tracking-wider">
                        {quiz.materiaNombre}
                      </span>
                      <span className="text-[10.5px] text-[#5c6699] font-medium">
                        {new Date(quiz.createdAt).toLocaleDateString('es-BO', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#eaf0ff] leading-tight">
                      {quiz.titulo}
                    </h3>
                    {quiz.descripcion && (
                      <p className="text-xs text-[#a6b0dc] leading-relaxed line-clamp-2">
                        {quiz.descripcion}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#2a3266]/40 flex items-center justify-between text-xs text-[#a6b0dc]">
                    <div className="flex gap-4">
                      <div>
                        Preguntas:{' '}
                        <span className="font-semibold text-[#eaf0ff]">{quiz.preguntasCount}</span>
                      </div>
                      <div>
                        Intentos:{' '}
                        <span className="font-semibold text-[#eaf0ff]">{quiz.intentosCount}</span>
                      </div>
                    </div>
                    {matchedMateria && (
                      <button
                        type="button"
                        onClick={() => onSelectMateria(matchedMateria)}
                        className="text-[11px] font-bold text-[#8b5cf6] hover:text-[#b794f6] transition"
                      >
                        Ver materia →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
