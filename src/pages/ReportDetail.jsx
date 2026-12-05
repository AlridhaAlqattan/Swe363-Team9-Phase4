import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../api/index.js';
import { PRIORITIES, REPORT_STATUSES, STATUS_HINTS } from '../data/mockData.js';
import { TrashIcon, WrenchIcon } from '../components/Icons.jsx';
import {
  Alert,
  InfoRow,
  LoadError,
  Loading,
  Modal,
  PageHeader,
  Panel,
  PriorityBadge,
  SelectField,
  StatusBadge,
  TextArea,
  TextField,
} from '../components/ui.jsx';
import { formatDateTime, formatShortDateTime, fullName, plural } from '../utils/format.js';

const NEEDS_TECH = ['Assigned', 'In progress'];

function validate(v, activeTechIds) {
  const e = {};
  if (!v.title.trim()) e.title = 'Enter a report title.';
  if (!v.description.trim()) e.description = 'Describe the issue.';
  if (!v.priority) e.priority = 'Select Critical, High, Medium, or Low.';
  if (!v.status) e.status = 'Select a status.';
  if (NEEDS_TECH.includes(v.status)) {
    if (!v.technicianId) e.technicianId = `Choose an active technician for ${v.status} status.`;
    else if (!activeTechIds.includes(v.technicianId)) e.technicianId = 'This technician is inactive. Choose an active technician.';
  }
  return e;
}

export default function ReportDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [users, setUsers] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [openCounts, setOpenCounts] = useState({});
  const [values, setValues] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    Promise.all([api.getReport(id), api.getUsers(), api.getBuildings(), api.getReports()])
      .then(([r, u, b, all]) => {
        setReport(r);
        setUsers(u);
        setBuildings(b);
        const counts = {};
        all.filter((x) => x.status !== 'Resolved' && x.technicianId).forEach((x) => {
          counts[x.technicianId] = (counts[x.technicianId] || 0) + 1;
        });
        setOpenCounts(counts);
        setValues({
          title: r.title,
          description: r.description,
          priority: r.priority || '',
          status: r.status,
          technicianId: r.technicianId || '',
        });
      })
      .catch((err) => (err.status === 404 || err.message.endsWith('not found') ? setNotFound(true) : setLoadError(err.message)));
  }, [id]);

  const technicians = useMemo(() => users.filter((u) => u.role === 'Technician'), [users]);
  const activeTechs = technicians.filter((t) => t.status === 'Active');

  if (loadError) return <LoadError message={loadError} back={{ to: '/reports', label: 'Back to Reports management' }} />;
  if (notFound) {
    return (
      <>
        <PageHeader title="Report not found" back={{ to: '/reports', label: 'Back to Reports management' }} />
        <Alert tone="error" title="This report does not exist or was deleted." />
      </>
    );
  }
  if (!values) return <Loading />;

  const reporter = users.find((u) => u.id === report.reporterId);
  const building = buildings.find((b) => b.id === report.buildingId);
  const currentTech = users.find((u) => u.id === report.technicianId);
  const activeTechIds = activeTechs.map((t) => t.id);

  const dirty =
    values.title !== report.title ||
    values.description !== report.description ||
    values.priority !== (report.priority || '') ||
    values.status !== report.status ||
    values.technicianId !== (report.technicianId || '');

  const set = (field) => (val) => {
    const next = { ...values, [field]: val };
    // Picking a technician on a New report moves it to Assigned.
    if (field === 'technicianId' && val && next.status === 'New') next.status = 'Assigned';
    setValues(next);
    if (submitted) setErrors(validate(next, activeTechIds));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    const v = validate(values, activeTechIds);
    setErrors(v);
    if (Object.keys(v).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSaving(true);
    try {
      const { report: after, before, notified } = await api.updateReport(id, {
        ...values,
        technicianId: values.technicianId || null,
      });
      const parts = [];
      if (before.priority !== after.priority) parts.push(`Priority changed to ${after.priority}`);
      if (before.status !== after.status) parts.push(`status set to ${after.status}`);
      const tech = users.find((u) => u.id === after.technicianId);
      if (before.technicianId !== after.technicianId && tech) parts.push(`assigned to ${fullName(tech)}`);
      const joined = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
      const summary = parts.length ? `${joined.replace(/^./, (c) => c.toUpperCase())}. ` : 'Report details updated. ';
      const who = notified.map((n) => `${n.role.toLowerCase()} ${n.name}`).join(' and ');

      navigate('/reports', {
        state: {
          flash: {
            title: `Report ${after.id} saved · Notifications sent`,
            message: `${summary}${who.replace(/^./, (c) => c.toUpperCase())} ${notified.length > 1 ? 'were both' : 'was'} notified.`,
            highlightId: after.id,
            details: {
              updated: before.description !== after.description ? after.description : `${after.title} · ${after.priority} · ${after.status}`,
              notified,
            },
          },
        },
      });
    } catch (err) {
      const fieldErrors = err.fieldErrors || {};
      setErrors(Object.keys(fieldErrors).length ? fieldErrors : { form: err.message });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await api.deleteReport(id);
      navigate('/reports', { state: { flash: { title: `Report ${id} deleted`, message: `“${report.title}” was removed from the reports queue.` } } });
    } catch (err) {
      setConfirmDelete(false);
      setErrors({ form: err.message });
    }
  }

  const errorKeys = Object.keys(errors).filter((k) => k !== 'form');
  const techOptions = technicians.map((t) => ({
    value: t.id,
    label: `${fullName(t)}${t.status === 'Active' ? ` · ${plural(openCounts[t.id] || 0, 'open report')}` : ' · Inactive'}`,
    disabled: t.status !== 'Active',
  }));

  return (
    <>
      <PageHeader
        back={{ to: '/reports', label: 'Back to Reports management' }}
        title={report.title}
        subtitle={`${report.id} · ${building ? `${building.name} (${building.number})` : 'Removed building'} · Submitted ${formatDateTime(report.submittedAt)}`}
        actions={
          <button className="btn btn--secondary" onClick={() => setConfirmDelete(true)}>
            <TrashIcon size={16} /> Delete report
          </button>
        }
      />

      {errorKeys.length > 0 && (
        <Alert tone="error" title={`Resolve ${plural(errorKeys.length, 'field')} to save this report`}>
          {errors.priority && errors.technicianId
            ? `Select a priority and assign a technician for ${values.status} status.`
            : 'Check the highlighted fields.'}{' '}
          Report information is not yet saved.
        </Alert>
      )}
      {errors.form && <Alert tone="error" title={errors.form} />}

      <div className="split">
        <form onSubmit={handleSubmit} noValidate>
          <Panel
            title="Report information and assignment"
            subtitle="Fields marked * are required."
            footer={
              <>
                <span className="muted">
                  {dirty ? 'Unsaved changes' : 'No changes yet'}
                  {errorKeys.length > 0 && ` · ${plural(errorKeys.length, 'error')}`}
                </span>
                <div className="btn-row">
                  <button type="button" className="btn btn--secondary" onClick={() => navigate('/reports')}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Save & notify'}
                  </button>
                </div>
              </>
            }
          >
            <div className="form-grid">
              <div className="span-2">
                <TextField label="Report title" required value={values.title} onChange={set('title')} error={errors.title} />
              </div>
              <div className="span-2">
                <TextArea label="Description" required value={values.description} onChange={set('description')} error={errors.description} />
              </div>
              <SelectField label="Priority" required value={values.priority} onChange={set('priority')} options={PRIORITIES} error={errors.priority} />
              <SelectField
                label="Status"
                required
                value={values.status}
                onChange={set('status')}
                options={REPORT_STATUSES}
                error={errors.status}
                hint={STATUS_HINTS[values.status]}
              />
              <div className="span-2">
                <SelectField
                  label="Assigned technician"
                  required={NEEDS_TECH.includes(values.status)}
                  value={values.technicianId}
                  onChange={set('technicianId')}
                  options={techOptions}
                  placeholder={values.status === 'New' ? 'Unassigned' : 'Select an option'}
                  error={errors.technicianId}
                />
              </div>
              <p className="span-2 hint-line">
                <WrenchIcon size={15} /> Available:{' '}
                {activeTechs.length
                  ? activeTechs.map((t) => `${fullName(t)} (${plural(openCounts[t.id] || 0, 'open report')})`).join(' · ')
                  : 'No active technicians'}
              </p>
              <p className="span-2 muted small">
                Saving changes notifies reporter {fullName(reporter)} and the assigned technician of updated information, priority, and assignment.
              </p>
            </div>
          </Panel>
        </form>

        <Panel title="Original report" className="side-panel">
          <div className="badge-row">
            <PriorityBadge priority={report.original.priority} />
            <StatusBadge status={report.original.status} />
          </div>
          <InfoRow label="Reporter">
            {fullName(reporter)} · {report.reporterId}
          </InfoRow>
          <InfoRow label="Contact email">{reporter?.email || '—'}</InfoRow>
          <InfoRow label="Location">
            {building?.name || 'Removed building'} · {report.location}
          </InfoRow>
          {report.photo ? (
            <figure className="evidence">
              <img src={report.photo} alt={`Evidence for ${report.title}`} />
              <figcaption>Evidence · {report.photoName || 'photo'}</figcaption>
            </figure>
          ) : (
            <InfoRow label="Evidence">No photo attached</InfoRow>
          )}
          <InfoRow label="Current technician">{currentTech ? fullName(currentTech) : 'Unassigned'}</InfoRow>
          <div className="info-row">
            <span>Activity</span>
            <ul className="activity">
              {report.activity.map((a, i) => (
                <li key={i}>
                  <strong>
                    {formatShortDateTime(a.at)} · {a.text}
                  </strong>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} labelledBy="delete-title">
        <span className="modal__icon">
          <TrashIcon size={20} />
        </span>
        <h2 id="delete-title">Delete this report?</h2>
        <p className="modal__text">The report and its activity history will be permanently removed.</p>
        <div className="modal__chip">
          {report.id} - {report.title}
        </div>
        <p className="modal__warn">This action cannot be undone. The reporter will no longer see this report in their history.</p>
        <div className="btn-row btn-row--end">
          <button className="btn btn--secondary" onClick={() => setConfirmDelete(false)}>
            Cancel
          </button>
          <button className="btn btn--danger" onClick={handleDelete}>
            Delete report
          </button>
        </div>
      </Modal>
    </>
  );
}
