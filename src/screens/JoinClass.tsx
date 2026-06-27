import { useState } from 'react'
import { joinClass } from '../services/api'

interface JoinClassProps {
  onBack: () => void
  onJoined: () => void
}

export default function JoinClass({ onBack, onJoined }: JoinClassProps) {
  const [codigo, setCodigo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [joined, setJoined] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const cleanCode = codigo.trim().toUpperCase()

    if (!cleanCode) {
      setError('Por favor ingresa un código de clase.')
      return
    }

    setError(null)
    setLoading(true)
    try {
      await joinClass(cleanCode)
      setJoined(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al unirse a la clase.')
    } finally {
      setLoading(false)
    }
  }

  function handleSuccessDone() {
    onJoined()
  }

  return (
    <div className="min-h-screen bg-[#080c24] flex items-center justify-center px-4 py-12 text-[#a6b0dc]">
      <div className="w-full max-w-md bg-[#0c1130] border border-[#2a3266] rounded-3xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
        {/* Decorative corner glows */}
        <div className="absolute top-[-30px] right-[-30px] w-24 h-24 rounded-full bg-[radial-gradient(circle,rgba(47,216,216,0.15),transparent_70%)] pointer-events-none" />
        <div className="absolute bottom-[-30px] left-[-30px] w-24 h-24 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.1),transparent_70%)] pointer-events-none" />

        <AnimateJoinedView
          joined={joined}
          error={error}
          codigo={codigo}
          setCodigo={setCodigo}
          loading={loading}
          handleSubmit={handleSubmit}
          handleSuccessDone={handleSuccessDone}
          onBack={onBack}
        />
      </div>
    </div>
  )
}

interface AnimateJoinedViewProps {
  joined: boolean
  error: string | null
  codigo: string
  setCodigo: (val: string) => void
  loading: boolean
  handleSubmit: (e: React.FormEvent) => void
  handleSuccessDone: () => void
  onBack: () => void
}

function AnimateJoinedView({
  joined,
  error,
  codigo,
  setCodigo,
  handleSubmit,
  loading,
  handleSuccessDone,
  onBack,
}: AnimateJoinedViewProps) {
  if (joined) {
    return (
      <div className="space-y-6 text-center py-4">
        <div className="w-16 h-16 bg-[#2fd8d8]/10 border border-[#2fd8d8]/30 rounded-full flex items-center justify-center mx-auto text-3xl">
          🎉
        </div>
        <div className="space-y-2">
          <h2 className="font-[var(--heading)] text-xl font-bold text-[#eaf0ff]">
            ¡Te has unido con éxito!
          </h2>
          <p className="text-sm text-[#a6b0dc] leading-relaxed">
            Ya formas parte de la materia. Encuéntrala en tu lista de materias.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSuccessDone}
          className="w-full py-3 px-4 rounded-xl bg-[#2fd8d8] hover:bg-[#25c4c4] text-[#080c24] text-sm font-bold shadow-[0_4px_15px_rgba(47,216,216,0.25)] transition duration-200"
        >
          Ir a mis materias
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h2 className="font-[var(--heading)] text-xl font-bold text-[#eaf0ff]">Unirse a una Clase</h2>
        <p className="text-xs text-[#a6b0dc]">
          Ingresa el código proporcionado por tu docente para inscribirte en la materia.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 text-xs text-red-400 bg-red-950/40 border border-red-900 rounded-xl text-center">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="join-class-code"
            className="block text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider mb-2"
          >
            Código de la Clase
          </label>
          <input
            id="join-class-code"
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="EJ. ARQ-101-B"
            className="w-full px-4 py-3 text-center font-mono text-base tracking-wider rounded-xl border border-[#2a3266] bg-[#080c24] text-[#eaf0ff] focus:border-[#2fd8d8] focus:outline-none placeholder:text-[#5c6699] transition duration-200"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-xl bg-[#2fd8d8] hover:bg-[#25c4c4] text-[#080c24] text-sm font-bold shadow-[0_4px_15px_rgba(47,216,216,0.25)] transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-[#080c24] border-t-transparent rounded-full animate-spin" />
              <span>Verificando código…</span>
            </>
          ) : (
            'Unirme a Clase'
          )}
        </button>

        <button
          type="button"
          onClick={onBack}
          className="w-full py-2.5 px-4 rounded-xl bg-transparent border border-[#2a3266] hover:bg-[#1a2150] text-[#a6b0dc] text-xs font-semibold transition duration-200"
        >
          Cancelar y Volver
        </button>
      </form>
    </div>
  )
}
