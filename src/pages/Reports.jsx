import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../api/index.js';
import { PRIORITIES, REPORT_STATUSES } from '../data/mockData.js';
import { ArrowRightIcon, CheckIcon, DownloadIcon } from '../components/Icons.jsx';
import {
  Alert,
  EmptyRow,
  FilterSelect,
  LoadError,
  Loading,
  PageHeader,
  Pagination,
  PriorityBadge,
  SearchInput,
  StatCard,
  StatusBadge,
} from '../components/ui.jsx';
import { downloadCsv, formatDate, formatDateTime, fullName, plural } from '../utils/format.js';
import { useFlash } from '../utils/useFlash.js';

const PAGE_SIZE = 7;
// "This week" = the last 7 days, including today.
const DAY = 24 * 60 * 60 * 1000;
const RANGES = [
  { value: 'week', label: 'This week', days: 7 },
  { value: 'month', label: 'Last 30 days', days: 30 },
  { value: 'all', label: 'All time', days: Infinity },
];

function rangeStart(range, today) {
  const days = RANGES.find((r) => r.value === range).days;
  if (days === Infinity) return null;
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  return new Date(start.getTime() - (days - 1) * DAY);
}

function inRange(iso, range, today) {
  const start = rangeStart(range, today);
  return !start || new Date(iso) >= start;
}

export default function Reports() {
  const [today] = useState(() => new Date());
  const [reports, setReports] = useState(null);
  const [users, setUsers] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [range, setRange] = useState('week');
  const [page, setPage] = useState(null); // null = page holding the highlighted row, else 1
  const [flash, setFlash] = useFlash();
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    Promise.all([api.getReports(), api.getUsers(), api.getBuildings()])
      .then(([r, u, b]) => {
        setReports(r);
        setUsers(u);
        setBuildings(b);
      })
      .catch((err) => setLoadError(err.message));
  }, []);

  const userName = (id) => fullName(users.find((u) => u.id === id));
  const buildingName = (id) => buildings.find((b) => b.id === id)?.name || 'Removed building';

  const inPeriod = useMemo(() => (reports || []).filter((r) => inRange(r.submittedAt, range, today)), [reports, range, today]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inPeriod
      .filter(
        (r) =>
          (!q || r.id.toLowerCase().includes(q) || r.title.toLowerCase().includes(q)) &&
          (!priority || r.priority === priority) &&
          (!status || r.status === status)
      )
      .sort((a, b) => b.id.localeCompare(a.id));
  }, [inPeriod, query, priority, status]);

  // Changing a filter goes back to page 1.
  const resetPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  if (loadError) return <LoadError message={loadError} />;
  if (!reports) return <Loading />;

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // After a save, open the page that contains the updated row.
  const highlightIdx = flash?.highlightId ? filtered.findIndex((x) => x.id === flash.highlightId) : -1;
  const autoPage = highlightIdx >= 0 ? Math.floor(highlightIdx / PAGE_SIZE) + 1 : 1;
  const current = Math.min(page ?? autoPage, pageCount); // clamp, e.g. after the last row on a page is removed
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const rangeLabel = RANGES.find((r) => r.value === range).label;

  const open = reports.filter((r) => r.status !== 'Resolved');
  const resolved = reports.length - open.length;
  const critical = open.filter((r) => r.priority === 'Critical').length;
  const unassigned = open.filter((r) => !r.technicianId).length;

  function exportReports() {
    downloadCsv('kfupm-reports.csv', [
      ['Report ID', 'Title', 'Priority', 'Status', 'Reporter', 'Building', 'Location', 'Technician', 'Submitted'],
      ...filtered.map((r) => [
        r.id, r.title, r.priority, r.status, userName(r.reporterId), buildingName(r.buildingId), r.location,
        r.technicianId ? userName(r.technicianId) : 'Unassigned', formatDateTime(r.submittedAt),
      ]),
    ]);
  }

  return (
    <>
      <PageHeader
        title="Reports management"
        subtitle="Review maintenance issues, set priorities, and coordinate technicians."
        actions={
          <button className="btn btn--secondary" onClick={exportReports}>
            <DownloadIcon size={16} /> Export reports
          </button>
        }
      />

      {flash ? (
        <Alert tone="success" title={flash.title} onDismiss={() => setFlash(null)}>
          {flash.message}
        </Alert>
      ) : (
        <div className="stats-grid stats-grid--4">
          <StatCard label="Reports this week" value={reports.filter((r) => inRange(r.submittedAt, 'week', today)).length} hint={`${formatDate(rangeStart('week', today))} – ${formatDate(today)}`} />
          <StatCard label="Open reports" value={open.length} hint={`${plural(resolved, 'report')} resolved`} />
          <StatCard label="Critical priority" value={critical} hint={critical ? 'Immediate attention needed' : 'Nothing critical right now'} />
          <StatCard label="Unassigned" value={unassigned} hint="Awaiting technician assignment" />
        </div>
      )}

      <section className="card table-card">
        <div className="toolbar">
          <SearchInput value={query} onChange={resetPage(setQuery)} placeholder="Search report ID or title" />
          <FilterSelect value={priority} onChange={resetPage(setPriority)} options={PRIORITIES} allLabel="All priorities" />
          <FilterSelect value={status} onChange={resetPage(setStatus)} options={REPORT_STATUSES} allLabel="All statuses" />
          <FilterSelect value={range} onChange={resetPage(setRange)} options={RANGES} label="Period" />
          <span className="toolbar__count">{plural(filtered.length, 'report')}</span>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Report</th>
                <th>Priority</th>
                <th>Reporter</th>
                <th>Building</th>
                <th>Status</th>
                <th>Technician</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const updated = flash?.highlightId === r.id;
                return (
                  <tr key={r.id} className={updated ? 'is-highlight' : ''}>
                    <td>
                      <div className="cell-stack cell-stack--reverse">
                        <span>
                          {r.id}
                          {updated && ' · Updated'}
                        </span>
                        <strong>{r.title}</strong>
                      </div>
                    </td>
                    <td>
                      <PriorityBadge priority={r.priority} />
                    </td>
                    <td>{userName(r.reporterId)}</td>
                    <td>{buildingName(r.buildingId)}</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td className={r.technicianId ? '' : 'muted'}>{r.technicianId ? userName(r.technicianId) : 'Unassigned'}</td>
                    <td>
                      <Link className="link link--strong" to={`/reports/${r.id}`}>
                        View <ArrowRightIcon size={14} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {!rows.length && <EmptyRow colSpan={7}>No reports match these filters.</EmptyRow>}
            </tbody>
          </table>
        </div>

        <div className="table-foot">
          <span>
            Showing {filtered.length ? (current - 1) * PAGE_SIZE + 1 : 0}–{Math.min(current * PAGE_SIZE, filtered.length)} of {plural(filtered.length, 'report')} · {rangeLabel}
          </span>
          <Pagination page={current} pageCount={pageCount} onChange={setPage} />
        </div>
      </section>

      {flash?.details ? (
        <section className="card summary-strip">
          <div>
            <span className="muted small">Information updated</span>
            <p>{flash.details.updated}</p>
          </div>
          <div>
            <span className="muted small">Notification delivery</span>
            <p>
              {flash.details.notified.map((n, i) => (
                <span key={n.name}>
                  {i > 0 && <span className="muted"> / </span>}
                  <CheckIcon size={13} /> {n.name} · {n.role}{' '}
                </span>
              ))}
            </p>
          </div>
        </section>
      ) : (
        <p className="page-footnote">Critical = immediate risk · High = urgent · Medium = routine · Low = minor. Select View to edit or delete a report.</p>
      )}
    </>
  );
}
