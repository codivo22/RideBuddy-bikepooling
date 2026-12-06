import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import client, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import { motion } from 'framer-motion';

function AuthShell({ title, children, footer }) { return <main className="auth-page"><motion.section className="auth-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }}><Logo /><p className="eyebrow">SMART COMMUTING STARTS HERE</p><h1>{title}</h1>{children}<p className="auth-footer">{footer}</p></motion.section></main>; }

export function LoginPage() {
  const navigate = useNavigate(); const location = useLocation(); const { signIn } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [showPassword, setShowPassword] = useState(false);
  const submit = async (event) => { event.preventDefault(); setBusy(true); setError(''); try { const { data } = await client.post('/auth/login', form); signIn(data); navigate(location.state?.from || '/dashboard'); } catch (err) { setError(getErrorMessage(err)); } finally { setBusy(false); } };
  return <AuthShell title="Welcome back." footer={<>New to BikePool? <Link to="/register">Signup</Link></>}><form className="form-stack" onSubmit={submit}><label className="field"><span>Email</span><input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label className="field"><span>Password</span><span className="password-control"><input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button></span></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary full-width" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button><p className="auth-note">Use the email address and password you registered with.</p></form></AuthShell>;
}

export function RegisterPage() {
  const navigate = useNavigate(); const { signIn } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [showPassword, setShowPassword] = useState(false);
  const submit = async (event) => { event.preventDefault(); setBusy(true); setError(''); try { const { data } = await client.post('/auth/register', form); signIn(data); navigate('/dashboard'); } catch (err) { setError(getErrorMessage(err)); } finally { setBusy(false); } };
  return <AuthShell title="Start pooling smarter." footer={<>Already have an account? <Link to="/login">Log in</Link></>}><form className="form-stack" onSubmit={submit}><label className="field"><span>Full name</span><input required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><div className="form-row"><label className="field"><span>Email</span><input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label className="field"><span>Mobile number</span><input required autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label></div><label className="field"><span>Password</span><span className="password-control"><input type={showPassword ? 'text' : 'password'} minLength="6" required autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button></span></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary full-width" disabled={busy}>{busy ? 'Creating account…' : 'Signup'}</button></form></AuthShell>;
}
