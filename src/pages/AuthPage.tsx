import { useEffect, useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, Loader2, Shield, ShieldCheck, ArrowLeft, ArrowRight, CircleCheck, KeyRound, Check, ArrowUpRight } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { ColorPaletteControl } from '@/components/ColorPaletteControl';
import { UsernameField } from '@/components/UsernameField';
import {validUsername} from '@/lib/username';
import './AuthPage.css';

export function AuthPage({ onBack }: { onBack?: () => void }) {
  const { signIn, signUp } = useAuth();
  const [initialInvite]=useState(()=>window.location.hash.match(/^#invite=(review_[a-f0-9]{48})$/)?.[1]||'');
  const [mode, setMode] = useState<'signin' | 'signup' | 'recover'>(initialInvite?'signup':'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username,setUsername] = useState('');
  const [inviteCode, setInviteCode] = useState(initialInvite);
  // Keep the one-time invitation out of referrers and the subsequent URL.
  useEffect(()=>{if(initialInvite&&window.location.hash.startsWith('#invite='))window.history.replaceState(null,'',window.location.pathname+window.location.search);},[initialInvite]);
  const [recoveryCode,setRecoveryCode]=useState('');
  const [confirmPassword,setConfirmPassword]=useState('');
  const [success,setSuccess]=useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess('');
    setLoading(true);

    if(mode==='recover'){
      try {
        if(password.length<12 || password!==confirmPassword)throw Error('Use a matching new password of at least 12 characters.');
        const res=await fetch('/api/auth/recover',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:email.trim(),code:recoveryCode.trim(),password})});
        const data=await res.json() as {error?:string;message?:string};
        if(!res.ok)throw Error(data.error || 'Recovery failed.');
        setSuccess('Password recovered. You can now sign in with the new password.');
        setRecoveryCode('');setPassword('');setConfirmPassword('');
      }catch(e){setError(e instanceof Error?e.message:'Recovery failed.');}
      finally{setLoading(false);}
      return;
    }
    if (mode === 'signup') {
      if (!displayName.trim()) {
        setError('Please enter your display name.');
        setLoading(false);
        return;
      }
      if(!validUsername(username)){
        setError('Choose a username of 3–32 lowercase letters, numbers or underscores.');
        setLoading(false);
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        setLoading(false);
        return;
      }
      const { error } = await signUp(email.trim(), password, displayName.trim(), inviteCode.trim(), username.trim().toLowerCase());
      if (error) {
        setError(error);
      } else {
        setSuccess('Registration submitted. If email confirmation is required, follow the instructions sent to your inbox.');
        setPassword('');
        setInviteCode('');
      }
      setLoading(false);
    } else {
      const { error } = await signIn(email.trim(), password);
      if (error) {
        setError(error);
        setLoading(false);
      }
    }
  };


  const changeMode = (next: 'signin' | 'signup' | 'recover') => {
    if (loading || next === mode) return;
    setMode(next);
    setError(null);
    setSuccess('');
    setPassword('');
    setConfirmPassword('');
    setRecoveryCode('');
    setShowPassword(false);
  };
  const copy = mode === 'signin'
    ? { eyebrow: 'WELCOME BACK / 01', headline: 'Continue your process.', description: 'Your plans, executions, and reflections are ready where you left them.' }
    : mode === 'signup'
    ? { eyebrow: 'NEW WORKSPACE / 02', headline: 'Build your trading record.', description: 'Join a private space built around the decisions behind every trade.' }
    : { eyebrow: 'ACCOUNT RECOVERY / 03', headline: 'Restore your access.', description: 'Enter the one-time recovery code supplied by your workspace administrator.' };
  const passwordMin = mode === 'recover' ? 12 : 8;

  return (
    <main className="ym-auth-v2">
      <aside className="ym-auth-v2-stage" aria-label="Introducing YoungMoney FX">
        <div className="ym-auth-v2-stage-header">
          <span className="ym-auth-v2-wordmark"><BrandLogo /><span><b>YOUNGMONEY</b><small>FX / TRADING JOURNAL</small></span></span>
          <span className="ym-auth-v2-stage-badge">PRIVATE WORKSPACE <span aria-hidden="true">●</span></span>
        </div>
        <div className="ym-auth-v2-stage-body">
          <span className="ym-auth-v2-eyebrow"><i aria-hidden="true" /> THE WORK BEHIND THE TRADE</span>
          <h1>Process is <em>your edge.</em></h1>
          <p>One connected space to define a trade, preserve what happened, and turn experience into a better next decision.</p>
          <div className="ym-auth-v2-study">
            <div className="ym-auth-v2-study-head"><span><i aria-hidden="true"/> DECISION / 001</span><span>ILLUSTRATIVE EXAMPLE</span></div>
            <div className="ym-auth-v2-study-chart" aria-hidden="true">
              <svg viewBox="0 0 520 180" preserveAspectRatio="none" fill="none">
                <path d="M0 45H520M0 90H520M0 135H520M75 0V180M170 0V180M265 0V180M360 0V180M455 0V180" stroke="currentColor" strokeOpacity=".11" />
                <path d="M12 141L48 131L81 140L125 108L170 121L207 87L250 99L285 78L326 92L373 56L404 65L446 31L492 42L510 27" stroke="var(--ym-chart-accent, #fa274e)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
                <path d="M12 141L48 131L81 140L125 108L170 121L207 87L250 99L285 78L326 92L373 56L404 65L446 31L492 42L510 27V180H12Z" fill="var(--ym-chart-accent, #fa274e)" fillOpacity=".06"/>
                <path d="M12 45H510" stroke="#9cdcc4" strokeWidth="1" strokeDasharray="5 6"/>
                <circle cx="510" cy="27" r="5" fill="var(--ym-chart-accent, #fa274e)"/>
              </svg>
              <div><span>PLAN</span><span>CAPTURE</span><span>REVIEW</span></div>
            </div>
            <div className="ym-auth-v2-study-steps">
              <div><span>01 / INTENTION</span><strong>Define the idea.</strong></div>
              <div><span>02 / EVIDENCE</span><strong>Preserve the facts.</strong></div>
              <div><span>03 / REFLECTION</span><strong>Refine the process.</strong></div>
            </div>
          </div>
        </div>
        <footer className="ym-auth-v2-stage-footer">
          <span><ShieldCheck size={15} aria-hidden="true"/> Your records are private to your account.</span>
          <span>PROCESS <i aria-hidden="true">↗</i> PRECISION <i aria-hidden="true">↗</i> GROWTH</span>
        </footer>
      </aside>

      <section className="ym-auth-v2-form-side" aria-labelledby="ym-auth-title">
        <div className="ym-auth-v2-toolbar">
          {onBack ? <button type="button" onClick={onBack} className="ym-auth-v2-back"><ArrowLeft size={16} /> Back to YM-FX</button> : <span>YM-FX / MEMBER ACCESS</span>}
          <ColorPaletteControl compact />
        </div>
        <div className="ym-auth-v2-form-shell">
          <div className="ym-auth-v2-mobile-brand"><BrandLogo /><b>YOUNGMONEY <span>FX</span></b></div>
          <div className="ym-auth-v2-heading">
            <span>{copy.eyebrow}</span>
            <h2 id="ym-auth-title">{copy.headline}</h2>
            <p>{copy.description}</p>
          </div>
          {mode !== 'recover' && <div className="ym-auth-v2-modes" aria-label="Account access">
            <button type="button" className={mode === 'signin' ? 'is-active' : ''} aria-pressed={mode === 'signin'} onClick={() => changeMode('signin')}>Sign in</button>
            <button type="button" className={mode === 'signup' ? 'is-active' : ''} aria-pressed={mode === 'signup'} onClick={() => changeMode('signup')}>Create account</button>
          </div>}
          <form className="ym-auth-v2-fields" onSubmit={handleSubmit}>
            {mode === 'signup' && <>
              <label htmlFor="ym-auth-display" className="ym-auth-v2-field">Display name
                <span className="ym-auth-v2-field-inner"><User size={17} aria-hidden="true" /><input id="ym-auth-display" type="text" placeholder="Name shown in your journal" value={displayName} onChange={e => setDisplayName(e.target.value)} autoComplete="name" required maxLength={100}/></span>
              </label>
              <UsernameField id="signup-username" value={username} onChange={setUsername} label="Unique username" />
              <label htmlFor="ym-auth-invite" className="ym-auth-v2-field">Private pilot invite code
                <span className="ym-auth-v2-field-inner"><KeyRound size={17} aria-hidden="true"/><input id="ym-auth-invite" type="text" value={inviteCode} onChange={e => setInviteCode(e.target.value)} placeholder="Code from the workspace owner" autoComplete="off" required/></span>
                <small>YM-FX is currently invite-only.</small>
              </label>
            </>}
            <label htmlFor="ym-auth-email" className="ym-auth-v2-field">Email address
              <span className="ym-auth-v2-field-inner"><Mail size={17} aria-hidden="true" /><input id="ym-auth-email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required /></span>
            </label>
            {mode === 'recover' && <label htmlFor="ym-auth-code" className="ym-auth-v2-field">One-time recovery code
              <span className="ym-auth-v2-field-inner"><KeyRound size={17} aria-hidden="true"/><input id="ym-auth-code" type="text" value={recoveryCode} onChange={e => setRecoveryCode(e.target.value)} placeholder="Administrator-issued code" autoComplete="off" required /></span>
            </label>}
            <label htmlFor="ym-auth-password" className="ym-auth-v2-field">{mode === 'recover' ? 'New password' : 'Password'}
              <span className="ym-auth-v2-field-inner"><Lock size={17} aria-hidden="true" />
                <input id="ym-auth-password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={mode === 'signin' ? undefined : passwordMin} required aria-describedby={mode === 'signin' ? undefined : 'ym-auth-password-hint'} />
                <button type="button" className="ym-auth-v2-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
              </span>
              {mode !== 'signin' && <small id="ym-auth-password-hint">{password.length >= passwordMin ? <><Check size={12} aria-hidden="true"/> Minimum length met</> : 'Use at least '+passwordMin+' characters.'}</small>}
            </label>
            {mode === 'recover' && <label htmlFor="ym-auth-confirm" className="ym-auth-v2-field">Confirm new password
              <span className="ym-auth-v2-field-inner"><Lock size={17} aria-hidden="true"/><input id="ym-auth-confirm" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} autoComplete="new-password" required placeholder="Repeat the new password" /></span>
            </label>}
            {success && <p role="status" className="ym-auth-v2-status is-success"><CircleCheck size={18} aria-hidden="true"/>{success}</p>}
            {error && <p role="alert" className="ym-auth-v2-status is-error"><AlertCircle size={18} aria-hidden="true"/>{error}</p>}
            <button type="submit" className="ym-auth-v2-submit" disabled={loading}>
              {loading ? <><Loader2 size={17} className="animate-spin" aria-hidden="true"/> Verifying…</> : <>{mode === 'signin' ? 'Enter your workspace' : mode === 'signup' ? 'Create my account' : 'Reset my password'} <ArrowRight size={19} aria-hidden="true"/></>}
            </button>
          </form>
          {mode === 'signin' && <button type="button" className="ym-auth-v2-secondary" onClick={() => changeMode('recover')}>Have a recovery code? <ArrowUpRight size={15}/></button>}
          {mode === 'recover' && <button type="button" className="ym-auth-v2-secondary" onClick={() => changeMode('signin')}><ArrowLeft size={15}/> Back to sign in</button>}
          {mode === 'signup' && <p className="ym-auth-v2-account-switch">Already a member? <button type="button" onClick={() => changeMode('signin')}>Sign in</button></p>}
          {mode === 'signin' && <p className="ym-auth-v2-account-switch">New to YM-FX? <button type="button" onClick={() => changeMode('signup')}>Join with an invitation</button></p>}
          <div className="ym-auth-v2-security"><Shield size={15} aria-hidden="true"/> Protected account access. No trades are placed on this page.</div>
        </div>
        <div className="ym-auth-v2-footer">YOUNGMONEY FX <span>/</span> THE WORK BEHIND THE TRADE</div>
      </section>
    </main>
  );
}
