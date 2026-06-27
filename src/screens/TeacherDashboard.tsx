import { useEffect, useMemo, useState } from 'react';
import { fetchAnalytics } from '../services/api';
import type { ClassAnalytics, TopicAnalytics } from '../types/analytics';
import mascot from '../assets/mascot.png';

/** Umbral de fallo (%) a partir del cual un concepto se considera crítico. */
const CRITICAL_THRESHOLD = 50;
const MODERATE_THRESHOLD = 25;

type Severity = 'critical' | 'moderate' | 'low';

function severityOf(failureRate: number): Severity {
  if (failureRate >= CRITICAL_THRESHOLD) return 'critical';
  if (failureRate >= MODERATE_THRESHOLD) return 'moderate';
  return 'low';
}

const SEVERITY_STYLES: Record<
  Severity,
  { label: string; text: string; bar: string; chip: string }
> = {
  critical: {
    label: '● Crítico',
    text: 'text-[#fb7185]',
    bar: 'bg-[#fb7185]',
    chip: 'bg-[#3a1b33] text-[#fb7185]',
  },
  moderate: {
    label: '● Moderado',
    text: 'text-[#fbbf24]',
    bar: 'bg-[#fbbf24]',
    chip: 'bg-[#241f44] text-[#fbbf24]',
  },
  low: {
    label: '● Bajo',
    text: 'text-[#34d9a8]',
    bar: 'bg-[#34d9a8]',
    chip: 'bg-[#103026] text-[#34d9a8]',
  },
};

export default function TeacherDashboard() {
  const [analytics, setAnalytics] = useState<ClassAnalytics | null>(null);

  useEffect(() => {
    let active = true;
    fetchAnalytics().then((data) => {
      if (active) setAnalytics(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const sortedTopics = useMemo(
    () =>
      analytics
        ? [...analytics.topics].sort(
            (a, b) => b.failureRatePercentage - a.failureRatePercentage,
          )
        : [],
    [analytics],
  );

  const criticalCount = useMemo(
    () =>
      analytics
        ? analytics.topics.filter(
            (t) => t.failureRatePercentage >= CRITICAL_THRESHOLD,
          ).length
        : 0,
    [analytics],
  );

  if (!analytics) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#080c24] text-[#5c6699]">
        Cargando métricas…
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
      <div className="mx-auto max-w-4xl rounded-[28px] border border-[#2a3266] bg-[#0c1130] p-6 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.6)] sm:p-9">
        {/* Encabezado */}
        <header className="mb-7 flex items-start justify-between gap-4">
          <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#241f44] px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#5fe0e0]">
            <span className="h-[7px] w-[7px] rounded-full bg-[#fbbf24]" />
            Panel del docente
          </span>
          <h1 className="mt-4 font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff]">
            Análisis de la evaluación
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#a6b0dc]">{analytics.quizTitle}</p>
          </div>
          <img src={mascot} alt="" className="hidden h-28 w-auto shrink-0 sm:block [filter:drop-shadow(0_12px_22px_rgba(20,40,90,0.5))]" />
        </header>

        {/* Tarjetas resumen */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            icon="👥"
            iconBg="bg-[#14274a]"
            label="Evaluados"
            value={analytics.totalStudents.toString()}
          />
          <SummaryCard
            icon="📊"
            iconBg="bg-[#241f44]"
            label="Promedio"
            value={analytics.averageScore.toString()}
            suffix=" / 100"
            valueClassName={
              analytics.averageScore >= 60 ? 'text-[#5fe0e0]' : 'text-[#fb7185]'
            }
          />
          <SummaryCard
            icon="⚠️"
            iconBg="bg-[#3a1b33]"
            label="Conceptos críticos"
            value={criticalCount.toString()}
            valueClassName={criticalCount > 0 ? 'text-[#fb7185]' : 'text-[#34d9a8]'}
            borderClassName="border-[#5a2a3a]"
          />
        </div>

        {/* Conceptos a reforzar */}
        <h2 className="mb-4 text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#7681b2]">
          Conceptos a reforzar — ordenados por tasa de fallo
        </h2>
        <div className="space-y-3.5">
          {sortedTopics.map((topic, index) => (
            <TopicCard key={topic.conceptualTopic} rank={index + 1} topic={topic} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Subcomponentes ---------------- */

interface SummaryCardProps {
  icon: string;
  iconBg: string;
  label: string;
  value: string;
  suffix?: string;
  valueClassName?: string;
  borderClassName?: string;
}

function SummaryCard({
  icon,
  iconBg,
  label,
  value,
  suffix,
  valueClassName,
  borderClassName,
}: SummaryCardProps) {
  return (
    <div
      className={`rounded-[18px] border bg-[#1a2150] p-5 ${
        borderClassName ?? 'border-[#2a3266]'
      }`}
    >
      <div className="mb-2.5 flex items-center gap-2.5">
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-[10px] text-[15px] ${iconBg}`}
        >
          {icon}
        </span>
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#7681b2]">
          {label}
        </span>
      </div>
      <p
        className={`font-[var(--heading)] text-[32px] font-bold ${
          valueClassName ?? 'text-[#eaf0ff]'
        }`}
      >
        {value}
        {suffix && (
          <span className="text-[17px] font-semibold text-[#5c6699]">{suffix}</span>
        )}
      </p>
    </div>
  );
}

interface TopicCardProps {
  rank: number;
  topic: TopicAnalytics;
}

function TopicCard({ rank, topic }: TopicCardProps) {
  const severity = severityOf(topic.failureRatePercentage);
  const styles = SEVERITY_STYLES[severity];

  return (
    <div className="rounded-[20px] border border-[#2a3266] bg-[#1a2150] p-6">
      {/* Cabecera de la tarjeta */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] font-[var(--heading)] font-bold ${styles.chip}`}
          >
            {rank}
          </span>
          <div>
            <h3 className="text-[16.5px] font-bold leading-snug text-[#eaf0ff]">
              {topic.conceptualTopic}
            </h3>
            <span
              className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[11.5px] font-bold ${styles.chip}`}
            >
              {styles.label}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p
            className={`font-[var(--heading)] text-[34px] font-bold leading-none ${styles.text}`}
          >
            {topic.failureRatePercentage}%
          </p>
          <p className="mt-1 text-[11px] text-[#5c6699]">tasa de fallo</p>
        </div>
      </div>

      {/* Barra de tasa de fallo */}
      <div className="my-[18px] h-2 w-full overflow-hidden rounded-full bg-[#131a40]">
        <div
          className={`h-full rounded-full ${styles.bar}`}
          style={{ width: `${topic.failureRatePercentage}%` }}
        />
      </div>

      {/* Métricas */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Metric
          label="Errores"
          value={`${topic.totalErrors} / ${topic.totalQuestionsEvaluated}`}
        />
        <Metric
          label="Afectados"
          value={topic.affectedStudentsCount.toString()}
        />
        <Metric
          label="Distractor"
          value={`Opción ${topic.commonWrongOptionSelected}`}
        />
      </div>

      {/* Pregunta crítica de muestra */}
      <div className="rounded-[13px] border border-[#2a3266] bg-[#0c1130] p-4">
        <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#5c6699]">
          Pregunta crítica de muestra
        </p>
        <p className="text-[13px] italic leading-relaxed text-[#a6b0dc]">
          “{topic.criticalQuestionSample}”
        </p>
      </div>
    </div>
  );
}

interface MetricProps {
  label: string;
  value: string;
}

function Metric({ label, value }: MetricProps) {
  return (
    <div>
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#5c6699]">
        {label}
      </p>
      <p className="mt-1 text-[14px] font-bold text-[#eaf0ff]">{value}</p>
    </div>
  );
}
