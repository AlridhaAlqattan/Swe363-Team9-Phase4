import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../api/index.js';
import { BUILDING_CATEGORIES } from '../data/mockData.js';
import { useAuth } from '../context/auth.js';
import { BuildingIcon, CheckIcon } from '../components/Icons.jsx';
import { Alert, InfoRow, LoadError, Loading, Note, PageHeader, Panel, SelectField, TextField } from '../components/ui.jsx';
import { formatShortDateTime, fullName, plural } from '../utils/format.js';

const EMPTY = { name: '', number: '', category: '' };

// Required fields + uniqueness against the current register.
function validate(values, ignoreId) {
  const e = {};
  if (!values.name.trim()) e.name = 'Enter a building name.';
  if (!values.number.trim()) e.number = 'Enter a building number, such as B-12.';
  if (!values.category) e.category = 'Choose a category.';
  const clash = api.findBuildingConflicts(values, ignoreId);
  if (clash.number && !e.number) {
    const n = parseInt(api.normalizeBuildingNumber(values.number).replace(/\D/g, ''), 10) || 0;
    e.number = `${values.number.trim()} is assigned to ${clash.number.name}. Try ${api.nextAvailableBuildingNumber(n)}.`;
    e.numberClash = clash.number;
  }
  if (clash.name && !e.name) e.name = `${clash.name.name} already exists as ${clash.name.number}. Use a different name.`;
  return e;
}

export default function BuildingForm({ mode }) {
  const isEdit = mode === 'edit';
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [building, setBuilding] = useState(null);
  const [users, setUsers] = useState([]);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(null); // { message, at }
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    // Buildings are loaded so duplicate names/numbers show while typing.
    Promise.all([api.getUsers(), api.getBuildings()])
      .then(([u]) => setUsers(u))
      .catch((err) => setLoadError(err.message));
    if (!isEdit) return;
    api
      .getBuilding(id)
      .then((b) => {
        setBuilding(b);
        setValues({ name: b.name, number: b.number, category: b.category });
      })
      .catch((err) => (err.status === 404 || err.message.endsWith('not found') ? setNotFound(true) : setLoadError(err.message)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  if (loadError) return <LoadError message={loadError} back={{ to: '/buildings', label: 'Back to Building management' }} />;
  if (notFound) {
    return (
      <>
        <PageHeader title="Building not found" back={{ to: '/buildings', label: 'Back to Building management' }} />
        <Alert tone="error" title="This building does not exist or was removed." />
      </>
    );
  }
  if (loading) return <Loading />;

  const ignoreId = isEdit ? id : undefined;
  const dirty = isEdit
    ? building && (values.name !== building.name || values.number !== building.number || values.category !== building.category)
    : values.name || values.number || values.category;

  const set = (field) => (val) => {
    const next = { ...values, [field]: val };
    setValues(next);
    setSaved(null);
    if (submitted) setErrors(validate(next, ignoreId));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    const v = validate(values, ignoreId);
    setErrors(v);
    if (Object.keys(v).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      if (isEdit) {
        const before = building;
        const after = await api.updateBuilding(id, values, user.id);
        const changes = [];
        if (before.name !== after.name) changes.push(`Name changed from ${before.name} to ${after.name}.`);
        if (before.number !== after.number) changes.push(`Number changed from ${before.number} to ${after.number}.`);
        if (before.category !== after.category) changes.push(`Category changed from ${before.category} to ${after.category}.`);
        setBuilding(after);
        setValues({ name: after.name, number: after.number, category: after.category });
        setSaved({
          message: `${after.name} (${after.number}) has been updated.${changes.length ? ` ${changes.join(' ')}` : ' No fields changed.'}`,
          at: after.updatedAt,
        });
        setSubmitted(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const created = await api.createBuilding(values, user.id);
        navigate('/buildings', {
          state: {
            flash: {
              title: 'Building added',
              message: `${created.name} (${created.number}) is now in the register and available for new reports.`,
              highlightId: created.id,
            },
          },
        });
      }
    } catch (err) {
      // A duplicate found by the server shows up in the re-run validation.
      const v = validate(values, ignoreId);
      setErrors(v);
      if (!Object.keys(v).length) setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const errorKeys = Object.keys(errors).filter((k) => k !== 'numberClash');
  const clash = errors.numberClash;
  let bannerTitle = `Please correct ${plural(errorKeys.length, 'field')} before saving`;
  let bannerText = 'All required fields are checked before a record is saved.';
  if (clash) {
    bannerTitle = 'This building number is already in use';
    bannerText = `${clash.number} belongs to ${clash.name}. Enter a unique building number before saving.`;
  }

  const numberSuccess =
    isEdit && !errors.number && values.number.trim() && !api.findBuildingConflicts(values, ignoreId).number ? 'Unique building number verified.' : null;

  const footerStatus = saved ? (
    <span className="text-success">
      <CheckIcon size={12} /> All changes saved · {formatShortDateTime(saved.at)}
    </span>
  ) : errorKeys.length ? (
    <span className="muted">Not saved · {clash ? 'Resolve duplicate number' : 'Resolve highlighted fields'}</span>
  ) : (
    <span className="muted">{dirty ? 'Unsaved changes' : isEdit ? 'No changes yet' : 'Not saved yet'}</span>
  );

  return (
    <>
      <PageHeader
        back={{ to: '/buildings', label: 'Back to Building management' }}
        title={isEdit ? 'Edit building' : 'Add a building'}
        subtitle="Keep the building register accurate so reports reach the right place."
        meta={<span className="pill pill--brand">{isEdit ? `Building · ${building.number}` : 'New building'}</span>}
      />

      {saveError && <Alert tone="error" title="Changes not saved">{saveError}</Alert>}
      {errorKeys.length > 0 && <Alert tone="error" title={bannerTitle}>{bannerText}</Alert>}
      {saved && !errorKeys.length && (
        <Alert tone="success" title="Building details saved">
          {saved.message}
        </Alert>
      )}

      <div className="split">
        <form onSubmit={handleSubmit} noValidate>
          <Panel
            title="Building information"
            subtitle="Fields marked * are required."
            footer={
              <>
                {footerStatus}
                <div className="btn-row">
                  <button type="button" className="btn btn--secondary" onClick={() => navigate('/buildings')}>
                    {isEdit && saved ? 'Back to buildings' : 'Cancel'}
                  </button>
                  <button type="submit" className="btn btn--primary" disabled={saving}>
                    {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add building'}
                  </button>
                </div>
              </>
            }
          >
            <div className="form-stack">
              <TextField label="Building name" required value={values.name} onChange={set('name')} error={errors.name} hint="Use the name residents and staff recognize." />
              <TextField
                label="Building number"
                required
                value={values.number}
                onChange={set('number')}
                error={errors.number}
                success={numberSuccess}
                placeholder="B-12"
              />
              <SelectField
                label="Category"
                required
                value={values.category}
                onChange={set('category')}
                options={BUILDING_CATEGORIES}
                error={errors.category}
                hint="Groups buildings in the register and statistics."
              />
              <Note>Building names and numbers must be unique. All required fields are checked before a record is saved.</Note>
            </div>
          </Panel>
        </form>

        {isEdit ? (
          <Panel title="Record overview" className="side-panel">
            <span className="tile-icon">
              <BuildingIcon size={22} />
            </span>
            <InfoRow label="Building number">{building.number}</InfoRow>
            <InfoRow label="Open reports">
              {building.openReports ? plural(building.openReports, 'linked report') : '0 · No linked reports'}
            </InfoRow>
            <InfoRow label="Last updated by">
              {fullName(users.find((u) => u.id === building.updatedBy))} · {users.find((u) => u.id === building.updatedBy)?.role || ''}
            </InfoRow>
            <InfoRow label="Current category">{building.category}</InfoRow>
          </Panel>
        ) : (
          <Panel title="Before you add" className="side-panel">
            <span className="tile-icon">
              <BuildingIcon size={22} />
            </span>
            <p className="side-panel__lead">A clear register starts with a unique identity.</p>
            <p className="muted">Check existing buildings before adding a new location. Numbers follow the campus format B-1, B-2, and so on.</p>
            <InfoRow label="Next available number">{api.nextAvailableBuildingNumber()}</InfoRow>
            <p className="muted small">Once saved, the building becomes available when users submit a maintenance report.</p>
          </Panel>
        )}
      </div>
    </>
  );
}
