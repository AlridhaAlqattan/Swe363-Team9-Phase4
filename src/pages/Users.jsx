import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../api/index.js';
import { ROLES, USER_STATUSES } from '../data/mockData.js';
import { useAuth } from '../context/auth.js';
import { ArrowRightIcon, DownloadIcon, PlusIcon, TrashIcon } from '../components/Icons.jsx';
import {
  Alert,
  EmptyRow,
  FilterSelect,
  LoadError,
  Loading,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  StatCard,
  StatusBadge,
} from '../components/ui.jsx';
import { downloadCsv, formatDate, fullName, plural } from '../utils/format.js';
import { useFlash } from '../utils/useFlash.js';

const PAGE_SIZE = 8;

export default function Users() {
  const [users, setUsers] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(null); // null = page holding the highlighted row, else 1
  const [flash, setFlash] = useFlash();
  const [loadError, setLoadError] = useState('');
  const { user: me } = useAuth();
  const [toRemove, setToRemove] = useState(null);
  const [removeError, setRemoveError] = useState('');
  const [removing, setRemoving] = useState(false);

  function load() {
    return Promise.all([api.getUsers(), api.getBuildings()])
      .then(([u, b]) => {
        setUsers(u);
        setBuildings(b);
      })
      .catch((err) => setLoadError(err.message));
  }
  useEffect(() => {
    load();
  }, []);

  const buildingName = (id) => (id ? buildings.find((b) => b.id === id)?.name || '—' : 'All buildings');

  const filtered = useMemo(() => {
    if (!users) return [];
    const q = query.trim().toLowerCase();
    return users.filter(
      (u) =>
        (!q || fullName(u).toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
        (!role || u.role === role) &&
        (!status || u.status === status)
    );
  }, [users, query, role, status]);

  // Changing a filter goes back to page 1.
  const resetPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  if (loadError) return <LoadError message={loadError} />;
  if (!users) return <Loading />;

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // After a save, open the page that contains the updated row.
  const highlightIdx = flash?.highlightId ? filtered.findIndex((x) => x.id === flash.highlightId) : -1;
  const autoPage = highlightIdx >= 0 ? Math.floor(highlightIdx / PAGE_SIZE) + 1 : 1;
  const current = Math.min(page ?? autoPage, pageCount); // clamp, e.g. after the last row on a page is removed
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const active = users.filter((u) => u.status === 'Active').length;
  const techs = users.filter((u) => u.role === 'Technician');
  const availableTechs = techs.filter((t) => t.status === 'Active').length;

  // Why a user can't be removed right now (null = they can).
  function removeBlocker(u) {
    if (u.id === me?.id) return 'You can’t remove your own account.';
    const otherAdmins = users.filter((x) => x.id !== u.id && x.role === 'Administrator' && x.status === 'Active').length;
    if (u.role === 'Administrator' && u.status === 'Active' && otherAdmins === 0) {
      return 'This is the last active administrator. Add another administrator first.';
    }
    const links = [
      u.openReports && plural(u.openReports, 'open report') + ' they submitted',
      u.openAssignments && plural(u.openAssignments, 'open report') + ' assigned to them',
    ].filter(Boolean);
    if (links.length) {
      return `${u.firstName} has ${links.join(' and ')}. Resolve or reassign them first, or set the account to Inactive.`;
    }
    return null;
  }

  async function confirmRemove() {
    setRemoving(true);
    try {
      await api.deleteUser(toRemove.id);
      setFlash({ title: 'User removed', message: `${fullName(toRemove)} (${toRemove.email}) was removed and can no longer sign in.` });
      setToRemove(null);
      await load();
    } catch (err) {
      setRemoveError(err.message);
    } finally {
      setRemoving(false);
    }
  }

  const blocker = toRemove && removeBlocker(toRemove);

  function exportUsers() {
    downloadCsv('kfupm-users.csv', [
      ['User ID', 'First name', 'Last name', 'Email', 'Phone', 'Role', 'Building access', 'Status', 'Last sign in'],
      ...filtered.map((u) => [u.id, u.firstName, u.lastName, u.email, u.phone, u.role, buildingName(u.buildingId), u.status, formatDate(u.lastSignIn)]),
    ]);
  }

  return (
    <>
      <PageHeader
        title="User Management"
        subtitle="Manage registered accounts and access to building services."
        actions={
          <>
            <button className="btn btn--secondary" onClick={exportUsers}>
              <DownloadIcon size={16} /> Export users
            </button>
            <Link to="/users/new" className="btn btn--primary">
              <PlusIcon size={16} /> Add user
            </Link>
          </>
        }
      />

      {flash ? (
        <Alert tone="success" title={flash.title} onDismiss={() => setFlash(null)}>
          {flash.message}
        </Alert>
      ) : (
        <div className="stats-grid stats-grid--3">
          <StatCard label="Registered users" value={users.length} hint="All registered accounts" />
          <StatCard label="Active accounts" value={active} hint={`${plural(users.length - active, 'account')} inactive`} />
          <StatCard label="Technicians" value={techs.length} hint={`${availableTechs} available for assignment`} />
        </div>
      )}

      <section className="card table-card">
        <div className="toolbar">
          <SearchInput value={query} onChange={resetPage(setQuery)} placeholder="Search name or email" />
          <FilterSelect value={role} onChange={resetPage(setRole)} options={ROLES} allLabel="All roles" />
          <FilterSelect value={status} onChange={resetPage(setStatus)} options={USER_STATUSES} allLabel="All statuses" />
          <span className="toolbar__count">{plural(filtered.length, 'registered user')}</span>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Building access</th>
                <th>Status</th>
                <th>Last sign in</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => {
                const updated = flash?.highlightId === u.id;
                return (
                  <tr key={u.id} className={updated ? 'is-highlight' : ''}>
                    <td>
                      <div className="cell-stack">
                        <strong>
                          {fullName(u)}
                          {updated && <span className="muted"> · {flash.highlightLabel || 'Updated'}</span>}
                        </strong>
                        <span>{u.email}</span>
                      </div>
                    </td>
                    <td>{u.role}</td>
                    <td>{buildingName(u.buildingId)}</td>
                    <td>
                      <StatusBadge status={u.status} />
                    </td>
                    <td>{formatDate(u.lastSignIn)}</td>
                    <td>
                      <div className="actions">
                        <Link className="link link--strong" to={`/users/${u.id}/edit`}>
                          Edit <ArrowRightIcon size={14} />
                        </Link>
                        {u.id !== me?.id && (
                          <button
                            className="link link--danger"
                            onClick={() => {
                              setRemoveError('');
                              setToRemove(u);
                            }}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!rows.length && <EmptyRow colSpan={6}>No users match these filters.</EmptyRow>}
            </tbody>
          </table>
        </div>

        <div className="table-foot">
          <span>
            Showing {filtered.length ? (current - 1) * PAGE_SIZE + 1 : 0}–{Math.min(current * PAGE_SIZE, filtered.length)} of{' '}
            {plural(filtered.length, 'registered user')}
          </span>
          <Pagination page={current} pageCount={pageCount} onChange={setPage} />
        </div>
      </section>

      <p className="page-footnote">
        Select Edit to review account details. Inactive users cannot sign in or receive new assignments. Users with open reports cannot be removed — set them to Inactive instead.
      </p>

      <Modal open={!!toRemove} onClose={() => setToRemove(null)} labelledBy="remove-user-title">
        {toRemove && (
          <>
            <span className="modal__icon">
              <TrashIcon size={20} />
            </span>
            <h2 id="remove-user-title">{blocker ? 'This user can’t be removed yet' : 'Remove this user?'}</h2>
            <p className="modal__text">
              {blocker || `${fullName(toRemove)} will be deleted from the database and will no longer be able to sign in.`}
            </p>
            <div className="modal__chip">
              {fullName(toRemove)} · {toRemove.role} · {toRemove.id}
            </div>
            {!blocker && (
              <p className="modal__warn">This action cannot be undone. To keep the account’s history, set it to Inactive instead.</p>
            )}
            {removeError && <p className="modal__warn">{removeError}</p>}
            <div className="btn-row btn-row--end">
              <button className="btn btn--secondary" onClick={() => setToRemove(null)}>
                {blocker ? 'Close' : 'Cancel'}
              </button>
              {!blocker && (
                <button className="btn btn--danger" onClick={confirmRemove} disabled={removing}>
                  {removing ? 'Removing…' : 'Remove user'}
                </button>
              )}
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
