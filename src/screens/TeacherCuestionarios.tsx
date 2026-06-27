import { useEffect, useState } from 'react'
import { fetchMateriaCuestionarios } from '../services/api'
import type { CuestionarioListItem } from '../types/cuestionario'
import type { Materia } from '../types/materia'

interface TeacherCuestionariosProps {
  materia: Materia
  onBack: () => void
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function TeacherCuestionarios({
  materia,
  onBack,
}: TeacherCuestionariosProps) {
  const [cuestionarios, setCuestionarios] = useState<CuestionarioListItem[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [triggerLoad, setTriggerLoad] = useState(0)

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) {
        setLoading(true)
        setError(null)
      }
    })
    fetchMateriaCuestionarios(materia.id)
      .then((data) => {
        if (active) setCuestionarios(data)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Error al cargar los cuestionarios.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [materia.id, triggerLoad])

  return (
    <div className="min-h-screen bg-[#080c24] text-[#eaf0ff] px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2a3266] pb-6">
          <div className="space-y-1">
            <h1 className="font-[var(--heading)] text-2xl sm:text-3xl font-bold tracking-tight text-[#eaf0ff]">
              Cuestionarios Generados
            </h1>
            <p className="text-sm text-[#a6b0dc]">
              Materia:{' '}
              <span className="font-semibold text-[#8b5cf6]">{materia.nombreMateria}</span>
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
        <div className="space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-16 bg-[#0c1130] border border-[#2a3266] rounded-2xl space-y-3">
              <div className="w-8 h-8 border-4 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-[#a6b0dc]">Cargando cuestionarios de la materia…</p>
            </div>
          ) : error ? (
            <div className="p-6 bg-[#221a14] border border-red-900 rounded-2xl text-center space-y-4">
              <p className="text-sm text-red-400 font-semibold">{error}</p>
              <button
                type="button"
                onClick={() => setTriggerLoad((prev) => prev + 1)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-950/40 border border-red-900 text-red-300 hover:bg-red-900/40 transition duration-200"
              >
                Reintentar
              </button>
            </div>
          ) : !cuestionarios || cuestionarios.length === 0 ? (
            <div className="text-center p-16 bg-[#0c1130]/60 border border-[#2a3266] border-dashed rounded-2xl space-y-3">
              <span className="text-4xl">📝</span>
              <h3 className="text-sm font-semibold text-[#eaf0ff]">Sin cuestionarios aún</h3>
              <p className="text-xs text-[#a6b0dc] max-w-xs mx-auto">
                No has generado evaluaciones para esta materia. Dirígete a la sección de
                Materiales para subir apuntes y crear tu primer cuestionario con IA.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cuestionarios.map((quiz) => (
                <div
                  key={quiz.id}
                  className="flex flex-col justify-between p-6 bg-[#0c1130] border border-[#2a3266] rounded-2xl hover:border-[#8b5cf6]/50 transition duration-200 space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-bold text-base text-[#eaf0ff] leading-tight">
                        {quiz.titulo}
                      </h3>
                      {quiz.paginaInicio !== undefined && quiz.paginaFin !== undefined && (
                        <span className="shrink-0 inline-block px-2.5 py-1 text-[11px] font-bold text-[#8b5cf6] bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 rounded-md">
                          Págs. {quiz.paginaInicio} - {quiz.paginaFin}
                        </span>
                      )}
                    </div>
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
                        <span className="font-semibold text-[#eaf0ff]">
                          {quiz.preguntasCount}
                        </span>
                      </div>
                      <div>
                        Intentos:{' '}
                        <span className="font-semibold text-[#eaf0ff]">
                          {quiz.intentosCount}
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#5c6699] font-medium">
                      {formatDate(quiz.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
