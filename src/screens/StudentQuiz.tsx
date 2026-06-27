import { useEffect, useMemo, useState } from 'react';
import { fetchQuiz, submitQuiz } from '../services/api';
import type { GradeResult, Quiz, QuizQuestion } from '../types/quiz';
import AymaraTranslator from '../components/AymaraTranslator';
import mascot from '../assets/mascot.png';

interface StudentQuizProps {
  /** Id del cuestionario a rendir (viene de StudentSubjects/Dashboard). */
  quizId: string;
}

export default function StudentQuiz({ quizId }: StudentQuizProps) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | undefined>>({});
  const [result, setResult] = useState<GradeResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchQuiz(quizId).then((data) => {
      if (active) setQuiz(data);
    });
    return () => {
      active = false;
    };
  }, [quizId]);

  const answeredCount = useMemo(
    () => (quiz ? quiz.questions.filter((q) => answers[q.questionId]).length : 0),
    [quiz, answers],
  );
  const allAnswered = !!quiz && answeredCount === quiz.questions.length;

  function selectOption(questionId: string, optionId: string) {
    if (result) return; // bloqueado tras enviar
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  }

  async function handleSubmit() {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    try {
      const graded = await submitQuiz(quizId, answers);
      setResult(graded);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }

  function handleRetry() {
    setAnswers({});
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (!quiz) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#080c24] text-[#5c6699]">
        Cargando cuestionario…
      </div>
    );
  }

  const progress = (answeredCount / quiz.questions.length) * 100;

  return (
    <div className="min-h-screen w-full bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
      <div className="mx-auto max-w-3xl rounded-[28px] border border-[#2a3266] bg-[#0c1130] p-6 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.6)] sm:p-9">
        {/* Encabezado */}
        <header className="mb-7 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#131a40] px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#5fe0e0]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#2fd8d8]" />
              Evaluación formativa
            </span>
          <h1 className="mt-4 font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff]">
            {quiz.quizTitle}
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#a6b0dc]">
            📄 {quiz.sourceMaterialReference}
          </p>
          </div>
          <img src={mascot} alt="" className="hidden h-28 w-auto shrink-0 sm:block [filter:drop-shadow(0_12px_22px_rgba(20,40,90,0.5))]" />
        </header>

        {/* Panel de resultados */}
        {result && (
          <ResultPanel result={result} quiz={quiz} onRetry={handleRetry} />
        )}

        {/* Progreso (antes de enviar) */}
        {!result && (
          <div className="mb-6">
            <div className="mb-2.5 flex items-center justify-between text-[13px] font-semibold text-[#c2cbf0]">
              <span>Progreso</span>
              <span>
                <span className="text-[#5fe0e0]">{answeredCount}</span> /{' '}
                {quiz.questions.length} respondidas
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#131a40]">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Preguntas */}
        <div className="space-y-4">
          {quiz.questions.map((question, index) => (
            <QuestionCard
              key={question.questionId}
              index={index}
              question={question}
              selected={answers[question.questionId] ?? null}
              correctOption={
                result
                  ? result.results.find(
                      (r) => r.questionId === question.questionId,
                    )?.correctOption ?? null
                  : null
              }
              graded={!!result}
              onSelect={(optionId) => selectOption(question.questionId, optionId)}
            />
          ))}
        </div>

        {/* Acción */}
        {!result && (
          <div className="mt-7 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!allAnswered || submitting}
              className="w-full rounded-[15px] bg-[linear-gradient(90deg,#2fd8d8,#7c5cf6)] px-6 py-4 text-base font-bold text-[#0a1233] shadow-[0_12px_26px_-10px_rgba(47,216,216,0.6)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:bg-none disabled:bg-[#131a40] disabled:text-[#5c6699] disabled:shadow-none"
            >
              {submitting
                ? 'Calificando…'
                : allAnswered
                  ? 'Enviar respuestas'
                  : `Responde todas para enviar · ${answeredCount}/${quiz.questions.length}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Subcomponentes ---------------- */

interface QuestionCardProps {
  index: number;
  question: QuizQuestion;
  selected: string | null;
  correctOption: string | null;
  graded: boolean;
  onSelect: (optionId: string) => void;
}

function QuestionCard({
  index,
  question,
  selected,
  correctOption,
  graded,
  onSelect,
}: QuestionCardProps) {
  return (
    <div className="rounded-[20px] border border-[#2a3266] bg-[#1a2150] p-6">
      <div className="mb-[18px] flex items-start gap-3">
        <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px] bg-[#131a40] font-[var(--heading)] text-[15px] font-bold text-[#5fe0e0]">
          {index + 1}
        </span>
        <div className="flex-1 text-left">
          <h2 className="text-[16.5px] font-bold leading-[1.4] text-[#eaf0ff]">
            {question.questionText}
          </h2>
          <AymaraTranslator text={question.questionText} />
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {question.options.map((option) => {
          const isSelected = selected === option.id;
          const isCorrect = correctOption === option.id;
          const isWrongSelection = graded && isSelected && !isCorrect;

          let stateClasses =
            'border-[#2a3266] hover:border-[#2fd8d8]/50 hover:bg-[#131a40]';
          let badgeClasses = 'bg-[#131a40] text-[#7681b2]';
          if (graded) {
            if (isCorrect) {
              stateClasses = 'border-[#2e8a6a] bg-[#103026] text-[#b6f2d8]';
              badgeClasses = 'bg-[#2e8a6a] text-[#103026]';
            } else if (isWrongSelection) {
              stateClasses = 'border-[#7a3350] bg-[#3a1622] text-[#ffc2cc]';
              badgeClasses = 'bg-[#7a3350] text-[#ffc2cc]';
            } else {
              stateClasses = 'border-[#2a3266] opacity-50';
            }
          } else if (isSelected) {
            stateClasses =
              'border-[#2fd8d8] bg-[#18244f] shadow-[0_0_0_3px_rgba(47,216,216,0.18)]';
            badgeClasses =
              'bg-[linear-gradient(140deg,#2fd8d8,#8b5cf6)] text-[#0a1233]';
          }

          return (
            <button
              key={option.id}
              type="button"
              disabled={graded}
              onClick={() => onSelect(option.id)}
              className={`flex w-full items-center gap-3 rounded-[13px] border-[1.5px] px-3.5 py-3 text-left transition disabled:cursor-default ${stateClasses}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold ${badgeClasses}`}
              >
                {option.id}
              </span>
              <span className="text-[13.5px] font-medium">{option.text}</span>
              {graded && isCorrect && (
                <span className="ml-auto text-[11.5px] font-bold text-[#34d9a8]">
                  Correcta
                </span>
              )}
              {isWrongSelection && (
                <span className="ml-auto text-[11.5px] font-bold text-[#fb7185]">
                  Tu respuesta
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface ResultPanelProps {
  result: GradeResult;
  quiz: Quiz;
  onRetry: () => void;
}

function ResultPanel({ result, quiz, onRetry }: ResultPanelProps) {
  const errors = result.results.filter((r) => !r.isCorrect);
  // Aciertos con mensaje de felicitación (cross questionId contra el quiz).
  const hitsWithCongrats = result.results
    .filter((r) => r.isCorrect)
    .map((r) => {
      const q = quiz.questions.find((qq) => qq.questionId === r.questionId);
      const congrats = q?.congratulation?.trim();
      return congrats ? { r, congrats } : null;
    })
    .filter((x): x is { r: typeof result.results[number]; congrats: string } => x !== null);

  return (
    <section className="mb-8 overflow-hidden rounded-[20px] border border-[#2a3266] bg-[#1a2150]">
      {/* Resumen */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 p-6 ${
          result.passed ? 'bg-[#103026]' : 'bg-[#3a1622]'
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`flex h-16 w-16 flex-col items-center justify-center rounded-full font-[var(--heading)] text-[#0a1233] ${
              result.passed ? 'bg-[#34d9a8]' : 'bg-[#fb7185]'
            }`}
          >
            <span className="text-xl font-bold leading-none">{result.score}</span>
            <span className="text-[10px] uppercase opacity-80">pts</span>
          </div>
          <div>
            <p
              className={`text-lg font-bold ${
                result.passed ? 'text-[#34d9a8]' : 'text-[#fb7185]'
              }`}
            >
              {result.passed ? '¡Aprobado!' : 'No aprobado'}
            </p>
            <p className="text-sm text-[#a6b0dc]">
              {result.correctCount} de {result.totalQuestions} respuestas correctas
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-xl border border-[#2a3266] bg-[#0c1130] px-4 py-2 text-sm font-semibold text-[#c2cbf0] transition hover:bg-[#131a40]"
        >
          Reintentar
        </button>
      </div>

      {/* Aciertos con felicitación */}
      {hitsWithCongrats.length > 0 && (
        <div className="border-b border-[#2a3266] p-6">
          <h3 className="mb-4 text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#34d9a8]">
            ✓ Acertaste en ({hitsWithCongrats.length}{' '}
            {hitsWithCongrats.length === 1 ? 'acierto destacado' : 'aciertos destacados'})
          </h3>
          <ul className="space-y-3.5">
            {hitsWithCongrats.map(({ r, congrats }) => (
              <li
                key={r.questionId}
                className="rounded-[14px] border border-[#2e8a6a]/40 bg-[#0c2a22] p-4"
              >
                <div className="mb-2">
                  <span className="rounded-full bg-[#103026] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#34d9a8]">
                    {r.conceptualTopic}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#b6f2d8]">{congrats}</p>
                <AymaraTranslator text={congrats} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Desglose diagnóstico de errores */}
      <div className="p-6">
        {errors.length === 0 ? (
          <p className="text-sm font-medium text-[#34d9a8]">
            🎉 ¡Excelente! No cometiste errores. Dominas todos los conceptos
            evaluados.
          </p>
        ) : (
          <>
            <h3 className="mb-4 text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#7681b2]">
              Desglose diagnóstico ({errors.length}{' '}
              {errors.length === 1 ? 'concepto a reforzar' : 'conceptos a reforzar'})
            </h3>
            <ul className="space-y-3.5">
              {errors.map((error) => (
                <li
                  key={error.questionId}
                  className="rounded-[14px] border border-[#2a3266] bg-[#0c1130] p-4"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#131a40] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#5fe0e0]">
                      {error.conceptualTopic}
                    </span>
                    <span className="text-xs text-[#5c6699]">
                      Tu respuesta:{' '}
                      <strong className="text-[#fb7185]">
                        {error.selectedOption ?? '—'}
                      </strong>{' '}
                      · Correcta:{' '}
                      <strong className="text-[#34d9a8]">
                        {error.correctOption}
                      </strong>
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#a6b0dc]">
                    {error.diagnosticExplanation}
                  </p>
                  <AymaraTranslator text={error.diagnosticExplanation} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
