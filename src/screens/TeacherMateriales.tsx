import { useEffect, useState } from 'react'
import { fetchMateriaMateriales, uploadMaterial } from '../services/api'
import type { Material } from '../types/material'
import type { Materia } from '../types/materia'
import AymaraTranslator from '../components/AymaraTranslator'

interface TeacherMaterialesProps {
  materia: Materia
  onBack: () => void
  onGenerate: (m: Materia) => void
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

export default function TeacherMateriales({
  materia,
  onBack,
  onGenerate,
}: TeacherMaterialesProps) {
  const [materiales, setMateriales] = useState<Material[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [triggerLoad, setTriggerLoad] = useState(0)

  // Form states
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) {
        setLoading(true)
        setError(null)
      }
    })
    fetchMateriaMateriales(materia.id)
      .then((data) => {
        if (active) setMateriales(data)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Error al cargar los materiales.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [materia.id, triggerLoad])

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!file) {
      setUploadError('Por favor selecciona un archivo.')
      return
    }
    if (!title.trim()) {
      setUploadError('Ingresa un título para el material.')
      return
    }

    setUploadError(null)
    setUploading(true)
    try {
      await uploadMaterial(file, title.trim(), materia.id)
      setTitle('')
      setFile(null)
      // Reset file input
      const fileInput = document.getElementById('material-file-input') as HTMLInputElement
      if (fileInput) fileInput.value = ''
      setTriggerLoad((prev) => prev + 1)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Ocurrió un error al subir el material.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#080c24] text-[#eaf0ff] px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2a3266] pb-6">
          <div className="space-y-1">
            <h1 className="font-[var(--heading)] text-2xl sm:text-3xl font-bold tracking-tight text-[#eaf0ff]">
              Materiales de Estudio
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

        {/* Content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload panel */}
          <div className="lg:col-span-1 bg-[#0c1130] border border-[#2a3266] rounded-2xl p-6 h-fit space-y-6">
            <h2 className="font-[var(--heading)] text-lg font-bold text-[#eaf0ff]">
              Subir Nuevo Material
            </h2>
            <form onSubmit={handleUpload} className="space-y-4">
              {uploadError && (
                <div className="p-3 text-xs text-red-400 bg-red-950/40 border border-red-900 rounded-lg">
                  {uploadError}
                </div>
              )}

              <div>
                <label
                  htmlFor="material-title"
                  className="block text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider mb-2"
                >
                  Título del Material
                </label>
                <input
                  id="material-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Introducción a Patrones"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#2a3266] bg-[#080c24] text-[#eaf0ff] focus:border-[#8b5cf6] focus:outline-none placeholder:text-[#5c6699] transition duration-200"
                />
              </div>

              <div>
                <label
                  htmlFor="material-file-input"
                  className="block text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider mb-2"
                >
                  Documento (.pdf, .txt, .docx)
                </label>
                <input
                  id="material-file-input"
                  type="file"
                  accept=".pdf,.txt,.docx"
                  onChange={(e) => {
                    const selectedFile = e.target.files?.[0] || null
                    setFile(selectedFile)
                    if (selectedFile && !title) {
                      // Pre-fill title with file name without extension
                      const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, '')
                      setTitle(nameWithoutExt)
                    }
                  }}
                  className="w-full text-xs text-[#a6b0dc] file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#1a2150] file:text-[#eaf0ff] file:hover:bg-[#242d6c] hover:file:cursor-pointer file:transition file:duration-200 border border-[#2a3266] rounded-xl bg-[#080c24] p-1.5"
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#2fd8d8] to-[#8b5cf6] hover:brightness-110 text-[#080c24] text-sm font-bold shadow-[0_4px_20px_-6px_rgba(139,92,246,0.5)] transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Subiendo material…' : 'Subir material'}
              </button>
            </form>
          </div>

          {/* List panel */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-[var(--heading)] text-lg font-bold text-[#eaf0ff]">
                Materiales Cargados
              </h2>
              <button
                type="button"
                onClick={() => onGenerate(materia)}
                className="py-2.5 px-4 rounded-xl bg-[#8b5cf6] hover:bg-[#7c4ee0] text-[#eaf0ff] text-xs font-semibold shadow-[0_4px_12px_rgba(139,92,246,0.3)] transition duration-200"
              >
                ✨ Generar cuestionario
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center p-12 bg-[#0c1130] border border-[#2a3266] rounded-2xl space-y-3">
                <div className="w-8 h-8 border-4 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-[#a6b0dc]">Cargando materiales de estudio…</p>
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
            ) : !materiales || materiales.length === 0 ? (
              <div className="text-center p-12 bg-[#0c1130]/60 border border-[#2a3266] border-dashed rounded-2xl space-y-3">
                <span className="text-4xl">📚</span>
                <h3 className="text-sm font-semibold text-[#eaf0ff]">Sin materiales cargados</h3>
                <p className="text-xs text-[#a6b0dc] max-w-xs mx-auto">
                  Sube el sílabo, lecturas o apuntes en el panel lateral para que la IA pueda generar
                  evaluaciones conceptuales.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {materiales.map((mat) => (
                  <div
                    key={mat.materialId}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#0c1130] border border-[#2a3266] rounded-2xl hover:border-[#8b5cf6]/50 transition duration-200"
                  >
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-sm text-[#eaf0ff]">{mat.title}</h3>
                      <AymaraTranslator text={mat.title} />
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#a6b0dc]">
                        <span>
                          Tamaño texto:{' '}
                          <span className="font-medium text-[#eaf0ff]">
                            {mat.extractedTextLength.toLocaleString()} chars
                          </span>
                        </span>
                        <span className="hidden sm:inline text-[#2a3266]">•</span>
                        <span>Subido: {formatDate(mat.uploadedAt)}</span>
                      </div>
                    </div>
                    <a
                      href={mat.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="self-start sm:self-center py-2 px-3 text-xs font-semibold rounded-xl bg-[#1a2150] border border-[#2a3266] text-[#8b9bf0] hover:text-[#eaf0ff] hover:bg-[#242d6c] transition duration-200 flex items-center gap-1.5"
                    >
                      <span>📥</span> Ver Documento
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
