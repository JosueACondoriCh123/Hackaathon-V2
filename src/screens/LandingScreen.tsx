import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import logo from '../assets/logo.png'
import mascot from '../assets/mascot.png'
import hero from '../assets/hero.png'

interface LandingScreenProps {
  onGoToLogin: () => void
}

export default function LandingScreen({ onGoToLogin }: LandingScreenProps) {
  const [activeTab, setActiveTab] = useState<'student' | 'teacher'>('student')

  const features = [
    {
      icon: '🤖',
      title: 'Evaluaciones Inteligentes',
      desc: 'Nuestra IA analiza tus documentos de estudio o sílabos para generar cuestionarios dinámicos adaptados a tu nivel.',
    },
    {
      icon: '📊',
      title: 'Diagnóstico Conceptual',
      desc: 'No solo verás tu nota. EduNova desglosa tus respuestas por temas para mostrarte exactamente qué conceptos necesitas reforzar.',
    },
    {
      icon: '🌍',
      title: 'Acceso Bilingüe',
      desc: 'Diseñado para la inclusión, con soporte completo tanto en Español como en Aimara para acortar brechas educativas.',
    },
  ]

  const steps = [
    {
      num: '1',
      title: 'Sube tu Material',
      desc: 'Arrastra PDFs, apuntes, presentaciones o el tema que quieres aprender.',
      glow: 'group-hover:border-[#2fd8d8]/80 group-hover:shadow-[0_0_20px_rgba(47,216,216,0.3)]',
    },
    {
      num: '2',
      title: 'IA Genera el Quiz',
      desc: 'La IA extrae los conceptos clave y crea una evaluación personalizada en segundos.',
      glow: 'group-hover:border-[#8b5cf6]/80 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]',
    },
    {
      num: '3',
      title: 'Recibe tu Diagnóstico',
      desc: 'Obtén retroalimentación explicativa detallada por cada pregunta errada.',
      glow: 'group-hover:border-purple-400 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]',
    },
  ]

  // Container variants for staggered entrance
  const heroContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  }

  const heroItemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 80,
        damping: 15,
      },
    },
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring' as const,
        stiffness: 70,
        damping: 14,
      },
    },
  }

  return (
    <div className="min-h-screen bg-[#080c24] text-[#a6b0dc] font-sans selection:bg-[#2fd8d8]/30 selection:text-[#2fd8d8] overflow-x-hidden">
      {/* Background Decorative Gradients - Pulsing and breathing slowly */}
      <div className="absolute top-0 left-0 w-full overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{
            scale: [1, 1.12, 1],
            opacity: [0.15, 0.25, 0.15],
            x: [0, 20, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute top-[-25%] left-[-15%] w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(47,216,216,0.18),transparent_75%)] blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.12, 0.22, 0.12],
            x: [0, -30, 0],
            y: [0, 25, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 2,
          }}
          className="absolute top-[20%] right-[-15%] w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.14),transparent_75%)] blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.06, 0.14, 0.06],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 4,
          }}
          className="absolute top-[60%] left-[20%] w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(47,216,216,0.08),transparent_70%)] blur-3xl"
        />
      </div>

      {/* Header */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex items-center gap-3 cursor-pointer"
          whileHover={{ scale: 1.03 }}
        >
          <img src={logo} alt="EduNova" className="h-9 w-auto" />
          <span className="font-[var(--heading)] font-bold text-xl text-[#eaf0ff] tracking-tight">
            Edu<span className="bg-gradient-to-r from-[#2fd8d8] to-[#8b5cf6] bg-clip-text text-transparent">Nova</span>
          </span>
        </motion.div>
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          whileHover={{ scale: 1.05, boxShadow: '0 0 15px rgba(47,216,216,0.25)', borderColor: '#2fd8d8' }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={onGoToLogin}
          className="rounded-full bg-[#1a2150]/80 border border-[#2a3266] px-6 py-2.5 text-sm font-semibold text-[#eaf0ff] hover:bg-[#242d6c] hover:text-white transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
        >
          Iniciar Sesión
        </motion.button>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left column (Text content) */}
        <motion.div
          variants={heroContainerVariants}
          initial="hidden"
          animate="show"
          className="lg:col-span-7 space-y-8 text-center lg:text-left"
        >
          <motion.div
            variants={heroItemVariants}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#18244f] border border-[#2a3266] text-xs font-semibold text-[#2fd8d8] uppercase tracking-wider shadow-[0_4px_10px_rgba(0,0,0,0.2)]"
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
            >
              ✨
            </motion.span>{' '}
            El futuro del aprendizaje con Inteligencia Artificial
          </motion.div>
          
          <motion.h1
            variants={heroItemVariants}
            className="font-[var(--heading)] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#eaf0ff] leading-[1.15]"
          >
            Aprende de tus{' '}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-[#2fd8d8] to-[#8b5cf6] bg-clip-text text-transparent bg-shimmer animate-shimmer">
                errores
              </span>
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ delay: 1, duration: 0.8, ease: 'easeInOut' }}
                className="absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[#2fd8d8] to-[#8b5cf6] rounded-full"
              />
            </span>
            ,
            <br />
            no solo de tus aciertos.
          </motion.h1>
          
          <motion.p
            variants={heroItemVariants}
            className="text-lg text-[#8b9bf0] max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            EduNova utiliza IA de vanguardia para convertir tu material de estudio en cuestionarios dinámicos. Recibe diagnósticos detallados por concepto y domina cualquier materia paso a paso.
          </motion.p>

          {/* Action buttons */}
          <motion.div
            variants={heroItemVariants}
            className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4"
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 15px 35px rgba(139,92,246,0.45)' }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onGoToLogin}
              className="px-8 py-4 rounded-xl bg-shimmer animate-shimmer text-[#080c24] font-extrabold text-base shadow-[0_10px_30px_rgba(47,216,216,0.35)] transition-all duration-300 cursor-pointer"
            >
              Comenzar Gratis →
            </motion.button>
            <motion.a
              whileHover={{ scale: 1.05, borderColor: '#2fd8d8' }}
              whileTap={{ scale: 0.95 }}
              href="#como-funciona"
              className="px-8 py-4 rounded-xl bg-[#131a40]/60 border border-[#2a3266] text-[#eaf0ff] font-semibold text-base hover:bg-[#1a2150] transition-all duration-300 flex items-center justify-center gap-2"
            >
              Saber más
            </motion.a>
          </motion.div>

          {/* Stats count with spring load */}
          <motion.div
            variants={heroItemVariants}
            className="pt-6 flex items-center justify-center lg:justify-start gap-8 border-t border-[#2a3266]/40 max-w-md mx-auto lg:mx-0"
          >
            <motion.div whileHover={{ y: -5 }} className="cursor-default">
              <p className="text-3xl font-bold text-[#eaf0ff] font-[var(--heading)] bg-gradient-to-r from-[#2fd8d8] to-purple-400 bg-clip-text text-transparent">43+</p>
              <p className="text-xs text-[#5c6699] uppercase tracking-wider font-semibold">Instituciones Seeded</p>
            </motion.div>
            <div className="w-px h-10 bg-[#2a3266]/40" />
            <motion.div whileHover={{ y: -5 }} className="cursor-default">
              <p className="text-3xl font-bold text-[#eaf0ff] font-[var(--heading)] bg-gradient-to-r from-[#2fd8d8] to-purple-400 bg-clip-text text-transparent">98%</p>
              <p className="text-xs text-[#5c6699] uppercase tracking-wider font-semibold">Precisión Diagnóstica</p>
            </motion.div>
            <div className="w-px h-10 bg-[#2a3266]/40" />
            <motion.div whileHover={{ y: -5 }} className="cursor-default">
              <p className="text-3xl font-bold text-[#eaf0ff] font-[var(--heading)] bg-gradient-to-r from-[#2fd8d8] to-purple-400 bg-clip-text text-transparent">100%</p>
              <p className="text-xs text-[#5c6699] uppercase tracking-wider font-semibold">Mock-Ready</p>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Right column (Mascot Illustration floating with Framer Motion) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.3, type: 'spring' }}
          className="lg:col-span-5 flex justify-center relative"
        >
          {/* Pulsing background glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#2fd8d8]/15 to-[#8b5cf6]/15 rounded-3xl blur-3xl scale-95" />
          
          <motion.div
            whileHover={{ y: -5, boxShadow: '0 30px 60px rgba(47, 216, 216, 0.15)' }}
            className="relative bg-[#0c1130]/90 border border-[#2a3266] rounded-3xl p-8 shadow-[0_30px_70px_rgba(0,0,0,0.6)] hover:border-[#2fd8d8]/40 transition-all duration-500 max-w-md w-full"
          >
            {/* Mock Window bar */}
            <div className="flex items-center gap-2 border-b border-[#2a3266]/40 pb-4 mb-8">
              <span className="w-3 h-3 rounded-full bg-red-500/80 cursor-pointer" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/80 cursor-pointer" />
              <span className="w-3 h-3 rounded-full bg-green-500/80 cursor-pointer" />
              <span className="ml-2 text-xs font-semibold text-[#5c6699] select-none">edunova_mascot.app</span>
            </div>
            
            <div className="flex flex-col items-center py-6">
              {/* Mascot floats smoothly using Framer Motion y-cycle */}
              <motion.img
                animate={{
                  y: [0, -12, 0],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                src={mascot}
                alt="EduNova Mascot"
                className="h-48 w-auto [filter:drop-shadow(0_12px_28px_rgba(47,216,216,0.35))]"
              />
              
              {/* Speech bubble triggers with pop-in spring */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.9, type: 'spring', stiffness: 100, damping: 12 }}
                whileHover={{ scale: 1.04 }}
                className="mt-8 bg-[#18244f] border border-[#2fd8d8]/30 rounded-2xl p-5 text-center max-w-xs relative shadow-lg cursor-default"
              >
                <div className="absolute top-[-8px] left-[50%] translate-x-[-50%] border-8 border-transparent border-b-[#18244f]" />
                <p className="text-sm font-semibold text-[#eaf0ff] leading-relaxed">
                  "¡Hola! Sube tus apuntes y juntos descubriremos qué conceptos dominas y cuáles podemos reforzar."
                </p>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section - Staggered scroll animation */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-[#2a3266]/30">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16 space-y-4"
        >
          <p className="text-xs font-bold text-[#2fd8d8] uppercase tracking-widest">¿Por qué EduNova?</p>
          <h2 className="font-[var(--heading)] text-3xl sm:text-4xl font-bold text-[#eaf0ff] tracking-tight">
            Características diseñadas para un aprendizaje real
          </h2>
          <p className="text-base text-[#8b9bf0]">
            Ayudamos a los estudiantes a repasar de forma inteligente y a los docentes a identificar áreas críticas al instante.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-50px' }}
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.2,
              },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {features.map((feat, idx) => (
            <motion.div
              variants={cardVariants}
              whileHover={{
                y: -8,
                scale: 1.02,
                borderColor: 'rgba(47, 216, 216, 0.6)',
                boxShadow: '0 20px 40px rgba(47, 216, 216, 0.08)',
              }}
              key={idx}
              className="bg-[#0c1130]/60 border border-[#2a3266] rounded-2xl p-8 hover:bg-[#131a40] transition-colors duration-300 group cursor-default"
            >
              <motion.div
                whileHover={{ rotate: 15, scale: 1.1 }}
                className="text-4xl mb-6 bg-[#18244f] w-16 h-16 rounded-xl flex items-center justify-center border border-[#2a3266]/60 group-hover:border-[#2fd8d8]/40 group-hover:shadow-[0_0_15px_rgba(47,216,216,0.15)] transition-all duration-300"
              >
                {feat.icon}
              </motion.div>
              <h3 className="font-[var(--heading)] font-bold text-xl text-[#eaf0ff] mb-3 group-hover:text-[#2fd8d8] transition-colors duration-300">
                {feat.title}
              </h3>
              <p className="text-sm text-[#8b9bf0] leading-relaxed group-hover:text-[#a6b0dc] transition-colors duration-300">
                {feat.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* How it Works Section - Sequential loading steps */}
      <section id="como-funciona" className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-[#2a3266]/30">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-20 space-y-4"
        >
          <p className="text-xs font-bold text-[#8b5cf6] uppercase tracking-widest">El Proceso</p>
          <h2 className="font-[var(--heading)] text-3xl sm:text-4xl font-bold text-[#eaf0ff] tracking-tight">
            ¿Cómo funciona EduNova?
          </h2>
          <p className="text-base text-[#8b9bf0]">
            Simplificamos el ciclo de estudio en tres sencillos pasos impulsados por Inteligencia Artificial.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          {/* Connector Line (Desktop) with running shimmer pulse */}
          <div className="hidden md:block absolute top-[50px] left-[15%] right-[15%] h-[2.5px] bg-[#1a2150] z-0 overflow-hidden rounded-full">
            <div className="h-full bg-gradient-to-r from-[#2fd8d8] via-[#8b5cf6] to-[#2fd8d8] animate-shimmer" style={{ backgroundSize: '200% auto', animationDuration: '4s' }} />
          </div>
          
          {steps.map((step, idx) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: idx * 0.2, type: 'spring' as const }}
              key={idx}
              className="relative z-10 flex flex-col items-center text-center space-y-5 group cursor-default"
            >
              {/* Step Circle with glowing animations on hover */}
              <motion.div
                whileHover={{ scale: 1.1, rotate: 360 }}
                transition={{ type: 'spring' as const, stiffness: 100, damping: 10 }}
                className={`w-24 h-24 rounded-full bg-[#0c1130] border-2 border-[#2a3266] flex items-center justify-center font-[var(--heading)] text-3xl font-bold text-[#eaf0ff] shadow-xl ${step.glow}`}
              >
                <span className="bg-gradient-to-br from-[#2fd8d8] to-[#8b5cf6] bg-clip-text text-transparent">
                  {step.num}
                </span>
              </motion.div>
              <h3 className="font-[var(--heading)] font-bold text-xl text-[#eaf0ff] group-hover:text-[#2fd8d8] transition-colors duration-300">
                {step.title}
              </h3>
              <p className="text-sm text-[#8b9bf0] group-hover:text-[#a6b0dc] max-w-xs leading-relaxed transition-colors duration-300">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Roles Section - Smooth AnimatePresence sliding tab content */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-[#2a3266]/30 bg-gradient-animate animate-pulse-slow rounded-[32px] overflow-hidden" style={{ animationDuration: '15s' }}>
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
          <p className="text-xs font-bold text-[#2fd8d8] uppercase tracking-widest">Experiencia Personalizada</p>
          <h2 className="font-[var(--heading)] text-3xl sm:text-4xl font-bold text-[#eaf0ff] tracking-tight">
            Una plataforma, dos experiencias únicas
          </h2>
          
          {/* Tab Selector Buttons */}
          <div className="flex justify-center mt-8">
            <div className="inline-flex rounded-full bg-[#080c24] border border-[#2a3266] p-1.5 shadow-[0_8px_20px_rgba(0,0,0,0.4)]">
              <button
                type="button"
                onClick={() => setActiveTab('student')}
                className={`px-8 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'student'
                    ? 'bg-gradient-to-r from-[#2fd8d8]/90 to-[#1a2150] text-[#eaf0ff] shadow-lg scale-105'
                    : 'text-[#8b9bf0] hover:text-[#eaf0ff] hover:scale-102'
                }`}
              >
                <span>🎓</span> Estudiantes
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('teacher')}
                className={`px-8 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                  activeTab === 'teacher'
                    ? 'bg-gradient-to-r from-[#8b5cf6]/90 to-[#1a2150] text-[#eaf0ff] shadow-lg scale-105'
                    : 'text-[#8b9bf0] hover:text-[#eaf0ff] hover:scale-102'
                }`}
              >
                <span>🧑‍🏫</span> Docentes
              </button>
            </div>
          </div>
        </div>

        {/* Tab Content Box with active transition effects */}
        <div className="max-w-5xl mx-auto overflow-hidden min-h-[360px] flex items-center">
          <AnimatePresence mode="wait">
            {activeTab === 'student' ? (
              <motion.div
                key="student-tab"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.4, type: 'tween' as const }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full"
              >
                <div className="lg:col-span-6 space-y-6 text-left">
                  <h3 className="font-[var(--heading)] font-bold text-2xl sm:text-3xl text-[#eaf0ff] leading-tight">
                    Aprende a tu propio ritmo con retroalimentación inmediata
                  </h3>
                  <p className="text-base text-[#8b9bf0] leading-relaxed">
                    ¿Te cuesta entender por qué fallaste en una pregunta de tu examen? EduNova te ayuda a identificar tus debilidades conceptuales al momento.
                  </p>
                  <ul className="space-y-4 text-sm text-[#a6b0dc]">
                    <motion.li whileHover={{ x: 5 }} className="flex items-center gap-3 cursor-default">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2fd8d8]/20 text-[#2fd8d8] text-[12px] font-bold">✓</span>
                      Autoevaluaciones personalizadas a partir de tus notas de clase.
                    </motion.li>
                    <motion.li whileHover={{ x: 5 }} className="flex items-center gap-3 cursor-default">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2fd8d8]/20 text-[#2fd8d8] text-[12px] font-bold">✓</span>
                      Explicaciones detalladas de qué fallaste y por qué.
                    </motion.li>
                    <motion.li whileHover={{ x: 5 }} className="flex items-center gap-3 cursor-default">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2fd8d8]/20 text-[#2fd8d8] text-[12px] font-bold">✓</span>
                      Historial de progreso para ver tu evolución a lo largo del curso.
                    </motion.li>
                  </ul>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={onGoToLogin}
                    className="px-6 py-3.5 rounded-xl bg-[#2fd8d8] text-[#080c24] font-extrabold text-sm shadow-[0_6px_20px_rgba(47,216,216,0.3)] transition-all duration-300 cursor-pointer"
                  >
                    Registrarse como Estudiante
                  </motion.button>
                </div>
                <div className="lg:col-span-6 flex justify-center">
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    className="relative overflow-hidden rounded-2xl border border-[#2a3266]/70 shadow-2xl"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0c1130] via-transparent to-transparent opacity-40" />
                    <img
                      src={hero}
                      alt="Student interface mockup"
                      className="max-w-full h-auto max-h-[320px] object-cover [filter:brightness(0.95)]"
                    />
                  </motion.div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="teacher-tab"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.4, type: 'tween' as const }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full"
              >
                <div className="lg:col-span-6 space-y-6 text-left">
                  <h3 className="font-[var(--heading)] font-bold text-2xl sm:text-3xl text-[#eaf0ff] leading-tight">
                    Crea cuestionarios en segundos y detecta vacíos de aprendizaje
                  </h3>
                  <p className="text-base text-[#8b9bf0] leading-relaxed">
                    Automatiza el proceso de evaluación y obtén analíticas en tiempo real sobre qué conceptos específicos no están quedando claros en el aula de clases.
                  </p>
                  <ul className="space-y-4 text-sm text-[#a6b0dc]">
                    <motion.li whileHover={{ x: 5 }} className="flex items-center gap-3 cursor-default">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8b5cf6]/20 text-[#8b5cf6] text-[12px] font-bold">✓</span>
                      Generación de quices con IA a partir de sílabos o lecturas subidas.
                    </motion.li>
                    <motion.li whileHover={{ x: 5 }} className="flex items-center gap-3 cursor-default">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8b5cf6]/20 text-[#8b5cf6] text-[12px] font-bold">✓</span>
                      Panel de analíticas agregadas por concepto con alertas de criticidad.
                    </motion.li>
                    <motion.li whileHover={{ x: 5 }} className="flex items-center gap-3 cursor-default">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8b5cf6]/20 text-[#8b5cf6] text-[12px] font-bold">✓</span>
                      Gestión intuitiva de materias y estudiantes por aula.
                    </motion.li>
                  </ul>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={onGoToLogin}
                    className="px-6 py-3.5 rounded-xl bg-[#8b5cf6] text-[#eaf0ff] font-extrabold text-sm shadow-[0_6px_20px_rgba(139,92,246,0.3)] transition-all duration-300 cursor-pointer"
                  >
                    Registrarse como Docente
                  </motion.button>
                </div>
                <div className="lg:col-span-6 flex justify-center w-full">
                  {/* Visual Representation of Analytics with glowing items */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="w-full bg-[#0c1130] border border-[#2a3266] rounded-2xl p-6 shadow-2xl space-y-5 text-left"
                  >
                    <div className="flex items-center justify-between border-b border-[#2a3266]/40 pb-3">
                      <span className="font-bold text-sm text-[#eaf0ff]">Temas más fallados - Base de Datos</span>
                      <span className="text-xs text-red-400 font-bold px-2.5 py-1 rounded-full bg-red-400/10 border border-red-500/20 animate-pulse">Crítico</span>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-xs font-semibold mb-1.5">
                          <span className="text-[#a6b0dc]">Normalización (3FN)</span>
                          <span className="text-red-400 font-bold">74% de error</span>
                        </div>
                        <div className="w-full h-2.5 bg-[#1a2150] rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '74%' }}
                            transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                            className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full"
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-semibold mb-1.5">
                          <span className="text-[#a6b0dc]">Álgebra Relacional</span>
                          <span className="text-yellow-400 font-bold">48% de error</span>
                        </div>
                        <div className="w-full h-2.5 bg-[#1a2150] rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '48%' }}
                            transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                            className="h-full bg-gradient-to-r from-yellow-500 to-yellow-300 rounded-full"
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-semibold mb-1.5">
                          <span className="text-[#a6b0dc]">Claves Foráneas</span>
                          <span className="text-green-400 font-bold">18% de error</span>
                        </div>
                        <div className="w-full h-2.5 bg-[#1a2150] rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '18%' }}
                            transition={{ duration: 1, ease: 'easeOut', delay: 0.4 }}
                            className="h-full bg-gradient-to-r from-green-500 to-green-300 rounded-full"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Footer CTA Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-28 text-center space-y-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(139,92,246,0.1),transparent_70%)] pointer-events-none blur-3xl scale-75" />
        
        <motion.h2
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="font-[var(--heading)] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#eaf0ff] tracking-tight leading-[1.2]"
        >
          Empieza a transformar tu educación hoy
        </motion.h2>
        <p className="text-lg text-[#8b9bf0] max-w-xl mx-auto leading-relaxed">
          Ya seas un estudiante preparándote para tus exámenes o un docente queriendo optimizar tu enseñanza, EduNova tiene las herramientas que necesitas.
        </p>
        
        <div className="pt-4">
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 20px 45px rgba(139,92,246,0.5)' }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onGoToLogin}
            className="px-10 py-5 rounded-2xl bg-shimmer animate-shimmer text-[#080c24] font-extrabold text-xl transition-all duration-300 cursor-pointer"
          >
            Crear mi Cuenta Gratis
          </motion.button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#2a3266]/30 bg-[#060a1f] py-14 text-center text-sm text-[#5c6699] space-y-6">
        <div className="flex items-center justify-center gap-3">
          <img src={logo} alt="EduNova" className="h-6 w-auto" />
          <span className="font-[var(--heading)] font-semibold text-[#eaf0ff] text-lg">
            Edu<span className="text-[#2fd8d8]">Nova</span>
          </span>
        </div>
        <p className="max-w-md mx-auto leading-relaxed">
          © 2026 EduNova. Hecho con ❤️ e Inteligencia Artificial para el futuro del aprendizaje.
        </p>
      </footer>
    </div>
  )
}
