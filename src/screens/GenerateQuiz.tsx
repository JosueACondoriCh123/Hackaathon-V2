import { useEffect, useRef, useState } from 'react';
import { fetchMateriaMateriales, generateQuiz, uploadMaterial } from '../services/api';
import { getAuthToken, isApiConfigured } from '../services/http';
import { cropPdfToPages, loadPdf, type LoadedPdf } from '../lib/pdf';
import type { Difficulty, Material } from '../types/material';
import type { Materia } from '../types/materia';
import type { Quiz } from '../types/quiz';

interface GenerateQuizProps {
  /** Materia en cuyo contexto se genera el cuestionario. */
  materia?: Materia | null;
  onBack: () => void;
}

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'facil', label: 'Fácil' },
  { value: 'intermedio', label: 'Intermedio' },
  { value: 'dificil', label: 'Difícil' },
];

function stripExtension(name: string): string {
  return name.replace(/\.[^.]+$/, '');
}

/** Resume las páginas elegidas para el título del recorte (ej. "p.3–7" o "p.1, 4, 9"). */
function summarizePages(pages: number[]): string {
  if (pages.length === 0) return '';
  const sorted = [...pages].sort((a, b) => a - b);
  const contiguous = sorted.every((p, i) => i === 0 || p === sorted[i - 1] + 1);
  if (contiguous && sorted.length > 1) return `p.${sorted[0]}–${sorted[sorted.length - 1]}`;
  if (sorted.length === 1) return `p.${sorted[0]}`;
  const list = sorted.join(', ');
  return list.length > 60 ? `${sorted.length} págs` : `p.${list}`;
}

export default function GenerateQuiz({ materia, onBack }: GenerateQuizProps) {
  // --- Fuente del documento ---
  const [materials, setMaterials] = useState<Material[] | null>(null);
  const [loadingMaterials, setLoadingMaterials] = useState(false);

  // --- PDF cargado ---
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [docName, setDocName] = useState('');
  const [numPages, setNumPages] = useState(0);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const loadTokenRef = useRef(0);

  // --- Selección por rango ---
  const [rangeFrom, setRangeFrom] = useState('');
  const [rangeTo, setRangeTo] = useState('');

  // --- Configuración ---
  const [description, setDescription] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState<Difficulty>('intermedio');

  // --- Generación ---
  const [generating, setGenerating] = useState(false);
  const [genStage, setGenStage] = useState('');
  const [genError, setGenError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);

  // Carga la lista de materiales existentes de la materia (para "elegir de la materia").
  useEffect(() => {
    if (!materia) return;
    let active = true;
    (async () => {
      setLoadingMaterials(true);
      try {
        const rows = await fetchMateriaMateriales(materia.id);
        if (active) setMaterials(rows);
      } catch {
        if (active) setMaterials([]);
      } finally {
        if (active) setLoadingMaterials(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [materia]);

  async function loadFromBytes(data: ArrayBuffer, name: string) {
    setPdfError(null);
    setLoadingPdf(true);
    setThumbs({});
    setSelected(new Set());
    const token = ++loadTokenRef.current;
    try {
      const pdf: LoadedPdf = await loadPdf(data);
      if (loadTokenRef.current !== token) return;
      setBytes(data);
      setDocName(stripExtension(name));
      setNumPages(pdf.numPages);
      setLoadingPdf(false);
      // Render progresivo de miniaturas.
      for (let p = 1; p <= pdf.numPages; p++) {
        if (loadTokenRef.current !== token) return;
        try {
          const url = await pdf.renderThumbnail(p);
          if (loadTokenRef.current !== token) return;
          setThumbs((prev) => ({ ...prev, [p]: url }));
        } catch {
          // Si una página falla al renderizar, se omite su miniatura.
        }
      }
    } catch {
      if (loadTokenRef.current === token) {
        setPdfError('No se pudo leer el PDF. Verifica que el archivo sea válido.');
        setLoadingPdf(false);
      }
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setPdfError('Por ahora la selección de páginas solo admite archivos PDF.');
      return;
    }
    const data = await file.arrayBuffer();
    await loadFromBytes(data, file.name);
  }

  async function handlePickExisting(material: Material) {
    setPdfError(null);
    setLoadingPdf(true);
    try {
      const headers: Record<string, string> = {};
      const token = getAuthToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const fetchUrl = isApiConfigured
        ? `${import.meta.env.VITE_API_URL}/LibroMateria/download?url=${encodeURIComponent(material.url)}`
        : material.url;

      const resp = await fetch(fetchUrl, { headers });
      if (!resp.ok) throw new Error(String(resp.status));
      const data = await resp.arrayBuffer();
      await loadFromBytes(data, material.title);
    } catch {
      setPdfError(
        'No se pudo descargar el material. Intenta subir el archivo directamente.',
      );
      setLoadingPdf(false);
    }
  }

  function togglePage(p: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  }

  function selectAll() {
    setSelected(new Set(Array.from({ length: numPages }, (_, i) => i + 1)));
  }

  function selectNone() {
    setSelected(new Set());
  }

  function applyRange() {
    const from = parseInt(rangeFrom, 10);
    const to = parseInt(rangeTo, 10);
    if (Number.isNaN(from) || Number.isNaN(to)) return;
    const lo = Math.max(1, Math.min(from, to));
    const hi = Math.min(numPages, Math.max(from, to));
    setSelected((prev) => {
      const next = new Set(prev);
      for (let p = lo; p <= hi; p++) next.add(p);
      return next;
    });
  }

  function changeDocument() {
    loadTokenRef.current++;
    setBytes(null);
    setDocName('');
    setNumPages(0);
    setThumbs({});
    setSelected(new Set());
    setPdfError(null);
    setQuiz(null);
  }

  async function handleGenerate() {
    if (!materia || !bytes || selected.size === 0 || generating) return;
    setGenError(null);
    setGenerating(true);
    try {
      const pages = Array.from(selected).sort((a, b) => a - b);

      setGenStage('Recortando el PDF…');
      const title = `${docName} (${summarizePages(pages)})`.slice(0, 140);
      const cropped = await cropPdfToPages(bytes, pages, `${docName}-recorte.pdf`);

      setGenStage('Subiendo la sección a la materia…');
      const material = await uploadMaterial(cropped, title, materia.id);

      setGenStage('Generando con IA…');
      const generated = await generateQuiz({
        materialId: material.materialId,
        numberOfQuestions: numQuestions,
        difficulty,
        description: description.trim() || undefined,
        file: cropped,
      });
      setQuiz(generated);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'No se pudo generar el cuestionario.');
    } finally {
      setGenerating(false);
      setGenStage('');
    }
  }

  // ---- Sin materia: no se puede subir/elegir material ----
  if (!materia) {
    return (
      <div className="min-h-screen w-full bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
        <div className="mx-auto max-w-2xl">
          <button
            type="button"
            onClick={onBack}
            className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#8b9bf0] transition hover:text-[#b794f6]"
          >
            ← Volver
          </button>
          <div className="rounded-[22px] border border-dashed border-[#2a3266] bg-[#0c1130] px-6 py-12 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#131a40] text-[26px]">
              📚
            </div>
            <h2 className="font-[var(--heading)] text-[19px] font-bold text-[#eaf0ff]">
              Elige una materia primero
            </h2>
            <p className="mx-auto mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-[#a6b0dc]">
              Para crear un cuestionario necesitas una materia donde subir o elegir el
              material. Entra desde <strong className="text-[#b794f6]">Mis materias</strong>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const pages = Array.from(selected).sort((a, b) => a - b);

  return (
    <div className="min-h-screen w-full bg-[#080c24] px-4 py-10 text-left text-[#a6b0dc]">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6">
          <button
            type="button"
            onClick={onBack}
            className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#8b9bf0] transition hover:text-[#b794f6]"
          >
            ← Volver
          </button>
          <h1 className="font-[var(--heading)] text-[30px] font-bold leading-[1.1] tracking-[-0.025em] text-[#eaf0ff]">
            Crear cuestionario
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#a6b0dc]">
            Materia: <span className="font-semibold text-[#b794f6]">{materia.nombreMateria}</span>
          </p>
        </header>

        {quiz ? (
          <QuizPreview quiz={quiz} onGenerateAnother={() => setQuiz(null)} onBack={onBack} />
        ) : !bytes ? (
          /* ---------- Paso 1: elegir fuente ---------- */
          <SourcePicker
            loadingPdf={loadingPdf}
            pdfError={pdfError}
            materials={materials}
            loadingMaterials={loadingMaterials}
            onUpload={handleFileChange}
            onPickExisting={handlePickExisting}
          />
        ) : (
          /* ---------- Paso 2: seleccionar páginas + configurar ---------- */
          <>
            <section className="mb-5 rounded-[22px] border border-[#2a3266] bg-[#0c1130] p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2fd8d8] text-[13px] font-bold text-[#06122b]">
                    1
                  </span>
                  <h2 className="text-[16px] font-bold text-[#eaf0ff]">
                    Selecciona las páginas
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={changeDocument}
                  className="rounded-lg px-3 py-1.5 text-[12.5px] font-semibold text-[#8b9bf0] transition hover:bg-[#131a40]"
                >
                  Cambiar documento
                </button>
              </div>

              <p className="mb-3 text-[12.5px] text-[#7e88bb]">
                📄 <span className="text-[#c2cbf0]">{docName}</span> · {numPages} páginas ·{' '}
                <span className="font-semibold text-[#2fd8d8]">{selected.size} seleccionadas</span>
              </p>

              {/* Controles de selección */}
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={selectAll}
                  className="rounded-lg border border-[#2a3266] bg-[#131a40] px-3 py-1.5 text-[12.5px] font-semibold text-[#c2cbf0] transition hover:bg-[#1a2150]"
                >
                  Seleccionar todo
                </button>
                <button
                  type="button"
                  onClick={selectNone}
                  className="rounded-lg border border-[#2a3266] bg-[#131a40] px-3 py-1.5 text-[12.5px] font-semibold text-[#c2cbf0] transition hover:bg-[#1a2150]"
                >
                  Ninguna
                </button>
                <div className="flex items-center gap-1.5 rounded-lg border border-[#2a3266] bg-[#131a40] px-2.5 py-1">
                  <span className="text-[12px] text-[#7e88bb]">Rango</span>
                  <input
                    type="number"
                    min={1}
                    max={numPages}
                    value={rangeFrom}
                    onChange={(e) => setRangeFrom(e.target.value)}
                    placeholder="1"
                    className="w-12 border-none bg-transparent text-center text-[13px] text-[#eaf0ff] outline-none"
                  />
                  <span className="text-[#5c6699]">–</span>
                  <input
                    type="number"
                    min={1}
                    max={numPages}
                    value={rangeTo}
                    onChange={(e) => setRangeTo(e.target.value)}
                    placeholder={String(numPages)}
                    className="w-12 border-none bg-transparent text-center text-[13px] text-[#eaf0ff] outline-none"
                  />
                  <button
                    type="button"
                    onClick={applyRange}
                    className="rounded bg-[#1a2150] px-2 py-0.5 text-[12px] font-semibold text-[#8b9bf0] transition hover:bg-[#20285e]"
                  >
                    Añadir
                  </button>
                </div>
              </div>

              {/* Grilla de miniaturas */}
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {Array.from({ length: numPages }, (_, i) => i + 1).map((p) => {
                  const isSel = selected.has(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePage(p)}
                      className={`group relative overflow-hidden rounded-[10px] border-[1.5px] transition ${
                        isSel
                          ? 'border-[#2fd8d8] shadow-[0_0_0_3px_rgba(47,216,216,0.18)]'
                          : 'border-[#2a3266] hover:border-[#3a4488]'
                      }`}
                    >
                      <div className="aspect-[3/4] w-full bg-[#131a40]">
                        {thumbs[p] ? (
                          <img src={thumbs[p]} alt={`Página ${p}`} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[11px] text-[#5c6699]">
                            …
                          </div>
                        )}
                      </div>
                      <span className="absolute left-1.5 top-1.5 rounded bg-[#06122b]/80 px-1.5 py-0.5 text-[10.5px] font-bold text-[#c2cbf0]">
                        {p}
                      </span>
                      <span
                        className={`absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                          isSel ? 'bg-[#2fd8d8] text-[#06122b]' : 'bg-[#0c1130]/80 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Configuración */}
            <section
              className={`rounded-[22px] border border-[#2a3266] bg-[#0c1130] p-6 transition ${
                selected.size > 0 ? '' : 'pointer-events-none opacity-50'
              }`}
            >
              <div className="mb-5 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a2150] text-[13px] font-bold text-[#8b9bf0]">
                  2
                </span>
                <h2 className="text-[16px] font-bold text-[#eaf0ff]">Configura el cuestionario</h2>
              </div>

              {/* Descripción del tema */}
              <label className="mb-5 block">
                <span className="mb-[7px] block text-[13px] font-semibold text-[#c2cbf0]">
                  Descripción del tema <span className="font-normal text-[#5c6699]">(opcional)</span>
                </span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="Ej. Enfócate en la fotosíntesis y el ciclo de Calvin"
                  className="w-full resize-none rounded-[14px] border-[1.5px] border-[#2a3266] bg-[#131a40] px-3.5 py-3 text-sm text-[#eaf0ff] outline-none transition placeholder:text-[#5c6699] focus:border-[#2fd8d8] focus:shadow-[0_0_0_3px_rgba(47,216,216,0.2)]"
                />
              </label>

              {/* Número de preguntas */}
              <div className="mb-5">
                <span className="mb-2 block text-[13px] font-semibold text-[#c2cbf0]">
                  Número de preguntas
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setNumQuestions((n) => Math.max(3, n - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2a3266] bg-[#131a40] text-[20px] font-bold text-[#c2cbf0] transition hover:bg-[#1a2150]"
                  >
                    −
                  </button>
                  <span className="min-w-[2ch] text-center font-[var(--heading)] text-[26px] font-bold text-[#2fd8d8]">
                    {numQuestions}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNumQuestions((n) => Math.min(10, n + 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2a3266] bg-[#131a40] text-[20px] font-bold text-[#c2cbf0] transition hover:bg-[#1a2150]"
                  >
                    +
                  </button>
                  <span className="text-[12.5px] text-[#5c6699]">entre 3 y 10</span>
                </div>
              </div>

              {/* Dificultad */}
              <div className="mb-6">
                <span className="mb-2 block text-[13px] font-semibold text-[#c2cbf0]">
                  Nivel de dificultad
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {DIFFICULTIES.map((option) => {
                    const isSel = difficulty === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setDifficulty(option.value)}
                        className={`rounded-[12px] border-[1.5px] py-2.5 text-[13.5px] font-semibold transition ${
                          isSel
                            ? 'border-[#2fd8d8] bg-[#18244f] text-[#eaf0ff] shadow-[0_0_0_3px_rgba(47,216,216,0.18)]'
                            : 'border-[#2a3266] bg-[#131a40] text-[#c2cbf0] hover:border-[#3a4488]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {genError && (
                <div className="mb-4 rounded-xl border border-[#7a3350] bg-[#3a1622] px-4 py-3 text-sm text-[#ffc2cc]">
                  {genError}
                </div>
              )}

              <button
                type="button"
                onClick={handleGenerate}
                disabled={selected.size === 0 || generating}
                className="w-full rounded-[14px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] px-6 py-4 text-base font-bold text-[#06122b] shadow-[0_12px_26px_-12px_rgba(139,92,246,0.7)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {generating
                  ? `✨ ${genStage || 'Generando…'}`
                  : `✨ Generar con ${pages.length} ${pages.length === 1 ? 'página' : 'páginas'}`}
              </button>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- Subcomponentes ---------------- */

interface SourcePickerProps {
  loadingPdf: boolean;
  pdfError: string | null;
  materials: Material[] | null;
  loadingMaterials: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPickExisting: (m: Material) => void;
}

function SourcePicker({
  loadingPdf,
  pdfError,
  materials,
  loadingMaterials,
  onUpload,
  onPickExisting,
}: SourcePickerProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {/* Subir nuevo */}
      <section className="rounded-[22px] border border-[#2a3266] bg-[#0c1130] p-6">
        <h2 className="mb-1 text-[16px] font-bold text-[#eaf0ff]">Subir un documento</h2>
        <p className="mb-4 text-[13px] text-[#a6b0dc]">Sube un PDF nuevo desde tu equipo.</p>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-[16px] border-[1.5px] border-dashed border-[#2a3266] bg-[#131a40] px-6 py-10 text-center transition hover:border-[#2fd8d8]">
          <span className="mb-2 text-[28px]">⬆️</span>
          <span className="text-[14px] font-semibold text-[#c2cbf0]">
            Haz clic para elegir un PDF
          </span>
          <span className="mt-1 text-[12px] text-[#5c6699]">Solo PDF</span>
          <input type="file" accept=".pdf" onChange={onUpload} className="hidden" />
        </label>
      </section>

      {/* Elegir existente */}
      <section className="rounded-[22px] border border-[#2a3266] bg-[#0c1130] p-6">
        <h2 className="mb-1 text-[16px] font-bold text-[#eaf0ff]">Elegir de la materia</h2>
        <p className="mb-4 text-[13px] text-[#a6b0dc]">Usa un material ya subido a esta materia.</p>
        {loadingMaterials ? (
          <p className="text-[13px] text-[#5c6699]">Cargando materiales…</p>
        ) : materials && materials.length > 0 ? (
          <ul className="space-y-2.5">
            {materials.map((m) => (
              <li key={m.materialId}>
                <button
                  type="button"
                  onClick={() => onPickExisting(m)}
                  className="flex w-full items-center gap-3 rounded-[14px] border border-[#2a3266] bg-[#131a40] p-3.5 text-left transition hover:border-[#2fd8d8]/50 hover:bg-[#1a2150]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#0c1130] text-[16px]">
                    📄
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-[#eaf0ff]">
                    {m.title}
                  </span>
                  <span className="shrink-0 text-[18px] text-[#8b9bf0]">→</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-[12px] border border-dashed border-[#2a3266] px-4 py-6 text-center text-[13px] text-[#7e88bb]">
            Aún no hay materiales en esta materia. Sube uno a la izquierda.
          </p>
        )}
      </section>

      {(loadingPdf || pdfError) && (
        <div className="md:col-span-2">
          {loadingPdf && (
            <p className="rounded-xl border border-[#2a3266] bg-[#0c1130] px-4 py-3 text-sm text-[#7fe9e9]">
              Cargando documento…
            </p>
          )}
          {pdfError && (
            <p className="rounded-xl border border-[#7a3350] bg-[#3a1622] px-4 py-3 text-sm text-[#ffc2cc]">
              {pdfError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

interface QuizPreviewProps {
  quiz: Quiz;
  onGenerateAnother: () => void;
  onBack: () => void;
}

function QuizPreview({ quiz, onGenerateAnother, onBack }: QuizPreviewProps) {
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#2a7d7d] bg-[#0c2a33] p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#103026] text-[24px]">
            🎉
          </span>
          <div>
            <p className="text-[16px] font-bold text-[#eaf0ff]">¡Cuestionario generado!</p>
            <p className="text-[13px] text-[#7fe9e9]">{quiz.questions.length} preguntas</p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onGenerateAnother}
            className="rounded-[12px] border border-[#2a3266] bg-[#131a40] px-4 py-2.5 text-sm font-semibold text-[#c2cbf0] transition hover:bg-[#1a2150]"
          >
            Generar otro
          </button>
          <button
            type="button"
            onClick={onBack}
            className="rounded-[12px] bg-[linear-gradient(90deg,#2fd8d8,#8b5cf6)] px-4 py-2.5 text-sm font-bold text-[#06122b] transition hover:brightness-110"
          >
            Listo
          </button>
        </div>
      </div>

      <h2 className="mb-4 font-[var(--heading)] text-[20px] font-bold text-[#eaf0ff]">
        {quiz.quizTitle}
      </h2>

      <div className="space-y-4">
        {quiz.questions.map((question, index) => (
          <article
            key={question.questionId}
            className="rounded-[20px] border border-[#2a3266] bg-[#1a2150] p-5"
          >
            <div className="mb-3 flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-[#131a40] font-[var(--heading)] text-[13px] font-bold text-[#2fd8d8]">
                {index + 1}
              </span>
              <h3 className="text-[15.5px] font-bold leading-snug text-[#eaf0ff]">
                {question.questionText}
              </h3>
            </div>
            <ul className="mb-3 space-y-2">
              {question.options.map((option) => {
                const isCorrect = option.id === question.correctOption;
                return (
                  <li
                    key={option.id}
                    className={`flex items-center gap-2.5 rounded-[11px] border px-3 py-2 text-[13px] ${
                      isCorrect
                        ? 'border-[#2a7d7d] bg-[#0c2a33] text-[#b6f2d8]'
                        : 'border-[#2a3266] text-[#a6b0dc]'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[11px] font-bold ${
                        isCorrect ? 'bg-[#2fd8d8] text-[#06122b]' : 'bg-[#131a40] text-[#8b9bf0]'
                      }`}
                    >
                      {option.id}
                    </span>
                    {option.text}
                    {isCorrect && (
                      <span className="ml-auto text-[11px] font-bold text-[#34d9a8]">Correcta</span>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
              <span className="rounded-full bg-[#131a40] px-2.5 py-0.5 font-semibold text-[#b794f6]">
                {question.conceptualTopic}
              </span>
              {question.documentReference && (
                <span className="text-[#5c6699]">📍 {question.documentReference}</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
