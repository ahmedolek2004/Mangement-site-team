import { Navigate, Route, Routes } from 'react-router-dom'
import { Check, CircleHelp, LockKeyhole, Sparkles } from 'lucide-react'
import { hasSupabaseConfig } from './lib/supabase.js'
import { useAuth } from './context/AuthContext.jsx'
import AppShell from './components/AppShell.jsx'
import AuthPages, { LandingPage } from './pages/AuthPages.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import TasksPage from './pages/TasksPage.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'
import TeamPage from './pages/TeamPage.jsx'

function SetupRequired() {
  return (
    <main className="setup-screen">
      <div className="setup-card">
        <div className="brand-mark"><Sparkles size={20} /></div>
        <span className="eyebrow">ONE LAST CONNECTION</span>
        <h1>Connect your workspace.</h1>
        <p className="muted">The React app is ready. Add your Supabase project keys to a local <code>.env</code> file to connect sign-in and workspace data.</p>
        <pre>VITE_SUPABASE_URL=https://your-project.supabase.co<br />VITE_SUPABASE_ANON_KEY=your-publishable-key</pre>
        <div className="setup-note"><LockKeyhole size={17} /><span>Use the publishable key in the browser. Never put a secret or service-role key in a <code>VITE_</code> variable.</span></div>
        <div className="setup-note"><CircleHelp size={17} /><span>Run <code>supabase/schema.sql</code> in the SQL Editor before signing in.</span></div>
        <div className="setup-note"><Check size={17} /><span>After creating your first account, promote it to admin using the final SQL snippet in that file.</span></div>
      </div>
    </main>
  )
}

function ProtectedApp() {
  const { user, profile, loading, profileError } = useAuth()
  if (loading) return <div className="loading-screen"><span className="spinner" />Loading your workspace</div>
  if (!user) return <Navigate to="/login" replace />
  if (profileError) return <main className="center-state"><h1>We couldn’t load your profile.</h1><p>{profileError}</p><p>Check that <code>supabase/schema.sql</code> has been run and profile access policies are enabled.</p></main>
  if (!profile) return <main className="center-state"><span className="spinner" /><h1>Setting up your profile…</h1></main>
  if (profile.approval_status !== 'approved') return <AuthPages.Pending profile={profile} />

  return (
    <AppShell>
      <Routes>
        <Route index element={<DashboardPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="team" element={profile.role === 'admin' ? <TeamPage /> : <Navigate to="/app" replace />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </AppShell>
  )
}

export default function App() {
  if (!hasSupabaseConfig) return <SetupRequired />
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPages mode="login" />} />
      <Route path="/request-access" element={<AuthPages mode="request" />} />
      <Route path="/forgot-password" element={<AuthPages mode="forgot" />} />
      <Route path="/reset-password" element={<AuthPages mode="reset" />} />
      <Route path="/app/*" element={<ProtectedApp />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
