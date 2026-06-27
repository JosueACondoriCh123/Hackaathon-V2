import type { Submission } from '../types/assignment';
import AymaraTranslator from '../components/AymaraTranslator';

interface StudentAssignmentFeedbackProps {
  submission: Submission;
  assignmentTitle: string;
  onBack: () => void;
}

export default function StudentAssignmentFeedback({
  submission,
  assignmentTitle,
  onBack,
}: StudentAssignmentFeedbackProps) {
  const isApproved = submission.notaFinal >= 60; // PASSING_THRESHOLD

  // Group conceptual analytics
  const correctCorrections = submission.correcciones.filter((c) => c.score >= 60);
  const incorrectCorrections = submission.correcciones.filter((c) => c.score < 60);

  return (
    <div className="min-h-screen bg-[#080c24] text-[#eaf0ff] px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2a3266] pb-6">
          <div className="space-y-1">
            <h1 className="font-[var(--heading)] text-2xl font-bold tracking-tight text-[#eaf0ff]">
              Diagnóstico de Tarea con IA
            </h1>
            <p className="text-sm text-[#a6b0dc]">
              Tarea: <span className="font-semibold text-[#2fd8d8]">{assignmentTitle}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="self-start sm:self-center px-4 py-2 text-sm font-semibold rounded-lg bg-[#1a2150] border border-[#2a3266] text-[#a6b0dc] hover:bg-[#242d6c] hover:text-[#eaf0ff] transition duration-200"
          >
            ← Volver a Materias
          </button>
        </div>

        {/* Diagnostic Score Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Circular Score Badge */}
          <div className="md:col-span-1 bg-[#0c1130] border border-[#2a3266] rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative flex items-center justify-center">
              {/* Radial gradient glow */}
              <div
                className={`absolute w-36 h-36 rounded-full blur-xl opacity-30 ${
                  isApproved ? 'bg-[#2fd8d8]' : 'bg-red-500'
                }`}
              />
              {/* Score circle */}
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  stroke="#1a2150"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  stroke={isApproved ? '#2fd8d8' : '#ef4444'}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 54}
                  strokeDashoffset={2 * Math.PI * 54 * (1 - submission.notaFinal / 100)}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-black font-[var(--heading)] text-[#eaf0ff]">
                  {submission.notaFinal}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#a6b0dc]">
                  puntos
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="font-bold text-sm text-[#eaf0ff]">
                {isApproved ? '¡Buen trabajo!' : 'Necesita Reforzar'}
              </h3>
              <p className="text-xs text-[#a6b0dc]">
                {isApproved
                  ? 'Has demostrado dominio en la mayoría de los conceptos evaluados.'
                  : 'Revisa el diagnóstico detallado para comprender las dudas conceptuales.'}
              </p>
            </div>
          </div>

          {/* Conceptual Analytics Checklist */}
          <div className="md:col-span-2 bg-[#0c1130] border border-[#2a3266] rounded-3xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider text-left">
                Análisis de Competencias
              </h3>
              <div className="space-y-2">
                {/* Mastered topics */}
                {correctCorrections.length > 0 && (
                  <div className="space-y-1.5 text-left">
                    <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                      Conceptos Dominados
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {Array.from(new Set(correctCorrections.map((c) => c.conceptualTopic))).map(
                        (topic, idx) => (
                          <span
                            key={idx}
                            className="inline-block px-2.5 py-1 text-xs bg-emerald-950/40 text-emerald-400 border border-emerald-900/50 rounded-lg"
                          >
                            ✓ {topic}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Topics to improve */}
                {incorrectCorrections.length > 0 && (
                  <div className="space-y-1.5 text-left pt-2">
                    <p className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                      Conceptos por Mejorar
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {Array.from(new Set(incorrectCorrections.map((c) => c.conceptualTopic))).map(
                        (topic, idx) => (
                          <span
                            key={idx}
                            className="inline-block px-2.5 py-1 text-xs bg-amber-950/40 text-amber-400 border border-amber-900/50 rounded-lg"
                          >
                            ⚠ {topic}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* General feedback */}
            {submission.retroalimentacionGeneral && (
              <div className="p-4 bg-[#1a2150]/30 border border-[#2a3266] rounded-2xl text-left space-y-1.5">
                <p className="text-[10px] font-bold text-[#2fd8d8] uppercase tracking-wider">
                  Comentario del Docente
                </p>
                <p className="text-xs text-[#a6b0dc] leading-relaxed">
                  {submission.retroalimentacionGeneral}
                </p>
                <AymaraTranslator text={submission.retroalimentacionGeneral} />
              </div>
            )}
          </div>
        </div>

        {/* Detailed question review */}
        <div className="space-y-4">
          <h2 className="text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider text-left border-b border-[#2a3266] pb-2">
            Desglose Detallado de Errores y Aciertos
          </h2>

          <div className="grid grid-cols-1 gap-6">
            {submission.correcciones.map((corr, idx) => {
              const questionApproved = corr.score >= 60;
              return (
                <div
                  key={idx}
                  className="bg-[#0c1130] border border-[#2a3266] rounded-2xl p-6 space-y-4 text-left hover:border-[#2fd8d8]/30 transition duration-200"
                >
                  <div className="flex justify-between items-center border-b border-[#2a3266]/40 pb-3">
                    <div className="space-y-0.5">
                      <h3 className="font-bold text-sm text-[#eaf0ff]">
                        Pregunta {corr.questionNumber}
                      </h3>
                      <p className="text-[10px] text-[#2fd8d8] font-bold">
                        Competencia: {corr.conceptualTopic}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-xl ${
                        questionApproved
                          ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40'
                          : 'bg-red-950/40 text-red-400 border border-red-900/40'
                      }`}
                    >
                      Puntuación: {corr.score}/100
                    </span>
                  </div>

                  <div className="space-y-3.5 text-xs leading-relaxed">
                    <p className="text-[#eaf0ff]">
                      <strong className="text-[#a6b0dc]">Enunciado:</strong> {corr.questionText}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3.5 bg-emerald-950/20 border border-emerald-900/30 rounded-xl">
                        <strong className="text-emerald-400 block mb-1 text-[11px] uppercase tracking-wider font-bold">
                          Respuesta Correcta Esperada:
                        </strong>
                        <span className="text-[#a6b0dc]">{corr.expectedAnswer}</span>
                      </div>
                      <div
                        className={`p-3.5 rounded-xl border ${
                          questionApproved
                            ? 'bg-emerald-950/20 border-emerald-900/30'
                            : 'bg-amber-950/20 border-amber-900/30'
                        }`}
                      >
                        <strong
                          className={`block mb-1 text-[11px] uppercase tracking-wider font-bold ${
                            questionApproved ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          Tu Respuesta Escrita (OCR):
                        </strong>
                        <span className="text-[#a6b0dc]">{corr.studentAnswer}</span>
                      </div>
                    </div>

                    <div className="p-4 bg-[#080c24] border border-[#2a3266] rounded-xl space-y-1.5">
                      <strong className="text-[#8b5cf6] text-[10px] uppercase tracking-wider font-bold block">
                        Explicación Diagnóstica de la IA:
                      </strong>
                      <p className="text-[#a6b0dc] text-xs leading-relaxed">
                        {corr.explanation}
                      </p>
                      <AymaraTranslator text={corr.explanation} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
