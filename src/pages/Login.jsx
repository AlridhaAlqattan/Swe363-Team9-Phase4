import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth.js';
import { Logo } from '../components/AdminLayout.jsx';
import { Alert, TextField } from '../components/ui.jsx';
import { ArrowRightIcon, CheckCircleIcon, LockIcon, ShieldIcon } from '../components/Icons.jsx';
import { isValidEmail } from '../utils/format.js';

export default function Login() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={location.state?.from || '/users'} replace />;

  const looksValid = isValidEmail(email) && password.length >= 6;

  async function handleSubmit(e) {
    e.preventDefault();
    const next = {};
    if (!email.trim()) next.email = 'Enter your work email.';
    else if (!isValidEmail(email)) next.email = 'Enter a complete email, such as name@kfupm.edu.sa.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await signIn(email, password, remember);
      navigate(location.state?.from || '/users', { replace: true });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login">
      <section className="login__hero" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/login-building.jpg)` }}>
        <Logo light />
        <div className="login__hero-copy">
          <p className="login__eyebrow">KFUPM · BUILDING Maintenance</p>
          <h2>
            Better buildings.
            <br />
            Better everyday lives.
          </h2>
          <p className="login__lead">One workspace to care for our public spaces, support residents, and keep maintenance moving.</p>
          <p className="login__note">
            <ShieldIcon size={15} /> KFUPM operations · Authorized staff only
          </p>
        </div>
      </section>

      <section className="login__panel">
        <p className="login__badge">
          <LockIcon size={15} /> ADMIN WORKSPACE
        </p>

        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <h1>Welcome back</h1>
          <p className="login__sub">Sign in to manage users, buildings, and maintenance reports.</p>

          {formError && !Object.keys(errors).length && <Alert tone="error" title={formError} />}

          <TextField
            label="Work email"
            type="email"
            autoComplete="username"
            placeholder="name@kfupm.edu.sa"
            value={email}
            onChange={setEmail}
            error={errors.email}
            hint="Use your registered administrator email."
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={setPassword}
            error={errors.password}
          />

          <div className="login__row">
            <label className="checkbox">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Remember this device
            </label>
            <a className="link" href="mailto:support@kfupm.edu.sa?subject=Admin%20password%20reset">
              Forgot password?
            </a>
          </div>

          {looksValid && !Object.keys(errors).length && (
            <div className="login__ready">
              <CheckCircleIcon size={16} /> Valid credentials · Ready to sign in
            </div>
          )}

          <button className="btn btn--primary btn--block btn--lg" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in to workspace'} <ArrowRightIcon size={16} />
          </button>

          <p className="login__help">Having trouble signing in? Contact your council system administrator.</p>
          <p className="login__demo">
            Demo: <code>alex.carter@kfupm.edu.sa</code> / <code>admin123</code>
          </p>
        </form>

        <footer className="login__footer">
          <span>© 2026 KFUPM Maintenance</span>
          <span>
            <a href="#privacy">Privacy</a> · <a href="mailto:support@kfupm.edu.sa">Support</a>
          </span>
        </footer>
      </section>
    </div>
  );
}
