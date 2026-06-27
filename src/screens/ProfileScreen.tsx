import { useState } from 'react';
import { updateProfile } from '../services/api';
import type { AuthUser } from '../types/auth';

interface ProfileScreenProps {
  user: AuthUser;
  onSave: (user: AuthUser) => void;
  onBack: () => void;
}

export default function ProfileScreen({ user, onSave, onBack }: ProfileScreenProps) {
  const isTeacher = user.role === 'teacher';

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [institution, setInstitution] = useState(user.institution ?? '');
  const [phone, setPhone] = useState(user.phone ?? '');
  const [field, setField] = useState(user.field ?? '');
  const [bio, setBio] = useState(user.bio ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fieldLabel = isTeacher ? 'Área de especialidad' : 'Carrera';
  const accent = isTeacher ? '#b794f6' : '#2fd8d8';

  function startEdit() {
    setName(user.name);
    setInstitution(user.institution ?? '');
    setPhone(user.phone ?? '');
    setField(user.field ?? '');
    setBio(user.bio ?? '');
    setError(null);
    setEditing(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const updated = await updateProfile({
        ...user,
        name,
        institution: institution.trim() || undefined,
        phone: phone.trim() || undefined,
        field: field.trim() || undefined,
        bio: bio.trim() || undefined,
      });
      onSave(updated);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el perfil.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#8b9bf0] transition hover:text-[#b794f6]"
        >
          ← Volver
        </button>

        {/* Cabecera del perfil */}
        <div className="overflow-hidden rounded-[28px] border border-[#2a3266] bg-[#0c1130]">
          <div
            className="h-24 w-full"
            style={{
              background: isTeacher
                ? 'linear-gradient(120deg,#2a1f63,#0c1130)'
                : 'linear-gradient(120deg,#163063,#0c1130)',
            }}
          />
          <div className="px-7 pb-7">
            <div className="-mt-10 flex items-end justify-between gap-4">
              <span
                className="flex h-20 w-20 items-center justify-center rounded-[22px] border-4 border-[#0c1130] font-[var(--heading)] text-[34px] font-bold text-[#06122b]"
                style={{ background: `linear-gradient(140deg,${accent},#8b5cf6)` }}
              >
                {user.name.charAt(0).toUpperCase()}
              </span>
              {!editing && (
                <button
                  type="button"
                  onClick={startEdit}
                  className="rounded-[12px] border border-[#2a3266] bg-[#131a40] px-4 py-2 text-sm font-semibold text-[#c2cbf0] transition hover:bg-[#1a2150]"
                >
                  Editar perfil
                </button>
              )}
            </div>
            <h1 className="mt-3 font-[var(--heading)] text-[26px] font-bold tracking-[-0.02em] text-[#eaf0ff]">
              {user.name}
            </h1>
            <div className="mt-1.5 flex items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11.5px] font-bold uppercase tracking-[0.05em]"
                style={{ background: '#131a40', color: accent }}
              >
                {isTeacher ? '🧑‍🏫 Docente' : '🎓 Estudiante'}
              </span>
              <span className="text-[13px] text-[#7e88bb]">{user.email}</span>
            </div>
          </div>
        </div>

        {/* Información / Formulario */}
        {editing ? (
          <form
            onSubmit={handleSave}
            className="mt-5 rounded-[24px] border border-[#2a3266] bg-[#0c1130] p-7"
          >
            <h2 className="mb-5 text-[16px] font-bold text-[#eaf0ff]">Editar información</h2>

            {error && (
              <div className="mb-4 rounded-xl border border-[#7a3350] bg-[#3a1622] px-4 py-3 text-sm text-[#ffc2cc]">
                {error}
              </div>
            )}

            <Field label="Nombre completo">
              <Input value={name} onChange={setName} placeholder="Tu nombre" />
            </Field>
            <Field label="Institución">
              <Input value={institution} onChange={setInstitution} placeholder="Universidad o colegio" />
            </Field>
            <Field label={fieldLabel}>
              <Input
                value={field}
                onChange={setField}
                placeholder={isTeacher ? 'Ej. Ingeniería de Software' : 'Ej. Ingeniería de Sistemas'}
              />
            </Field>
            <Field label="Teléfono">
              <Input value={phone} onChange={setPhone} placeholder="Ej. +591 70000000" />
            </Field>
            <Field label="Sobre mí">
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Cuéntanos un poco sobre ti…"
                className="w-full resize-none rounded-[14px] border-[1.5px] border-[#2a3266] bg-[#131a40] px-3.5 py-3 text-sm text-[#eaf0ff] outline-none transition placeholder:text-[#5c6699] focus:border-[#2fd8d8] focus:shadow-[0_0_0_3px_rgba(47,216,216,0.2)]"
              />
            </Field>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(false)}
                disabled={saving}
                className="rounded-[12px] border border-[#2a3266] bg-[#131a40] px-4 py-2.5 text-sm font-semibold text-[#c2cbf0] transition hover:bg-[#1a2150] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-[12px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] px-5 py-2.5 text-sm font-bold text-[#06122b] transition hover:brightness-110 disabled:opacity-60"
              >
                {saving ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 rounded-[24px] border border-[#2a3266] bg-[#0c1130] p-7">
            <h2 className="mb-5 text-[16px] font-bold text-[#eaf0ff]">Información</h2>
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-[16px] border border-[#2a3266] bg-[#2a3266] sm:grid-cols-2">
              <InfoRow label="Institución" value={user.institution} />
              <InfoRow label={fieldLabel} value={user.field} />
              <InfoRow label="Teléfono" value={user.phone} />
              <InfoRow label="Correo" value={user.email} />
            </dl>
            <div className="mt-4 rounded-[16px] border border-[#2a3266] bg-[#131a40] p-4">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#7e88bb]">
                Sobre mí
              </p>
              <p className="text-[14px] leading-relaxed text-[#c2cbf0]">
                {user.bio ?? 'Aún no agregas una descripción. Toca “Editar perfil” para añadir una.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Subcomponentes ---------------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="mb-4 block">
      <span className="mb-[7px] block text-[13px] font-semibold text-[#c2cbf0]">{label}</span>
      {children}
    </label>
  );
}

function Input({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-[14px] border-[1.5px] border-[#2a3266] bg-[#131a40] px-3.5 py-3 text-sm text-[#eaf0ff] outline-none transition placeholder:text-[#5c6699] focus:border-[#2fd8d8] focus:shadow-[0_0_0_3px_rgba(47,216,216,0.2)]"
    />
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="bg-[#0c1130] p-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#7e88bb]">{label}</p>
      <p className="mt-1 text-[14px] font-medium text-[#eaf0ff]">
        {value ?? <span className="text-[#5c6699]">No especificado</span>}
      </p>
    </div>
  );
}
