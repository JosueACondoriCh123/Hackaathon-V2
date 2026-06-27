import type { AuthUser } from '../types/auth';
import mascot from '../assets/mascot.png';

interface StudentHomeProps {
  user: AuthUser;
  onStartQuiz: () => void;
  onOpenSubjects: () => void;
}

interface Activity {
  title: string;
  topic: string;
  score: number;
  date: string;
}

// Datos de ejemplo (se reemplazarán por el backend más adelante).
const RECENT_ACTIVITY: Activity[] = [
  { title: 'Introducción a la Arquitectura de Software', topic: 'Escalabilidad y Despliegue', score: 80, date: 'Hace 2 días' },
  { title: 'Patrones de Diseño', topic: 'Inyección de Dependencias', score: 65, date: 'Hace 5 días' },
  { title: 'Bases de Datos Relacionales', topic: 'Normalización', score: 90, date: 'La semana pasada' },
];

export default function StudentHome({
  user,
  onStartQuiz,
  onOpenSubjects,
}: StudentHomeProps) {
  const firstName = user.name.split(' ')[0];

  return (
    <div className="min-h-screen w-full bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
      <div className="mx-auto max-w-4xl">
        {/* Hero */}
        <header className="mb-7 flex items-center justify-between gap-4 overflow-hidden rounded-[28px] border border-[#2a3266] bg-[linear-gradient(150deg,#163063_0%,#0c1130_100%)] p-7 sm:p-9">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#0c1130]/70 px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#2fd8d8]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#2fd8d8]" />
              Panel del estudiante
            </span>
            <h1 className="mt-4 font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff]">
              Hola, {firstName} 👋
            </h1>
            <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#aeb9e6]">
              Cada evaluación es una oportunidad para descubrir qué dominas y qué
              reforzar. Empecemos.
            </p>
          </div>
          <img
            src={mascot}
            alt=""
            className="hidden h-32 w-auto shrink-0 [filter:drop-shadow(0_10px_24px_rgba(47,216,216,0.3))] sm:block"
          />
        </header>

        {/* CTA principal */}
        <section className="mb-7 flex flex-col items-start justify-between gap-5 rounded-[24px] border-[1.5px] border-[#2fd8d8]/40 bg-[#1a2150] p-7 shadow-[0_0_0_3px_rgba(47,216,216,0.08)] sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(140deg,#2fd8d8,#8b5cf6)] text-[26px]">
              📝
            </span>
            <div>
              <p className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#2fd8d8]">
                Disponible ahora
              </p>
              <h2 className="mt-0.5 text-[19px] font-bold text-[#eaf0ff]">
                Tienes un cuestionario por rendir
              </h2>
              <p className="mt-1 text-[13.5px] text-[#a6b0dc]">
                Evaluación diagnóstica con retroalimentación al instante.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartQuiz}
            className="w-full shrink-0 rounded-[14px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] px-6 py-3.5 text-[15px] font-bold text-[#06122b] shadow-[0_12px_26px_-10px_rgba(47,216,216,0.6)] transition hover:brightness-110 sm:w-auto"
          >
            Comenzar →
          </button>
        </section>

        {/* Acceso a materias */}
        <button
          type="button"
          onClick={onOpenSubjects}
          className="mb-7 flex w-full items-center gap-4 rounded-[20px] border border-[#2a3266] bg-[#1a2150] p-5 text-left transition hover:border-[#2fd8d8]/50 hover:bg-[#20285e]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#0c1130] text-[22px]">
            📚
          </span>
          <div className="flex-1">
            <h3 className="text-[15.5px] font-bold text-[#eaf0ff]">Mis materias</h3>
            <p className="text-[13px] text-[#a6b0dc]">
              Revisa tus materias y los cuestionarios que te faltan.
            </p>
          </div>
          <span className="text-[18px] text-[#8b9bf0]">→</span>
        </button>

        {/* Métricas */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard icon="✅" label="Cuestionarios completados" value="12" />
          <StatCard icon="📊" label="Promedio general" value="78" suffix=" / 100" accent />
          <StatCard icon="🎯" label="Conceptos dominados" value="9" />
        </div>

        {/* Actividad reciente */}
        <h2 className="mb-4 text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#7e88bb]">
          Tu actividad reciente
        </h2>
        <ul className="space-y-3">
          {RECENT_ACTIVITY.map((activity) => (
            <li
              key={activity.title}
              className="flex items-center justify-between gap-4 rounded-[18px] border border-[#2a3266] bg-[#1a2150] p-5"
            >
              <div className="min-w-0">
                <h3 className="truncate text-[15px] font-bold text-[#eaf0ff]">
                  {activity.title}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px] text-[#a6b0dc]">
                  <span className="rounded-full bg-[#0c1130] px-2.5 py-0.5 font-semibold text-[#8b9bf0]">
                    {activity.topic}
                  </span>
                  <span className="text-[#5c6699]">· {activity.date}</span>
                </div>
              </div>
              <span
                className={`shrink-0 font-[var(--heading)] text-[26px] font-bold leading-none ${
                  activity.score >= 60 ? 'text-[#2fd8d8]' : 'text-[#ff6b8a]'
                }`}
              >
                {activity.score}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Subcomponentes ---------------- */

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  suffix?: string;
  accent?: boolean;
}

function StatCard({ icon, label, value, suffix, accent }: StatCardProps) {
  return (
    <div className="rounded-[18px] border border-[#2a3266] bg-[#1a2150] p-5">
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
          accent ? 'text-[#2fd8d8]' : 'text-[#eaf0ff]'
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
