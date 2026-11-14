import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth.js';
import { Logo } from '../components/AdminLayout.jsx';
import { Alert, TextField } from '../components/ui.jsx';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  LockIcon,
  ShieldIcon,
} from '../components/Icons.jsx';
import { isValidEmail } from '../utils/format.js';

const ROLE_INFO = {
  Administrator: {
    badge: 'ADMIN WORKSPACE',
    description: 'Sign in to manage users, buildings, and maintenance reports.',
    emailLabel: 'Work email',
    emailHint: 'Use your registered administrator email.',
    demoEmail: 'alex.carter@kfupm.edu.sa',
  },
  Technician: {
    badge: 'TECHNICIAN WORKSPACE',
    description:
      'Sign in to review assignments and resolve maintenance issues.',
    emailLabel: 'Work email',
    emailHint: 'Use your registered technician email.',
    demoEmail: 'liam.chen@kfupm.edu.sa',
  },
  Reporter: {
    badge: 'REPORTER WORKSPACE',
    description: 'Submit a maintenance report and track its progress.',
    emailLabel: 'Email',
    emailHint: 'Use the demo reporter email shown below.',
    demoEmail: 'Abdulrahman.Alawfi@kfupm.edu.sa',
  },
};

const HOME_PATHS = {
  Administrator: '/users',
  Technician: '/Technician/PendingReports',
  Reporter: '/reporter/new',
};

export default function Login({ initialRole = 'Administrator' }) {
  const { user, signIn, signOut } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const roleInfo = ROLE_INFO[role];

  if (user) {
    return (
      <Navigate
        to={HOME_PATHS[user.role] || '/login'}
        replace
      />
    );
  }

  const looksComplete = isValidEmail(email) && password.length >= 6;

  function handleRoleChange(event) {
    setRole(event.target.value);
    setErrors({});
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (!email.trim()) {
      nextErrors.email = 'Enter your email.';
    } else if (!isValidEmail(email)) {
      nextErrors.email =
        'Enter a complete email, such as name@kfupm.edu.sa.';
    }

    if (!password) {
      nextErrors.password = 'Enter your password.';
    }

    setErrors(nextErrors);
    setFormError('');

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      const signedInUser = await signIn(email, password, remember);

      if (signedInUser.role !== role) {
        signOut();
        setErrors({});
        setFormError(
          `This email is registered as ${signedInUser.role}. Choose that role and try again.`
        );
        return;
      }

      navigate(HOME_PATHS[signedInUser.role], { replace: true });
    } catch (error) {
      setErrors(error.fieldErrors || {});
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login">
      <section
        className="login__hero"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}images/login-building.jpg)`,
        }}
      >
        <Logo light />

        <div className="login__hero-copy">
          <p className="login__eyebrow">KFUPM · BUILDING MAINTENANCE</p>

          <h2>
            Better buildings.
            <br />
            Better everyday lives.
          </h2>

          <p className="login__lead">
            One workspace to care for our public spaces, support residents, and
            keep maintenance moving.
          </p>

          <p className="login__note">
            <ShieldIcon size={15} />
            {role === 'Reporter'
              ? 'KFUPM community · Report and track building issues'
              : 'KFUPM operations · Authorized staff only'}
          </p>
        </div>
      </section>

      <section className="login__panel">
        <p className="login__badge">
          <LockIcon size={15} /> {roleInfo.badge}
        </p>

        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <h1>Welcome back</h1>
          <p className="login__sub">{roleInfo.description}</p>

          {formError && Object.keys(errors).length === 0 && (
            <Alert tone="error" title={formError} />
          )}

          <div className="field">
            <label className="field__label" htmlFor="login-role">
              I am a
            </label>
            <select
              id="login-role"
              className="input"
              value={role}
              onChange={handleRoleChange}
            >
              <option value="Administrator">Administrator</option>
              <option value="Technician">Technician</option>
              <option value="Reporter">Reporter</option>
            </select>
          </div>

          <TextField
            label={roleInfo.emailLabel}
            type="email"
            autoComplete="username"
            placeholder="name@kfupm.edu.sa"
            value={email}
            onChange={setEmail}
            error={errors.email}
            hint={roleInfo.emailHint}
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
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              Remember this device
            </label>

            <a
              className="link"
              href="mailto:support@kfupm.edu.sa?subject=Password%20reset"
            >
              Forgot password?
            </a>
          </div>

          {looksComplete && Object.keys(errors).length === 0 && (
            <div className="login__ready">
              <CheckCircleIcon size={16} />
              Email and password are filled in
            </div>
          )}

          <button
            className="btn btn--primary btn--block btn--lg"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? 'Signing in…'
              : role === 'Reporter'
                ? 'Sign in to reporter portal'
                : 'Sign in to workspace'}
            {!submitting && <ArrowRightIcon size={16} />}
          </button>

          <p className="login__help">
            Having trouble signing in? Contact the building services
            administrator.
          </p>

          <p className="login__demo">
            Demo: <code>{roleInfo.demoEmail}</code> / <code>admin123</code>
          </p>
        </form>

        <footer className="login__footer">
          <span>© 2026 KFUPM Maintenance</span>
          <span>
            <a href="#privacy">Privacy</a> ·{' '}
            <a href="mailto:support@kfupm.edu.sa">Support</a>
          </span>
        </footer>
      </section>
    </div>
  );
}