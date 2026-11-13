import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../api/index.js';
import { ROLES, ROLE_HINTS, USER_STATUSES } from '../data/mockData.js';
import { Alert, InfoRow, Loading, PageHeader, Panel, SelectField, StatusBadge, TextField } from '../components/ui.jsx';
import { formatLongDate, formatLongDateTime, fullName, initials, isValidEmail, plural } from '../utils/format.js';

const SUMMARY = {
  firstName: 'Enter a first name.',
  lastName: 'Enter a last name.',
  email: 'Enter a valid email address.',
  phone: 'Enter a valid phone number.',
  role: 'Choose a role.',
  status: 'Choose an account status.',
};

const FIELDS = ['firstName', 'lastName', 'email', 'phone', 'role', 'buildingId', 'status'];

function validate(v) {
  const e = {};
  if (!v.firstName.trim()) e.firstName = 'Enter a first name.';
  if (!v.lastName.trim()) e.lastName = 'Enter a last name.';
  if (!v.email.trim()) e.email = 'Enter an email address.';
  else if (!isValidEmail(v.email)) e.email = 'Enter a complete email, such as maya.patel@kfupm.edu.sa.';
  if (v.phone.trim() && !/^\+?[\d\s-]{8,16}$/.test(v.phone.trim())) e.phone = 'Use digits only, such as +966 5X XXX XXXX.';
  if (!v.role) e.role = 'Choose a role.';
  if (!v.status) e.status = 'Choose an account status.';
  return e;
}

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [values, setValues] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    Promise.all([api.getUser(id), api.getBuildings()])
      .then(([u, b]) => {
        setUser(u);
        setBuildings(b);
        setValues({
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          phone: u.phone || '',
          role: u.role,
          buildingId: u.buildingId || 'all',
          status: u.status,
        });
      })
      .catch(() => setNotFound(true));
  }, [id]);

  const dirty = useMemo(() => {
    if (!user || !values) return false;
    return FIELDS.some((f) => (f === 'buildingId' ? (user.buildingId || 'all') !== values.buildingId : (user[f] || '') !== values[f]));
  }, [user, values]);

  if (notFound) {
    return (
      <>
        <PageHeader title="User not found" back={{ to: '/users', label: 'Back to User Management' }} />
        <Alert tone="error" title="This account does not exist or was removed." />
      </>
    );
  }
  if (!values) return <Loading />;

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
    try {
      const payload = { ...values, buildingId: values.buildingId === 'all' ? null : values.buildingId };
      const saved = await api.updateUser(id, payload);
      navigate('/users', {
        state: {
          flash: {
            title: 'User details updated',
            message: `${fullName(saved)}’s record has been saved. Email: ${saved.email}${saved.phone ? ` · Phone: ${saved.phone}` : ''}.`,
            highlightId: saved.id,
          },
        },
      });
    } catch (err) {
      setErrors(err.fieldErrors || {});
    } finally {
      setSaving(false);
    }
  }

  const errorCount = Object.keys(errors).length;
  const errorSummary = SUMMARY[Object.keys(errors)[0]] || Object.values(errors)[0];
  const buildingOptions = [
    { value: 'all', label: 'All buildings' },
    ...buildings.map((b) => ({ value: b.id, label: `${b.name} · ${b.number}` })),
  ];

  return (
    <>
      <PageHeader
        back={{ to: '/users', label: 'Back to User Management' }}
        title="Edit user details"
        subtitle={`Update ${fullName(user)}’s account information and access.`}
        meta={<span className="pill">User ID · {user.id}</span>}
      />

      {errorCount > 0 && (
        <Alert tone="error" title={`Please correct ${plural(errorCount, 'field')} before saving`}>
          {errorCount === 1 ? errorSummary : 'Check the highlighted fields.'} Your other changes have been kept and are not yet saved.
        </Alert>
      )}

      <div className="split">
        <form onSubmit={handleSubmit} noValidate>
          <Panel
            title="Account information"
            subtitle="Fields marked * are required."
            footer={
              <>
                <span className="muted">{dirty ? 'Unsaved changes' : 'No changes yet'}</span>
                <div className="btn-row">
                  <button type="button" className="btn btn--secondary" onClick={() => navigate('/users')}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              </>
            }
          >
            <div className="form-grid">
              <TextField label="First name" required value={values.firstName} onChange={set('firstName')} error={errors.firstName} autoComplete="given-name" />
              <TextField label="Last name" required value={values.lastName} onChange={set('lastName')} error={errors.lastName} autoComplete="family-name" />
              <div className="span-2">
                <TextField label="Email address" required type="email" value={values.email} onChange={set('email')} error={errors.email} autoComplete="email" />
              </div>
              <TextField
                label="Phone number"
                type="tel"
                value={values.phone}
                onChange={set('phone')}
                error={errors.phone}
                hint={values.phone !== (user.phone || '') ? 'Updated contact number.' : 'Optional contact number.'}
              />
              <SelectField label="Role" required value={values.role} onChange={set('role')} options={ROLES} error={errors.role} hint={ROLE_HINTS[values.role]} />
              <SelectField label="Building" value={values.buildingId} onChange={set('buildingId')} options={buildingOptions} />
              <SelectField label="Account status" required value={values.status} onChange={set('status')} options={USER_STATUSES} error={errors.status} />
            </div>
          </Panel>
        </form>

        <Panel title="Selected user" className="side-panel">
          <div className="person">
            <span className="avatar">{initials(user)}</span>
            <div>
              <strong>{fullName(user)}</strong>
              <StatusBadge status={user.status} />
            </div>
          </div>
          <InfoRow label="Registered">{formatLongDate(user.registeredAt)}</InfoRow>
          <InfoRow label="Last sign in">{formatLongDateTime(user.lastSignIn)}</InfoRow>
          <InfoRow label="Current phone number">{user.phone || '—'}</InfoRow>
          <InfoRow label="Reports submitted">
            {plural(user.reportsSubmitted, 'report')} · {user.reportsOpen} currently open
          </InfoRow>
          <p className="muted small">Changes update this account only. Existing reports remain linked to {user.firstName}’s user ID.</p>
        </Panel>
      </div>
    </>
  );
}
