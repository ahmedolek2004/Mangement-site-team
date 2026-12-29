import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, CircleHelp, LockKeyhole, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import { useAuth } from '../context/AuthContext.jsx'

export function LandingPage() {
  const { user, profile, loading } = useAuth()
  if (!loading && user && profile) return <Navigate to="/app" replace />
  return (
    <main className="landing-page">
      <nav className="landing-nav wrap">
        <Link className="brand" to="/"><span className="brand-mark"><Sparkles size={18} /></span><span>plan b<span className="brand-dot">.</span></span></Link>
        <div className="landing-nav-actions"><Link to="/login" className="text-link">Sign in</Link><Link to="/request-access" className="button button-dark button-small">Join the team <ArrowRight size={15} /></Link></div>
      </nav>
      <section className="hero wrap">
        <div className="hero-copy">
          <span className="eyebrow"><span className="live-dot" /> TEAMWORK, WITH A CLEAR NEXT STEP</span>
          <h1>Good work moves<br />when everyone<br /><em>moves together.</em></h1>
          <p>One calm place to see what matters, who owns it, and what happens next. Built for the people behind Plan B Team.</p>
          <div className="hero-actions"><Link className="button button-primary" to="/request-access">Request to join <ArrowRight size={17} /></Link><Link className="button button-quiet" to="/login">I’m already a member</Link></div>
          <div className="hero-footnote"><LockKeyhole size={14} /> Private workspace · Access approved by an admin</div>
        </div>
        <div className="hero-art" aria-label="A preview of the team task board">
          <div className="art-glow" />
          <div className="mini-window">
            <div className="mini-top"><span className="mini-dot red" /><span className="mini-dot yellow" /><span className="mini-dot green" /><span className="mini-top-label">This week</span><span className="mini-top-date">TEAM VIEW</span></div>
            <div className="mini-heading"><div><span className="eyebrow">MONDAY, OCTOBER 14</span><h3>A good week starts here.</h3></div><span className="mini-avatar">PB</span></div>
            <div className="mini-progress"><div className="mini-progress-label"><span>Team momentum</span><strong>68%</strong></div><div className="progress-track"><span style={{ width: '68%' }} /></div></div>
            <div className="mini-task-list">
              <div className="mini-task"><span className="check-ring done"><CheckCircle2 size={15} /></span><span>Map the onboarding journey</span><span className="mini-tag tag-green">DONE</span></div>
              <div className="mini-task"><span className="check-ring active" /><span>Share the new campaign brief</span><span className="mini-tag tag-blue">TODAY</span></div>
              <div className="mini-task"><span className="check-ring" /><span>Review sprint priorities</span><span className="mini-tag tag-grey">THU</span></div>
            </div>
            <div className="mini-bottom"><span className="avatar-stack"><i>AM</i><i>JL</i><i>RK</i><b>+4</b></span><span>7 teammates, one shared plan</span></div>
          </div>
          <div className="floating-note"><span className="note-icon"><CheckCircle2 size={17} /></span><span><strong>Small steps add up</strong><small>4 tasks moved forward today</small></span></div>
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        </div>
      </section>
      <section className="landing-bottom wrap"><span>LESS CHASING. MORE MAKING.</span><div><i /> Clear ownership <i /> Useful updates <i /> Work that moves</div></section>
    </main>
  )
}

export default function AuthPages({ mode = 'login' }) {
  const isRequest = mode === 'request'
  const isForgot = mode === 'forgot'
  const isReset = mode === 'reset'
  const { user, profile, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '', message: '' })
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  if (!loading && user && profile && !isReset) return <Navigate to="/app" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setBusy(true)
    try {
      if (isForgot) {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(form.email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (authError) throw authError
        setSuccess('If an account exists for that email, a password reset link is on its way. Check your inbox and spam folder.')
        setForm({ fullName: '', email: '', password: '', confirmPassword: '', message: '' })
      } else if (isReset) {
        if (form.password !== form.confirmPassword) throw new Error('The two passwords do not match.')
        if (!user) throw new Error('This reset link has expired or is invalid. Request a new one and try again.')
        const { error: authError } = await supabase.auth.updateUser({ password: form.password })
        if (authError) throw authError
        await supabase.auth.signOut()
        setSuccess('Your password has been updated. You can now sign in with your new password.')
        setForm({ fullName: '', email: '', password: '', confirmPassword: '', message: '' })
      } else if (isRequest) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: { full_name: form.fullName.trim(), join_message: form.message.trim() },
          },
        })
        if (authError) throw authError
        if (data.session) {
          setSuccess('Your request is in. You can sign in once an admin approves your account.')
          await supabase.auth.signOut()
        } else {
          setSuccess('Your request is in. Check your inbox to confirm your email, then wait for an admin to approve access.')
        }
        setForm({ fullName: '', email: '', password: '', confirmPassword: '', message: '' })
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.password })
        if (authError) throw authError
        navigate('/app')
      }
    } catch (submitError) {
      setError(submitError.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleResendConfirmation = async () => {
    setError('')
    setSuccess('')
    setResending(true)
    try {
      const { error: authError } = await supabase.auth.resend({
        type: 'signup',
        email: form.email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/login` },
      })
      if (authError) throw authError
      setSuccess('A new confirmation link is on its way. Check your inbox and spam folder, then sign in again.')
    } catch (resendError) {
      setError(resendError.message || 'Could not resend the confirmation email. Please try again.')
    } finally {
      setResending(false)
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand auth-brand" to="/"><span className="brand-mark"><Sparkles size={18} /></span><span>plan b<span className="brand-dot">.</span></span></Link>
      <div className="auth-card">
        <span className="eyebrow">PLAN B TEAM WORKSPACE</span>
        <h1>{isRequest ? 'A good team starts with a hello.' : isForgot ? 'Forgot your password?' : isReset ? 'Choose a new password.' : 'Welcome back.'}</h1>
        <p className="muted">{isRequest ? 'Tell us a little about yourself. A team admin will review your request.' : isForgot ? 'Enter your account email and we will send you a secure reset link.' : isReset ? 'Use at least 8 characters. You will sign in again with the new password.' : 'Sign in to pick up where your team left off.'}</p>
        <form onSubmit={handleSubmit} className="form-stack">
          {isRequest && <label>Your name<input autoComplete="name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="e.g. Alex Morgan" required maxLength={80} /></label>}
          {!isReset && <label>Work email<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" required /></label>}
          {!isForgot && <label>{isReset ? 'New password' : 'Password'}<input type="password" autoComplete={isRequest || isReset ? 'new-password' : 'current-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" required minLength={8} /></label>}
          {isReset && <label>Confirm new password<input type="password" autoComplete="new-password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat your new password" required minLength={8} /></label>}
          {isRequest && <label>What will you be working on? <span className="optional">Optional</span><textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="A sentence or two for the team admin" rows={3} maxLength={500} /></label>}
          {error && <div className="form-message error-message">{error}</div>}
          {error.toLowerCase().includes('email not confirmed') && <button className="button button-quiet button-full" type="button" onClick={handleResendConfirmation} disabled={resending || !form.email.trim()}>{resending ? 'Sending…' : 'Resend confirmation email'}</button>}
          {success && <div className="form-message success-message">{success}</div>}
          <button className="button button-primary button-full" type="submit" disabled={busy}>{busy ? 'One moment…' : isRequest ? 'Send join request' : isForgot ? 'Send reset link' : isReset ? 'Update password' : 'Sign in'} <ArrowRight size={16} /></button>
        </form>
        <div className="auth-switch">{isRequest || isForgot || isReset ? <>Remembered it? <Link to="/login">Sign in</Link></> : <>New to Plan B Team? <Link to="/request-access">Request access</Link> · <Link to="/forgot-password">Forgot password?</Link></>}</div>
        <div className="auth-security"><LockKeyhole size={14} /> Your workspace is private and admin-approved.</div>
      </div>
      <div className="auth-help"><CircleHelp size={14} /> Need help? Contact your team administrator.</div>
    </main>
  )
}

AuthPages.Pending = function Pending({ profile }) {
  const { signOut } = useAuth()
  const [busy, setBusy] = useState(false)
  const handleSignOut = async () => {
    setBusy(true)
    await signOut()
    setBusy(false)
  }
  const rejected = profile.approval_status === 'rejected'
  return (
    <main className="pending-screen">
      <div className="pending-card">
        <div className={`pending-icon ${rejected ? 'is-rejected' : ''}`}>{rejected ? <CircleHelp size={26} /> : <CheckCircle2 size={26} />}</div>
        <span className="eyebrow">PLAN B TEAM</span>
        <h1>{rejected ? 'We couldn’t approve this request.' : 'You’re on the list.'}</h1>
        <p className="muted">{rejected ? 'Please contact the team administrator if you think this is a mistake.' : `Thanks${profile.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}. An admin will review your request. We’ll let you know when your workspace is ready.`}</p>
        {profile.join_message && <blockquote>“{profile.join_message}”</blockquote>}
        <button className="button button-quiet button-full" onClick={handleSignOut} disabled={busy}>{busy ? 'Signing out…' : 'Sign out'}</button>
      </div>
    </main>
  )
}
