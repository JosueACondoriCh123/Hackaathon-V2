import { useEffect, useMemo, useState } from 'react';
import { fetchStudents } from '../services/api';
import type { StudentRosterEntry } from '../types/student';

const AVATAR_GRADIENTS = [
  'linear-gradient(140deg,#2fd8d8,#8b5cf6)',
  'linear-gradient(140deg,#8b5cf6,#ec4899)',
  'linear-gradient(140deg,#3b82f6,#2fd8d8)',
  'linear-gradient(140deg,#34d9a8,#3b82f6)',
];

function gradientFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i)) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[hash];
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
}

export default function TeacherStudents() {
  const [students, setStudents] = useState<StudentRosterEntry[] | null>(null);
  const [query, setQuery] = useState('');
  const [materiaFilter, setMateriaFilter] = useState<string>('all');

  useEffect(() => {
    let active = true;
    fetchStudents().then((data) => {
      if (active) setStudents(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const materias = useMemo(
    () => (students ? Array.from(new Set(students.map((s) => s.materia))) : []),
    [students],
  );

  const filtered = useMemo(() => {
    if (!students) return [];
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchesMateria = materiaFilter === 'all' || s.materia === materiaFilter;
      const matchesQuery =
        !q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
      return matchesMateria && matchesQuery;
    });
  }, [students, query, materiaFilter]);

  if (!students) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#080c24] text-[#5c6699]">
        Cargando estudiantes…
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
      <div className="mx-auto max-w-4xl">
        {/* Encabezado */}
        <header className="mb-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#241f44] px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#b794f6]">
            <span className="h-[7px] w-[7px] rounded-full bg-[#8b5cf6]" />
            Panel del docente
          </span>
          <h1 className="mt-4 font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff]">
            Mis estudiantes
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#a6b0dc]">
            {students.length} estudiantes inscritos en tus materias
          </p>
        </header>

        {/* Filtros */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-2.5 rounded-[14px] border-[1.5px] border-[#2a3266] bg-[#0c1130] px-3.5 transition focus-within:border-[#2fd8d8] focus-within:shadow-[0_0_0_3px_rgba(47,216,216,0.2)]">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5c6699" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre o correo…"
              className="flex-1 border-none bg-transparent py-3 text-sm text-[#eaf0ff] outline-none placeholder:text-[#5c6699]"
            />
          </div>
          <select
            value={materiaFilter}
            onChange={(e) => setMateriaFilter(e.target.value)}
            className="rounded-[14px] border-[1.5px] border-[#2a3266] bg-[#0c1130] px-3.5 py-3 text-sm font-semibold text-[#c2cbf0] outline-none transition focus:border-[#2fd8d8]"
          >
            <option value="all">Todas las materias</option>
            {materias.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Listado */}
        {filtered.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-[#2a3266] bg-[#0c1130] px-6 py-12 text-center text-[14px] text-[#7e88bb]">
            No hay estudiantes que coincidan con la búsqueda.
          </div>
        ) : (
          <ul className="space-y-2.5">
            {filtered.map((student) => (
              <StudentRow key={student.id} student={student} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ---------------- Subcomponentes ---------------- */

function StudentRow({ student }: { student: StudentRosterEntry }) {
  const progress = Math.round((student.completedQuizzes / student.totalQuizzes) * 100);
  const hasScore = student.averageScore >= 0;
  const scoreColor =
    !hasScore ? 'text-[#5c6699]' : student.averageScore >= 60 ? 'text-[#34d9a8]' : 'text-[#fb7185]';

  return (
    <li className="flex items-center gap-4 rounded-[16px] border border-[#2a3266] bg-[#1a2150] p-4">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] font-[var(--heading)] text-[15px] font-bold uppercase text-[#06122b]"
        style={{ background: gradientFor(student.id) }}
      >
        {initials(student.name)}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-bold text-[#eaf0ff]">{student.name}</p>
        <p className="truncate text-[12.5px] text-[#7e88bb]">{student.email}</p>
        <span className="mt-1 inline-block rounded-full bg-[#0c1130] px-2.5 py-0.5 text-[11px] font-semibold text-[#b794f6]">
          {student.materia}
        </span>
      </div>

      {/* Progreso */}
      <div className="hidden w-32 shrink-0 sm:block">
        <div className="mb-1 flex justify-between text-[11px] text-[#7e88bb]">
          <span>Avance</span>
          <span className="font-semibold text-[#c2cbf0]">
            {student.completedQuizzes}/{student.totalQuizzes}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0c1130]">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Promedio */}
      <div className="shrink-0 text-right">
        <p className={`font-[var(--heading)] text-[22px] font-bold leading-none ${scoreColor}`}>
          {hasScore ? student.averageScore : '—'}
        </p>
        <p className="mt-1 text-[10.5px] text-[#5c6699]">promedio</p>
      </div>
    </li>
  );
}
