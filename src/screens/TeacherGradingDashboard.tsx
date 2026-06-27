import { useEffect, useState } from 'react';
import { fetchAiSubmissions, fetchAiSubmissionDetail, confirmAiSubmission } from '../services/api';
import type { Submission, Correction } from '../types/assignment';

interface TeacherGradingDashboardProps {
  assignmentId: number;
  assignmentTitle: string;
  onBack: () => void;
}

export default function TeacherGradingDashboard({
  assignmentId,
  assignmentTitle,
  onBack,
}: TeacherGradingDashboardProps) {
  const [submissions, setSubmissions] = useState<Submission[] | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [triggerLoadList, setTriggerLoadList] = useState(0);

  const [activeSubmission, setActiveSubmission] = useState<Submission | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Form states for manual review
  const [manualScore, setManualScore] = useState<number>(0);
  const [manualFeedback, setManualFeedback] = useState<string>('');
  const [editableCorrections, setEditableCorrections] = useState<Correction[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const loadDetail = (subId: number) => {
    setLoadingDetail(true);
    setDetailError(null);
    setSaveSuccess(false);
    setSaveError(null);

    fetchAiSubmissionDetail(subId.toString())
      .then((data) => {
        setActiveSubmission(data);
        setManualScore(data.notaFinal);
        setManualFeedback(data.retroalimentacionGeneral ?? '');
        setEditableCorrections(data.correcciones || []);
      })
      .catch((err) => {
        setDetailError(err instanceof Error ? err.message : 'Error al cargar detalle.');
      })
      .finally(() => {
        setLoadingDetail(false);
      });
  };

  // Load submissions list
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      setLoadingList(true);
      setListError(null);
    });

    fetchAiSubmissions(assignmentId.toString())
      .then((data) => {
        if (active) {
          setSubmissions(data);
          if (data.length > 0 && !activeSubmission) {
            loadDetail(data[0].id);
          }
        }
      })
      .catch((err) => {
        if (active) setErrorState(err);
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });

    return () => {
      active = false;
    };

    function setErrorState(err: unknown) {
      setListError(err instanceof Error ? err.message : 'Error al cargar entregas.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId, triggerLoadList]);

  const handleCorrectionScoreChange = (index: number, newScore: number) => {
    const updated = [...editableCorrections];
    updated[index] = { ...updated[index], score: Math.min(Math.max(newScore, 0), 100) };
    setEditableCorrections(updated);

    // Auto-calculate average score if changed
    const avg = Math.round(updated.reduce((sum, c) => sum + c.score, 0) / updated.length);
    setManualScore(avg);
  };

  const handleConfirmGrade = async () => {
    if (!activeSubmission) return;
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const updated = await confirmAiSubmission(
        activeSubmission.id.toString(),
        manualScore,
        manualFeedback,
        editableCorrections
      );
      setSaveSuccess(true);
      setActiveSubmission(updated);

      // Refresh list to update badge statuses
      setTriggerLoadList((prev) => prev + 1);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Error al guardar la calificación.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080c24] text-[#eaf0ff] px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2a3266] pb-6">
          <div className="space-y-1">
            <h1 className="font-[var(--heading)] text-2xl font-bold tracking-tight text-[#eaf0ff]">
              Calificación Asistida por IA
            </h1>
            <p className="text-sm text-[#a6b0dc]">
              Tarea: <span className="font-semibold text-[#8b5cf6]">{assignmentTitle}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="self-start sm:self-center px-4 py-2 text-sm font-semibold rounded-lg bg-[#1a2150] border border-[#2a3266] text-[#a6b0dc] hover:bg-[#242d6c] hover:text-[#eaf0ff] transition duration-200"
          >
            ← Volver a Tareas
          </button>
        </div>

        {/* Dashboard layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left panel - Submissions list */}
          <div className="lg:col-span-3 bg-[#0c1130] border border-[#2a3266] rounded-2xl p-4 space-y-4 max-h-[80vh] overflow-y-auto">
            <h2 className="text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider">
              Estudiantes ({submissions?.length || 0})
            </h2>
            {loadingList ? (
              <div className="flex justify-center p-8">
                <div className="w-6 h-6 border-2 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : listError ? (
              <p className="text-xs text-red-400 text-center">{listError}</p>
            ) : !submissions || submissions.length === 0 ? (
              <p className="text-xs text-[#a6b0dc] text-center py-4">Ningún alumno ha entregado aún.</p>
            ) : (
              <div className="space-y-2">
                {submissions.map((sub) => {
                  const isActive = activeSubmission?.id === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => loadDetail(sub.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition duration-200 flex flex-col gap-1.5 ${
                        isActive
                          ? 'bg-[#1a2150] border-[#8b5cf6] text-[#eaf0ff]'
                          : 'bg-[#080c24] border-[#2a3266] text-[#a6b0dc] hover:bg-[#1a2150]/50'
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="font-bold text-xs truncate max-w-[130px]">
                          {sub.estudianteNombre}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            sub.estado === 'Confirmado'
                              ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900'
                              : 'bg-amber-950/40 text-amber-400 border border-amber-900'
                          }`}
                        >
                          {sub.estado === 'Confirmado' ? 'Publicado' : 'Borrador IA'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span>Nota: {sub.notaFinal}/100</span>
                        <span>{new Date(sub.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Middle panel - Original Work & OCR */}
          <div className="lg:col-span-4 bg-[#0c1130] border border-[#2a3266] rounded-2xl p-5 flex flex-col gap-5 max-h-[80vh] overflow-y-auto">
            <h2 className="text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider border-b border-[#2a3266] pb-2">
              Entrega Original y OCR
            </h2>
            {loadingDetail ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="w-8 h-8 border-3 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : detailError ? (
              <p className="text-xs text-red-400 text-center">{detailError}</p>
            ) : !activeSubmission ? (
              <p className="text-xs text-[#a6b0dc] text-center">Selecciona una entrega para revisar.</p>
            ) : (
              <div className="space-y-4 flex-1 flex flex-col justify-between">
                {/* File simulation card */}
                <div className="bg-[#080c24] border border-[#2a3266] rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📸</span>
                    <div className="text-left">
                      <p className="text-xs font-bold text-[#eaf0ff] truncate max-w-[180px]">
                        {activeSubmission.estudianteNombre}_tarea.jpg
                      </p>
                      <p className="text-[10px] text-[#a6b0dc]">Archivo cargado por estudiante</p>
                    </div>
                  </div>
                  <a
                    href={activeSubmission.archivoTareaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 text-[10px] font-bold text-[#8b5cf6] bg-[#8b5cf6]/10 hover:bg-[#8b5cf6]/20 border border-[#8b5cf6]/30 rounded-lg transition"
                  >
                    Abrir original
                  </a>
                </div>

                {/* OCR Transcription view */}
                <div className="flex-1 flex flex-col gap-2 min-h-[250px]">
                  <label className="text-[11px] font-bold text-[#a6b0dc] uppercase tracking-wider text-left">
                    Transcripción IA (Caligrafía extraída)
                  </label>
                  <div className="flex-1 p-4 bg-[#080c24] border border-[#2a3266] rounded-xl font-mono text-xs text-left text-[#a6b0dc] whitespace-pre-wrap overflow-y-auto select-text leading-relaxed">
                    {activeSubmission.textoExtraidoOCR || 'No se pudo realizar el OCR de la imagen.'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right panel - AI Corrections & Grade */}
          <div className="lg:col-span-5 bg-[#0c1130] border border-[#2a3266] rounded-2xl p-5 flex flex-col gap-5 max-h-[80vh] overflow-y-auto">
            <h2 className="text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider border-b border-[#2a3266] pb-2">
              Correcciones Pedagógicas de la IA
            </h2>

            {loadingDetail ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="w-8 h-8 border-3 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : !activeSubmission ? (
              <p className="text-xs text-[#a6b0dc] text-center">Selecciona una entrega para calificar.</p>
            ) : (
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                {/* Corrections list */}
                <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1">
                  {editableCorrections.map((corr, idx) => (
                    <div key={idx} className="bg-[#080c24] border border-[#2a3266] rounded-xl p-4 space-y-3 text-left">
                      <div className="flex justify-between items-start gap-2 border-b border-[#2a3266]/40 pb-2">
                        <div className="space-y-0.5">
                          <h4 className="font-bold text-xs text-[#eaf0ff]">
                            Pregunta {corr.questionNumber}
                          </h4>
                          <p className="text-[10px] text-[#8b5cf6] font-semibold">
                            Concepto: {corr.conceptualTopic}
                          </p>
                        </div>
                        {/* Interactive score input */}
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={corr.score}
                            onChange={(e) => handleCorrectionScoreChange(idx, parseInt(e.target.value, 10) || 0)}
                            className="w-12 px-1.5 py-1 text-center font-bold text-xs bg-[#0c1130] border border-[#2a3266] rounded-md text-[#2fd8d8] focus:border-[#8b5cf6] focus:outline-none"
                          />
                          <span className="text-[10px] text-[#a6b0dc]">/100</span>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs leading-relaxed">
                        <p className="text-[#a6b0dc]">
                          <strong className="text-[#eaf0ff]">Pregunta:</strong> {corr.questionText}
                        </p>
                        <p className="text-emerald-400">
                          <strong className="text-emerald-300">Esperado:</strong> {corr.expectedAnswer}
                        </p>
                        <p className="text-amber-400">
                          <strong className="text-amber-300">Respuesta Alumno:</strong> {corr.studentAnswer}
                        </p>
                        <p className="text-[11px] text-[#7e88bb] italic bg-[#1a2150]/20 p-2 rounded-lg border border-[#2a3266]/30">
                          <strong className="text-[#8b5cf6]">IA Diagnóstico:</strong> {corr.explanation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Score and general feedback editor */}
                <div className="space-y-4 pt-4 border-t border-[#2a3266]">
                  {saveError && (
                    <p className="text-xs text-red-400 bg-red-950/20 border border-red-900 p-2 rounded-lg text-center">
                      {saveError}
                    </p>
                  )}
                  {saveSuccess && (
                    <p className="text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-900 p-2 rounded-lg text-center">
                      ✓ Calificación y diagnóstico publicados exitosamente
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#a6b0dc] uppercase tracking-wider">
                      Nota Final Global
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={manualScore}
                        onChange={(e) => setManualScore(Math.min(Math.max(parseInt(e.target.value, 10) || 0, 0), 100))}
                        className="w-16 px-2.5 py-1.5 text-center font-bold text-base bg-[#080c24] border border-[#2a3266] rounded-xl text-[#2fd8d8] focus:border-[#8b5cf6] focus:outline-none"
                      />
                      <span className="text-sm text-[#a6b0dc] font-medium">/100</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label htmlFor="teacher-feedback" className="block text-[11px] font-bold text-[#a6b0dc] uppercase tracking-wider">
                      Comentarios y Retroalimentación
                    </label>
                    <textarea
                      id="teacher-feedback"
                      rows={3}
                      value={manualFeedback}
                      onChange={(e) => setManualFeedback(e.target.value)}
                      placeholder="Redacta las recomendaciones generales..."
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#2a3266] bg-[#080c24] text-[#eaf0ff] focus:border-[#8b5cf6] focus:outline-none placeholder:text-[#5c6699] transition duration-200"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmGrade}
                    disabled={saving}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#2fd8d8] to-[#8b5cf6] hover:brightness-110 text-[#080c24] text-xs font-bold shadow-[0_4px_15px_rgba(139,92,246,0.3)] transition duration-200 disabled:opacity-50"
                  >
                    {saving ? 'Publicando…' : 'Confirmar y Publicar Calificación'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
