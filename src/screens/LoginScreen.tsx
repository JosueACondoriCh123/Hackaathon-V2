import { useState } from 'react';
import { login, register } from '../services/api';
import type { AuthUser, UserRole } from '../types/auth';
import logo from '../assets/logo.png';
import wave from '../assets/wave.png';

interface LoginScreenProps {
  onLogin: (user: AuthUser) => void;
}

interface DemoAccount {
  label: string;
  email: string;
  password: string;
  icon: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  { label: 'Estudiante', email: 'estudiante@edunova.bo', password: 'demo1234', icon: '🎓' },
  { label: 'Docente', email: 'docente@edunova.bo', password: 'demo1234', icon: '🧑‍🏫' },
];

const ROLE_OPTIONS: { value: UserRole; label: string; icon: string }[] = [
  { value: 'student', label: 'Estudiante', icon: '🎓' },
  { value: 'teacher', label: 'Docente', icon: '🧑‍🏫' },
];

type Mode = 'login' | 'register';

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [institution, setInstitution] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isRegister = mode === 'register';

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = isRegister
        ? await register({ name, email, institution, password, role })
        : await login(email, password);
      onLogin(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  function fillDemoAccount(account: DemoAccount) {
    setEmail(account.email);
    setPassword(account.password);
    setError(null);
  }

  const inputBox =
    'flex items-center gap-2.5 rounded-[14px] border-[1.5px] border-[#2a3266] bg-[#0c1130] px-3.5 transition focus-within:border-[#2fd8d8] focus-within:shadow-[0_0_0_3px_rgba(47,216,216,0.2)]';
  const inputEl =
    'flex-1 border-none bg-transparent py-3 text-sm text-[#eaf0ff] outline-none placeholder:text-[#5c6699]';
  const labelTxt = 'mb-[7px] block text-[13px] font-semibold text-[#c2cbf0]';

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
      <div className="flex w-full max-w-3xl overflow-hidden rounded-[28px] border border-[#2a3266] bg-[#1a2150] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.6)]">
        {/* Panel de marca */}
        <div className="relative hidden w-[290px] shrink-0 flex-col justify-between overflow-hidden bg-[linear-gradient(160deg,#163063_0%,#0c1130_100%)] p-9 text-white sm:flex">
          <div className="absolute -right-16 -top-12 h-[230px] w-[230px] rounded-full bg-[radial-gradient(circle,rgba(47,216,216,0.33),transparent_70%)]" />
          <div className="absolute -bottom-10 -left-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.27),transparent_70%)]" />
          <div className="relative z-10">
            <img
              src={logo}
              alt="EduNova"
              className="h-[76px] w-auto [filter:drop-shadow(0_8px_20px_rgba(47,216,216,0.35))]"
            />
            <p className="mt-7 font-[var(--heading)] text-[23px] font-bold leading-[1.2] tracking-[-0.02em] text-[#eaf0ff]">
              Aprende de tus errores, no solo de tus aciertos.
            </p>
          </div>
          <p className="relative z-10 mt-8 text-[13.5px] leading-relaxed text-[#aeb9e6]">
            EduNova usa IA para generar evaluaciones desde tu material y devolver
            un diagnóstico claro: qué dominas, qué reforzar y por qué. Aprender,
            enseñar, conectar y crecer en un solo lugar.
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="flex-1 p-9 sm:p-11">
          <p className="bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] bg-clip-text font-[var(--heading)] text-[13px] font-semibold uppercase tracking-[0.1em] text-transparent">
            EduNova
          </p>
          <h2 className="mb-1 mt-2 flex items-center gap-2 font-[var(--heading)] text-[26px] font-bold tracking-[-0.02em] text-[#eaf0ff]">
            {isRegister ? 'Crea tu cuenta ✨' : 'Hola de nuevo'}
            {!isRegister && <img src={wave} alt="" className="h-9 w-auto" />}
          </h2>
          <p className="mb-6 text-sm text-[#a6b0dc]">
            {isRegister
              ? 'Completa tus datos para empezar.'
              : 'Inicia sesión para continuar.'}
          </p>

          {error && (
            <div className="mb-4 rounded-xl border border-[#7a3350] bg-[#3a1622] px-4 py-3 text-sm text-[#ffc2cc]">
              {error}
            </div>
          )}

          {/* Nombre (solo registro) */}
          {isRegister && (
            <label className="mb-4 block">
              <span className={labelTxt}>Nombre completo</span>
              <div className={inputBox}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5c6699" strokeWidth="2" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  placeholder="Tu nombre y apellido"
                  className={inputEl}
                />
              </div>
            </label>
          )}

          {/* Correo */}
          <label className="block">
            <span className={labelTxt}>Correo electrónico</span>
            <div className={inputBox}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5c6699" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="tu@correo.com"
                className={inputEl}
              />
            </div>
          </label>

          {/* Institución (solo registro) */}
          {isRegister && (
            <label className="mt-4 block">
              <span className={labelTxt}>Institución</span>
              <div className={inputBox}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5c6699" strokeWidth="2" aria-hidden="true">
                  <path d="M3 21h18" />
                  <path d="M5 21V7l7-4 7 4v14" />
                  <path d="M9 21v-6h6v6" />
                </svg>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  autoComplete="organization"
                  placeholder="Universidad o colegio"
                  className={inputEl}
                />
              </div>
            </label>
          )}

          {/* Contraseña */}
          <label className="mt-4 block">
            <span className={labelTxt}>Contraseña</span>
            <div className={inputBox}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5c6699" strokeWidth="2" aria-hidden="true">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder="••••••••"
                className={inputEl}
              />
            </div>
          </label>
          {isRegister && (
            <p className="mt-1.5 text-[12px] text-[#7681b2]">
              Mínimo 8 caracteres, con mayúscula, minúscula y número.
            </p>
          )}

          {/* Tipo de cuenta (solo registro) */}
          {isRegister && (
            <div className="mt-4">
              <span className={labelTxt}>Tipo de cuenta</span>
              <div className="grid grid-cols-2 gap-3">
                {ROLE_OPTIONS.map((option) => {
                  const selected = role === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setRole(option.value)}
                      aria-pressed={selected}
                      className={`flex items-center justify-center gap-2 rounded-[13px] border-[1.5px] px-3.5 py-3 text-[13.5px] font-semibold transition ${
                        selected
                          ? 'border-[#2fd8d8] bg-[#18244f] text-[#eaf0ff] shadow-[0_0_0_3px_rgba(47,216,216,0.2)]'
                          : 'border-[#2a3266] bg-[#0c1130] text-[#c2cbf0] hover:border-[#3a4480] hover:bg-[#131a40]'
                      }`}
                    >
                      <span className="text-[15px]">{option.icon}</span>
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-[14px] bg-[linear-gradient(90deg,#2fd8d8,#7c5cf6)] py-3.5 text-[15px] font-bold text-[#0a1233] shadow-[0_12px_26px_-10px_rgba(47,216,216,0.6)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? isRegister
                ? 'Creando cuenta…'
                : 'Ingresando…'
              : isRegister
                ? 'Crear cuenta →'
                : 'Ingresar →'}
          </button>

          {/* Cambio de modo */}
          <p className="mt-5 text-center text-sm text-[#7681b2]">
            {isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="font-semibold text-[#5fe0e0] transition hover:text-[#8b5cf6]"
            >
              {isRegister ? 'Inicia sesión' : 'Regístrate'}
            </button>
          </p>

          {/* Cuentas de demostración (solo login) */}
          {!isRegister && (
            <>
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#2a3266]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5c6699]">
                  Cuentas demo
                </span>
                <div className="h-px flex-1 bg-[#2a3266]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => fillDemoAccount(account)}
                    className="flex items-center gap-2.5 rounded-[13px] border-[1.5px] border-[#2a3266] bg-[#0c1130] px-3.5 py-2.5 transition hover:border-[#3a4480] hover:bg-[#131a40]"
                  >
                    <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-[#131a40] text-[15px]">
                      {account.icon}
                    </span>
                    <span className="text-[13.5px] font-semibold text-[#c2cbf0]">
                      {account.label}
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-center text-xs text-[#5c6699]">
                Autenticación simulada — se conectará con Supabase Auth.
              </p>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
