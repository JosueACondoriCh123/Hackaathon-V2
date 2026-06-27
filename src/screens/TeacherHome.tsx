import type { AuthUser } from '../types/auth';
import mascot from '../assets/mascot.png';

interface TeacherHomeProps {
  user: AuthUser;
  onOpenAnalytics: () => void;
  onOpenSubjects: () => void;
  onOpenGenerate: () => void;
  onOpenStudents: () => void;
  onOpenAllQuizzes: () => void;
  onOpenCriticalConcepts: () => void;
}

interface QuizSummary {
  title: string;
  subject: string;
  responses: number;
  avgScore: number;
}

// Datos de ejemplo (se reemplazarán por el backend más adelante).
const RECENT_QUIZZES: QuizSummary[] = [
  { title: 'Introducción a la Arquitectura de Software', subject: 'Ingeniería de Software', responses: 28, avgScore: 72 },
  { title: 'Patrones de Diseño', subject: 'Ingeniería de Software', responses: 24, avgScore: 58 },
  { title: 'Bases de Datos Relacionales', subject: 'Sistemas de Información', responses: 31, avgScore: 81 },
];

export default function TeacherHome({
  user,
  onOpenAnalytics,
  onOpenSubjects,
  onOpenGenerate,
  onOpenStudents,
  onOpenAllQuizzes,
  onOpenCriticalConcepts,
}: TeacherHomeProps) {
  const firstName = user.name.split(' ')[0];

  return (
    <div className="min-h-screen w-full bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
      <div className="mx-auto max-w-4xl">
        {/* Hero */}
        <header className="mb-7 flex items-center justify-between gap-4 overflow-hidden rounded-[28px] border border-[#2a3266] bg-[linear-gradient(150deg,#2a1f63_0%,#0c1130_100%)] p-7 sm:p-9">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#0c1130]/70 px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#b794f6]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#8b5cf6]" />
              Panel del docente
            </span>
            <h1 className="mt-4 font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff]">
              Hola, {firstName} 👋
            </h1>
            <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#aeb9e6]">
              Convierte tu material en evaluaciones inteligentes y descubre al
              instante qué conceptos necesita reforzar tu clase.
            </p>
          </div>
          <img
            src={mascot}
            alt=""
            className="hidden h-32 w-auto shrink-0 [filter:drop-shadow(0_10px_24px_rgba(139,92,246,0.35))] sm:block"
          />
        </header>

        {/* Acciones rápidas */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ActionCard
            icon="📘"
            title="Mis materias"
            description="Gestiona las materias que dictas y su material."
            cta="Ver materias"
            primary
            onClick={onOpenSubjects}
          />
          <ActionCard
            icon="👥"
            title="Mis estudiantes"
            description="Revisa quiénes están inscritos y su avance."
            cta="Ver estudiantes"
            primary
            onClick={onOpenStudents}
          />
          <ActionCard
            icon="📈"
            title="Ver analíticas"
            description="Mapa de calor de conceptos por tasa de fallo."
            cta="Abrir panel"
            primary
            onClick={onOpenAnalytics}
          />
          <ActionCard
            icon="✨"
            title="Generar cuestionario"
            description="Sube material y la IA crea las preguntas."
            cta="Generar"
            primary
            onClick={onOpenGenerate}
          />
        </div>

        {/* Métricas */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard icon="👥" label="Estudiantes activos" value="34" onClick={onOpenStudents} />
          <StatCard icon="📚" label="Cuestionarios creados" value="7" onClick={onOpenAllQuizzes} />
          <StatCard icon="⚠️" label="Conceptos críticos" value="2" alert onClick={onOpenCriticalConcepts} />
        </div>

        {/* Cuestionarios recientes */}
        <h2 className="mb-4 text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#7e88bb]">
          Cuestionarios recientes
        </h2>
        <ul className="space-y-3">
          {RECENT_QUIZZES.map((quiz) => (
            <li key={quiz.title}>
              <button
                type="button"
                onClick={onOpenAnalytics}
                className="flex w-full items-center justify-between gap-4 rounded-[18px] border border-[#2a3266] bg-[#1a2150] p-5 text-left transition hover:border-[#8b5cf6]/50 hover:bg-[#20285e]"
              >
                <div className="min-w-0">
                  <h3 className="truncate text-[15px] font-bold text-[#eaf0ff]">
                    {quiz.title}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px] text-[#a6b0dc]">
                    <span className="rounded-full bg-[#0c1130] px-2.5 py-0.5 font-semibold text-[#b794f6]">
                      {quiz.subject}
                    </span>
                    <span className="text-[#5c6699]">· {quiz.responses} respuestas</span>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className={`font-[var(--heading)] text-[24px] font-bold leading-none ${
                      quiz.avgScore >= 60 ? 'text-[#2fd8d8]' : 'text-[#ff6b8a]'
                    }`}
                  >
                    {quiz.avgScore}%
                  </p>
                  <p className="mt-1 text-[10.5px] text-[#5c6699]">promedio</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Subcomponentes ---------------- */

interface ActionCardProps {
  icon: string;
  title: string;
  description: string;
  cta?: string;
  badge?: string;
  primary?: boolean;
  onClick?: () => void;
}

function ActionCard({ icon, title, description, cta, badge, primary, onClick }: ActionCardProps) {
  const disabled = !onClick;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-full flex-col items-start rounded-[20px] border-[1.5px] p-5 text-left transition ${
        primary
          ? 'border-[#8b5cf6]/50 bg-[#1a2150] hover:border-[#8b5cf6] hover:bg-[#20285e] shadow-[0_0_0_3px_rgba(139,92,246,0.08)]'
          : 'border-[#2a3266] bg-[#1a2150]'
      } ${disabled ? 'cursor-default opacity-70' : ''}`}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-[#0c1130] text-[20px]">
        {icon}
      </span>
      <h3 className="mt-3 flex items-center gap-2 text-[15.5px] font-bold text-[#eaf0ff]">
        {title}
        {badge && (
          <span className="rounded-full bg-[#0c1130] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.04em] text-[#5c6699]">
            {badge}
          </span>
        )}
      </h3>
      <p className="mt-1 text-[13px] leading-relaxed text-[#a6b0dc]">{description}</p>
      {cta && (
        <span className="mt-3 text-[13px] font-bold text-[#b794f6]">{cta} →</span>
      )}
    </button>
  );
}

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  alert?: boolean;
  onClick?: () => void;
}

function StatCard({ icon, label, value, alert, onClick }: StatCardProps) {
  const CardTag = onClick ? 'button' : 'div';
  const buttonStyles = onClick
    ? 'hover:border-[#8b5cf6]/50 hover:bg-[#20285e] hover:shadow-[0_0_20px_rgba(139,92,246,0.12)] cursor-pointer transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 text-left outline-none'
    : '';

  return (
    <CardTag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`rounded-[18px] border bg-[#1a2150] p-5 w-full ${
        alert ? 'border-[#7a3350]' : 'border-[#2a3266]'
      } ${buttonStyles}`}
    >
      <div className="mb-2.5 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#0c1130] text-[15px]">
          {icon}
        </span>
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#7e88bb]">
          {label}
        </span>
      </div>
      <p
        className={`font-[var(--heading)] text-[32px] font-bold ${
          alert ? 'text-[#ff6b8a]' : 'text-[#eaf0ff]'
        }`}
      >
        {value}
      </p>
    </CardTag>
  );
}
