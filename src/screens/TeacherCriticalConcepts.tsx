import { useEffect, useState } from 'react';
import { fetchAnalytics, generateRemedial } from '../services/api';
import type { TopicAnalytics } from '../types/analytics';

interface TeacherCriticalConceptsProps {
  onBack: () => void;
}

export default function TeacherCriticalConcepts({ onBack }: TeacherCriticalConceptsProps) {
  const [topics, setTopics] = useState<TopicAnalytics[] | null>(null);
  const [materiaName, setMateriaName] = useState<string>('Arquitectura de Software');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Concepto seleccionado para ver detalles / generar remedio
  const [selectedTopic, setSelectedTopic] = useState<TopicAnalytics | null>(null);
  const [remedialText, setRemedialText] = useState<string | null>(null);
  const [generatingRemedial, setGeneratingRemedial] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAnalytics()
      .then((data) => {
        if (active) {
          setTopics(data.topics);
          setMateriaName(data.quizTitle || 'Mis Materias');
          // Seleccionar el primer tema crítico por defecto si existe
          const critical = data.topics.find((t) => t.failureRatePercentage >= 50);
          if (critical) {
            setSelectedTopic(critical);
          } else if (data.topics.length > 0) {
            setSelectedTopic(data.topics[0]);
          }
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Error al cargar analíticas.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleGenerateRemedial(topic: TopicAnalytics) {
    setGeneratingRemedial(true);
    setRemedialText(null);
    try {
      const text = await generateRemedial(topic.conceptualTopic, materiaName);
      setRemedialText(text);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al generar material de repaso.');
    } finally {
      setGeneratingRemedial(false);
    }
  }

  function handleCopyToClipboard() {
    if (!remedialText) return;
    navigator.clipboard.writeText(remedialText);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  }

  const criticalTopics = topics ? topics.filter((t) => t.failureRatePercentage >= 50) : [];
  const moderateTopics = topics ? topics.filter((t) => t.failureRatePercentage >= 25 && t.failureRatePercentage < 50) : [];

  return (
    <div className="min-h-screen bg-[#080c24] text-[#eaf0ff] px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2a3266] pb-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3a1b33] px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#fb7185]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#fb7185] animate-pulse" />
              Métricas Críticas
            </span>
            <h1 className="font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff] text-left">
              Conceptos Críticos y Remedios IA
            </h1>
            <p className="text-sm text-[#a6b0dc] text-left">
              Identifica temas con alta tasa de error y genera fichas de repaso instantáneas con Gemini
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

        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 bg-[#0c1130] border border-[#2a3266] rounded-2xl space-y-3">
            <div className="w-8 h-8 border-4 border-[#fb7185] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-[#a6b0dc]">Analizando tasas de error conceptuales…</p>
          </div>
        ) : error ? (
          <div className="p-6 bg-[#221a14] border border-red-900 rounded-2xl text-center">
            <p className="text-sm text-red-400 font-semibold">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LISTA DE CONCEPTOS (Lado izquierdo) */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#7681b2] mb-3 text-left">
                  🚨 Conceptos Críticos (Fallo ≥ 50%)
                </h2>
                {criticalTopics.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-[#2a3266] bg-[#0c1130]/50 text-xs text-[#a6b0dc] text-left">
                    ¡Excelente! No hay conceptos por encima del 50% de error.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {criticalTopics.map((topic) => (
                      <button
                        key={topic.conceptualTopic}
                        type="button"
                        onClick={() => {
                          setSelectedTopic(topic);
                          setRemedialText(null);
                        }}
                        className={`w-full text-left p-4 rounded-xl border transition flex items-center justify-between ${
                          selectedTopic?.conceptualTopic === topic.conceptualTopic
                            ? 'border-[#fb7185] bg-[#3a1b33]/40'
                            : 'border-[#2a3266] bg-[#1a2150] hover:border-[#fb7185]/50'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <p className="font-bold text-[14.5px] text-[#eaf0ff] truncate">
                            {topic.conceptualTopic}
                          </p>
                          <p className="text-xs text-[#a6b0dc] mt-0.5">
                            {topic.affectedStudentsCount} estudiantes afectados
                          </p>
                        </div>
                        <span className="shrink-0 font-[var(--heading)] font-bold text-lg text-[#fb7185]">
                          {topic.failureRatePercentage}%
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#7681b2] mb-3 text-left">
                  ⚠️ Conceptos Moderados (Fallo 25% - 49%)
                </h2>
                {moderateTopics.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-[#2a3266] bg-[#0c1130]/50 text-xs text-[#a6b0dc] text-left">
                    No hay conceptos en rango moderado.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {moderateTopics.map((topic) => (
                      <button
                        key={topic.conceptualTopic}
                        type="button"
                        onClick={() => {
                          setSelectedTopic(topic);
                          setRemedialText(null);
                        }}
                        className={`w-full text-left p-4 rounded-xl border transition flex items-center justify-between ${
                          selectedTopic?.conceptualTopic === topic.conceptualTopic
                            ? 'border-[#fbbf24] bg-[#241f44]'
                            : 'border-[#2a3266] bg-[#1a2150] hover:border-[#fbbf24]/50'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <p className="font-bold text-[14.5px] text-[#eaf0ff] truncate">
                            {topic.conceptualTopic}
                          </p>
                          <p className="text-xs text-[#a6b0dc] mt-0.5">
                            {topic.affectedStudentsCount} estudiantes afectados
                          </p>
                        </div>
                        <span className="shrink-0 font-[var(--heading)] font-bold text-lg text-[#fbbf24]">
                          {topic.failureRatePercentage}%
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* DETALLES Y ASISTENTE REMEDIAL IA (Lado derecho) */}
            <div className="lg:col-span-7">
              {selectedTopic ? (
                <div className="rounded-[24px] border border-[#2a3266] bg-[#0c1130] p-6 sm:p-8 space-y-6 text-left">
                  
                  {/* Fila superior de detalles */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#2a3266]/50 pb-5">
                    <div>
                      <h3 className="font-bold text-xl text-[#eaf0ff] leading-snug">
                        {selectedTopic.conceptualTopic}
                      </h3>
                      <p className="text-xs text-[#5c6699] mt-1">
                        Análisis derivado de: {materiaName}
                      </p>
                    </div>
                    <div className="shrink-0 bg-[#1a2150] px-4 py-2.5 rounded-xl border border-[#2a3266] text-center sm:text-right">
                      <p className="text-[10px] uppercase font-bold tracking-wider text-[#7681b2]">Tasa de Fallo</p>
                      <p className={`font-[var(--heading)] text-2xl font-bold leading-none mt-1 ${
                        selectedTopic.failureRatePercentage >= 50 ? 'text-[#fb7185]' : 'text-[#fbbf24]'
                      }`}>
                        {selectedTopic.failureRatePercentage}%
                      </p>
                    </div>
                  </div>

                  {/* Tarjetas de Métricas de Diagnóstico */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="bg-[#141a40] p-3 rounded-lg border border-[#2a3266]/40">
                      <p className="text-[10px] font-bold text-[#5c6699] uppercase tracking-wider">Preguntas con Error</p>
                      <p className="font-bold text-sm text-[#eaf0ff] mt-1">
                        {selectedTopic.totalErrors} de {selectedTopic.totalQuestionsEvaluated}
                      </p>
                    </div>
                    <div className="bg-[#141a40] p-3 rounded-lg border border-[#2a3266]/40">
                      <p className="text-[10px] font-bold text-[#5c6699] uppercase tracking-wider">Estudiantes Afectados</p>
                      <p className="font-bold text-sm text-[#eaf0ff] mt-1">
                        {selectedTopic.affectedStudentsCount} alumnos
                      </p>
                    </div>
                    <div className="bg-[#141a40] p-3 rounded-lg border border-[#2a3266]/40 col-span-2 sm:col-span-1">
                      <p className="text-[10px] font-bold text-[#5c6699] uppercase tracking-wider">Opción Distractora</p>
                      <p className="font-bold text-sm text-[#fbbf24] mt-1">
                        Opción {selectedTopic.commonWrongOptionSelected}
                      </p>
                    </div>
                  </div>

                  {/* Pregunta crítica de referencia */}
                  <div className="bg-[#080c24] p-4 rounded-xl border border-[#2a3266] space-y-2">
                    <p className="text-[10px] font-bold text-[#5c6699] uppercase tracking-wider">Pregunta de Muestra Crítica</p>
                    <p className="text-xs italic text-[#a6b0dc] leading-relaxed">
                      “{selectedTopic.criticalQuestionSample}”
                    </p>
                  </div>

                  {/* Accion Remedial IA */}
                  <div className="border-t border-[#2a3266]/50 pt-5 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h4 className="font-bold text-[14.5px] text-[#eaf0ff]">Refuerzo Pedagógico IA</h4>
                        <p className="text-xs text-[#a6b0dc] mt-0.5">Genera fichas de repaso instantáneas con Gemini para compartir con el curso</p>
                      </div>
                      {!remedialText && (
                        <button
                          type="button"
                          onClick={() => handleGenerateRemedial(selectedTopic)}
                          disabled={generatingRemedial}
                          className="px-5 py-2.5 rounded-lg bg-[linear-gradient(90deg,#fb7185,#8b5cf6)] text-xs font-bold text-[#06122b] hover:brightness-110 disabled:opacity-50 flex items-center gap-1.5 transition shrink-0"
                        >
                          {generatingRemedial ? (
                            <>
                              <div className="w-3.5 h-3.5 border-2 border-[#06122b] border-t-transparent rounded-full animate-spin" />
                              Generando…
                            </>
                          ) : (
                            <>✨ Generar Ficha</>
                          )}
                        </button>
                      )}
                    </div>

                    {generatingRemedial && (
                      <div className="p-8 border border-dashed border-[#2a3266] rounded-xl bg-[#080c24]/50 flex flex-col items-center justify-center space-y-2">
                        <div className="w-6 h-6 border-3 border-[#fb7185] border-t-transparent rounded-full animate-spin" />
                        <p className="text-xs text-[#a6b0dc]">Gemini está redactando la explicación conceptual…</p>
                      </div>
                    )}

                    {remedialText && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={handleCopyToClipboard}
                            className="px-3 py-1.5 rounded-md border border-[#2a3266] bg-[#1a2150] text-xs font-semibold text-[#a6b0dc] hover:text-[#eaf0ff] transition"
                          >
                            {copySuccess ? 'Copiado! ✓' : '📋 Copiar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="px-3 py-1.5 rounded-md border border-[#2a3266] bg-[#1a2150] text-xs font-semibold text-[#a6b0dc] hover:text-[#eaf0ff] transition"
                          >
                            🖨️ Imprimir
                          </button>
                          <button
                            type="button"
                            onClick={() => setRemedialText(null)}
                            className="px-3 py-1.5 rounded-md text-xs font-semibold text-[#fb7185] hover:bg-[#3a1622] transition"
                          >
                            Cerrar
                          </button>
                        </div>
                        <div className="p-5 rounded-xl border border-[#2a3266] bg-[#080c24] overflow-y-auto max-h-[350px] text-xs leading-relaxed text-[#c2cbf0] prose prose-invert max-w-none space-y-3 font-mono whitespace-pre-wrap">
                          {remedialText}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-16 border border-dashed border-[#2a3266] rounded-2xl text-center text-sm text-[#7e88bb]">
                  Selecciona un concepto conceptual a la izquierda para ver su diagnóstico detallado.
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
