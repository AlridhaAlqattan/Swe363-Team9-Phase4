import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api/index.js';
import { ROLES, ROLE_HINTS, USER_STATUSES } from '../data/mockData.js';
import { UsersIcon } from '../components/Icons.jsx';
import { Alert, InfoRow, LoadError, Loading, Note, PageHeader, Panel, SelectField, TextField } from '../components/ui.jsx';
import { fullName, plural } from '../utils/format.js';
import { errorSummary, validateUser } from '../utils/userForm.js';

const EMPTY = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  role: '',
  buildingId: 'all',
  status: 'Active',
  password: '',
  confirmPassword: '',
};

export default function AddUser() {
  const navigate = useNavigate();
  const [buildings, setBuildings] = useState(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    api
      .getBuildings()
      .then(setBuildings)
      .catch((err) => setLoadError(err.message));
  }, []);

  if (loadError) return <LoadError message={loadError} back={{ to: '/users', label: 'Back to User Management' }} />;
  if (!buildings) return <Loading />;

  const validate = (v) => validateUser(v, { withPassword: true });

  const set = (field) => (val) => {
    const next = { ...values, [field]: val };
    setValues(next);
    if (submitted) setErrors(validate(next));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    const v = validate(values);
    setErrors(v);
    if (Object.keys(v).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      const { confirmPassword: _confirm, ...rest } = values;
      const created = await api.createUser({ ...rest, buildingId: values.buildingId === 'all' ? null : values.buildingId });
      navigate('/users', {
        state: {
          flash: {
            title: 'User added',
            message: `${fullName(created)} (${created.email}) can now sign in as ${created.role} with the temporary password you set. Share it with them privately.`,
            highlightId: created.id,
            highlightLabel: 'New',
          },
        },
      });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setSaveError(Object.keys(err.fieldErrors || {}).length ? '' : err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  const errorCount = Object.keys(errors).length;
  const filled = Object.entries(values).some(([k, v]) => v !== EMPTY[k]);
  const buildingOptions = [
    { value: 'all', label: 'All buildings' },
    ...buildings.map((b) => ({ value: b.id, label: `${b.name} · ${b.number}` })),
  ];

  return (
    <>
      <PageHeader
        back={{ to: '/users', label: 'Back to User Management' }}
        title="Add a user"
        subtitle="Create an account and choose what the person can access."
        meta={<span className="pill pill--brand">New user</span>}
      />

      {saveError && <Alert tone="error" title="User not added">{saveError}</Alert>}
      {errorCount > 0 && (
        <Alert tone="error" title={`Please correct ${plural(errorCount, 'field')} before saving`}>
          {errorCount === 1 ? errorSummary(errors) : 'Check the highlighted fields.'} The account has not been created yet.
        </Alert>
      )}

      <div className="split">
        <form onSubmit={handleSubmit} noValidate>
          <Panel
            title="Account information"
            subtitle="Fields marked * are required."
            footer={
              <>
                <span className="muted">{filled ? 'Not saved yet' : 'Empty form'}</span>
                <div className="btn-row">
                  <button type="button" className="btn btn--secondary" onClick={() => navigate('/users')}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary" disabled={saving}>
                    {saving ? 'Adding…' : 'Add user'}
                  </button>
                </div>
              </>
            }
          >
            <div className="form-grid">
              <TextField label="First name" required value={values.firstName} onChange={set('firstName')} error={errors.firstName} autoComplete="off" />
              <TextField label="Last name" required value={values.lastName} onChange={set('lastName')} error={errors.lastName} autoComplete="off" />
              <div className="span-2">
                <TextField
                  label="Email address"
                  required
                  type="email"
                  value={values.email}
                  onChange={set('email')}
                  error={errors.email}
                  hint="They sign in with this email. It must not belong to another account."
                  autoComplete="off"
                  placeholder="name@kfupm.edu.sa"
                />
              </div>
              <TextField label="Phone number" type="tel" value={values.phone} onChange={set('phone')} error={errors.phone} hint="Optional contact number." placeholder="+966 5X XXX XXXX" />
              <SelectField label="Role" required value={values.role} onChange={set('role')} options={ROLES} error={errors.role} hint={ROLE_HINTS[values.role]} />
              <SelectField label="Building" value={values.buildingId} onChange={set('buildingId')} options={buildingOptions} error={errors.buildingId} />
              <SelectField label="Account status" required value={values.status} onChange={set('status')} options={USER_STATUSES} error={errors.status} hint={values.status === 'Inactive' ? 'Inactive accounts cannot sign in.' : undefined} />
              <TextField
                label="Temporary password"
                required
                type="password"
                value={values.password}
                onChange={set('password')}
                error={errors.password}
                hint="At least 8 characters, with a letter and a number."
                autoComplete="new-password"
              />
              <TextField
                label="Confirm password"
                required
                type="password"
                value={values.confirmPassword}
                onChange={set('confirmPassword')}
                error={errors.confirmPassword}
                autoComplete="new-password"
              />
            </div>
          </Panel>
        </form>

        <Panel title="Before you add" className="side-panel">
          <span className="tile-icon">
            <UsersIcon size={22} />
          </span>
          <p className="side-panel__lead">One account per person.</p>
          <p className="muted">Check User Management first so the same person isn’t added twice. A user ID such as U&#8209;009 is assigned automatically.</p>
          <InfoRow label="Roles">Reporter · Technician · Administrator</InfoRow>
          <Note>Share the temporary password with the person privately. Passwords are stored encrypted, so nobody can look them up later.</Note>
        </Panel>
      </div>
    </>
  );
}
