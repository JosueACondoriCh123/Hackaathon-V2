import { useState } from 'react'
import LandingScreen from './screens/LandingScreen'
import LoginScreen from './screens/LoginScreen'
import StudentHome from './screens/StudentHome'
import StudentQuiz from './screens/StudentQuiz'
import StudentSubjects from './screens/StudentSubjects'
import TeacherHome from './screens/TeacherHome'
import TeacherDashboard from './screens/TeacherDashboard'
import TeacherSubjects from './screens/TeacherSubjects'
import TeacherStudents from './screens/TeacherStudents'
import TeacherMateriales from './screens/TeacherMateriales'
import TeacherCuestionarios from './screens/TeacherCuestionarios'
import JoinClass from './screens/JoinClass'
import GenerateQuiz from './screens/GenerateQuiz'
import ProfileScreen from './screens/ProfileScreen'
import TeacherGradingDashboard from './screens/TeacherGradingDashboard'
import StudentAssignmentFeedback from './screens/StudentAssignmentFeedback'
import TeacherAiAssignments from './screens/TeacherAiAssignments'
import TeacherAllQuizzes from './screens/TeacherAllQuizzes'
import TeacherCriticalConcepts from './screens/TeacherCriticalConcepts'
import { logout } from './services/api'
import type { AuthUser } from './types/auth'
import type { Materia } from './types/materia'
import type { Submission } from './types/assignment'
import logo from './assets/logo.png'

// Vista activa dentro de la sesión. 'home' es el destino tras iniciar sesión;
// desde ahí cada rol entra a sus funciones (cuestionario, analíticas, materias,
// estudiantes, generación de cuestionarios, materiales, cuestionarios por
// materia, unirse a una clase o perfil).
type View =
  | 'home'
  | 'quiz'
  | 'analytics'
  | 'subjects'
  | 'generate'
  | 'students'
  | 'profile'
  | 'materiales'
  | 'cuestionarios'
  | 'join'
  | 'teacher_grading'
  | 'student_feedback'
  | 'ai_assignments'
  | 'all_quizzes'
  | 'critical_concepts'

function App() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [view, setView] = useState<View>('home')
  // Materia en cuyo contexto se genera un cuestionario o se abre un subpanel
  // (materiales / cuestionarios). null = desde el inicio.
  const [activeMateria, setActiveMateria] = useState<Materia | null>(null)
  // Id del cuestionario que el estudiante va a rendir (viene de StudentSubjects).
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null)
  const [activeAssignmentId, setActiveAssignmentId] = useState<number | null>(null)
  const [activeAssignmentTitle, setActiveAssignmentTitle] = useState<string>('')
  const [activeSubmission, setActiveSubmission] = useState<Submission | null>(null)
  const [showLanding, setShowLanding] = useState(true)

  function openGenerate(materia: Materia | null) {
    setActiveMateria(materia)
    setView('generate')
  }

  function backFromGenerate() {
    setView(activeMateria ? 'subjects' : 'home')
  }

  function startQuiz(quizId: string) {
    setActiveQuizId(quizId)
    setView('quiz')
  }

  function openMateriales(materia: Materia) {
    setActiveMateria(materia)
    setView('materiales')
  }

  function openCuestionarios(materia: Materia) {
    setActiveMateria(materia)
    setView('cuestionarios')
  }

  function handleLogin(loggedUser: AuthUser) {
    setUser(loggedUser)
    setView('home')
    setShowLanding(false)
  }

  function handleLogout() {
    logout()
    setUser(null)
    setView('home')
    setShowLanding(true)
  }

  if (!user) {
    if (showLanding) {
      return <LandingScreen onGoToLogin={() => setShowLanding(false)} />
    }
    return <LoginScreen onLogin={handleLogin} />
  }

  const isTeacher = user.role === 'teacher'

  function renderContent() {
    if (view === 'profile') {
      return (
        <ProfileScreen user={user!} onSave={setUser} onBack={() => setView('home')} />
      )
    }
    if (isTeacher) {
      if (view === 'analytics') return <TeacherDashboard />
      if (view === 'subjects')
        return (
          <TeacherSubjects
            onCreateQuiz={(materia) => openGenerate(materia)}
            onOpenMateriales={openMateriales}
            onOpenCuestionarios={openCuestionarios}
            onOpenAiGrading={(materia) => {
              setActiveMateria(materia)
              setView('ai_assignments')
            }}
          />
        )
      if (view === 'generate')
        return <GenerateQuiz materia={activeMateria} onBack={backFromGenerate} />
      if (view === 'materiales' && activeMateria)
        return (
          <TeacherMateriales
            materia={activeMateria}
            onBack={() => setView('subjects')}
            onGenerate={(m) => openGenerate(m)}
          />
        )
      if (view === 'cuestionarios' && activeMateria)
        return (
          <TeacherCuestionarios materia={activeMateria} onBack={() => setView('subjects')} />
        )
      if (view === 'ai_assignments' && activeMateria)
        return (
          <TeacherAiAssignments
            materia={activeMateria}
            onBack={() => setView('subjects')}
            onOpenGrading={(id, title) => {
              setActiveAssignmentId(id)
              setActiveAssignmentTitle(title)
              setView('teacher_grading')
            }}
          />
        )
      if (view === 'teacher_grading' && activeAssignmentId)
        return (
          <TeacherGradingDashboard
            assignmentId={activeAssignmentId}
            assignmentTitle={activeAssignmentTitle}
            onBack={() => setView('ai_assignments')}
          />
        )
      if (view === 'students') return <TeacherStudents />
      if (view === 'all_quizzes')
        return (
          <TeacherAllQuizzes
            onBack={() => setView('home')}
            onSelectMateria={(materia) => {
              setActiveMateria(materia)
              setView('cuestionarios')
            }}
          />
        )
      if (view === 'critical_concepts')
        return <TeacherCriticalConcepts onBack={() => setView('home')} />
      return (
        <TeacherHome
          user={user!}
          onOpenAnalytics={() => setView('analytics')}
          onOpenSubjects={() => setView('subjects')}
          onOpenGenerate={() => openGenerate(null)}
          onOpenStudents={() => setView('students')}
          onOpenAllQuizzes={() => setView('all_quizzes')}
          onOpenCriticalConcepts={() => setView('critical_concepts')}
        />
      )
    }
    // ---- Estudiante ----
    if (view === 'quiz' && activeQuizId)
      return <StudentQuiz quizId={activeQuizId} />
    if (view === 'subjects')
      return (
        <StudentSubjects
          onJoinClass={() => setView('join')}
          onOpenAiFeedback={(sub, title) => {
            setActiveSubmission(sub)
            setActiveAssignmentTitle(title)
            setView('student_feedback')
          }}
        />
      )
    if (view === 'join')
      return (
        <JoinClass onBack={() => setView('subjects')} onJoined={() => setView('subjects')} />
      )
    if (view === 'student_feedback' && activeSubmission)
      return (
        <StudentAssignmentFeedback
          submission={activeSubmission}
          assignmentTitle={activeAssignmentTitle}
          onBack={() => setView('subjects')}
        />
      )
    return (
      <StudentHome
        user={user!}
        onStartQuiz={() => {
          // El Home no conoce aún un quizId concreto; usamos un centinela que
          // el mock ignora. TODO: cuando el backend esté disponible, este acceso
          // debe llevar al primer cuestionario pendiente real del estudiante.
          startQuiz('demo')
        }}
        onOpenSubjects={() => setView('subjects')}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#080c24]">
      {/* Barra de sesión */}
      <nav className="sticky top-0 z-10 flex items-center gap-3 border-b border-[#2a3266] bg-[#0c1130]/80 px-4 py-3 backdrop-blur">
        <button
          type="button"
          onClick={() => setView('home')}
          className="flex items-center gap-2 transition hover:opacity-80"
          title="Ir al inicio"
        >
          <img src={logo} alt="EduNova" className="h-7 w-auto" />
        </button>

        {view !== 'home' && (
          <button
            type="button"
            onClick={() => setView('home')}
            className="rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-[#8b9bf0] transition hover:bg-[#1a2150]"
          >
            ← Inicio
          </button>
        )}

        <button
          type="button"
          onClick={() => setView('profile')}
          title="Ver perfil"
          className="ml-auto flex items-center gap-2 rounded-lg px-2 py-1 transition hover:bg-[#1a2150]"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full font-[var(--heading)] text-[12px] font-bold text-[#06122b]"
            style={{
              background: isTeacher
                ? 'linear-gradient(140deg,#b794f6,#8b5cf6)'
                : 'linear-gradient(140deg,#2fd8d8,#8b5cf6)',
            }}
          >
            {user.name.charAt(0).toUpperCase()}
          </span>
          <span className="hidden text-sm text-[#7e88bb] sm:inline">
            <span className="font-medium capitalize text-[#c2cbf0]">{user.name}</span>{' '}
            · {isTeacher ? 'Docente' : 'Estudiante'}
          </span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[#a6b0dc] transition hover:bg-[#1a2150]"
        >
          Salir
        </button>
      </nav>

      {renderContent()}
    </div>
  )
}

export default App
