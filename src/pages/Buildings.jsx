import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../api/index.js';
import { BUILDING_CATEGORIES } from '../data/mockData.js';
import { PlusIcon, TrashIcon } from '../components/Icons.jsx';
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
  Tag,
} from '../components/ui.jsx';
import { fullName, plural } from '../utils/format.js';
import { useFlash } from '../utils/useFlash.js';

const PAGE_SIZE = 7;

export default function Buildings() {
  const [buildings, setBuildings] = useState(null);
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(null); // null = page holding the highlighted row, else 1
  const [toRemove, setToRemove] = useState(null);
  const [removeError, setRemoveError] = useState('');
  const [removing, setRemoving] = useState(false);
  const [flash, setFlash] = useFlash();
  const [loadError, setLoadError] = useState('');

  function load() {
    return Promise.all([api.getBuildings(), api.getUsers()])
      .then(([b, u]) => {
        setBuildings(b);
        setUsers(u);
      })
      .catch((err) => setLoadError(err.message));
  }
  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!buildings) return [];
    const q = query.trim().toLowerCase();
    return buildings.filter(
      (b) => (!q || b.name.toLowerCase().includes(q) || b.number.toLowerCase().includes(q)) && (!category || b.category === category)
    );
  }, [buildings, query, category]);

  // Changing a filter goes back to page 1.
  const resetPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  if (loadError) return <LoadError message={loadError} />;
  if (!buildings) return <Loading />;

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // After a save, open the page that contains the updated row.
  const highlightIdx = flash?.highlightId ? filtered.findIndex((x) => x.id === flash.highlightId) : -1;
  const autoPage = highlightIdx >= 0 ? Math.floor(highlightIdx / PAGE_SIZE) + 1 : 1;
  const current = Math.min(page ?? autoPage, pageCount); // clamp, e.g. after the last row on a page is removed
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const categories = new Set(buildings.map((b) => b.category)).size;
  const openReports = buildings.reduce((s, b) => s + b.openReports, 0);
  const buildingsWithOpen = buildings.filter((b) => b.openReports > 0).length;
  const contactName = (id) => fullName(users.find((u) => u.id === id));

  function askRemove(b) {
    setRemoveError('');
    setToRemove(b);
  }

  async function confirmRemove() {
    setRemoving(true);
    try {
      await api.deleteBuilding(toRemove.id);
      setFlash({ title: 'Building removed', message: `${toRemove.name} (${toRemove.number}) was removed from the building register.` });
      setToRemove(null);
      await load();
    } catch (err) {
      setRemoveError(err.message);
    } finally {
      setRemoving(false);
    }
  }

  const blocked = toRemove && toRemove.openReports > 0;

  return (
    <>
      <PageHeader
        title="Building management"
        subtitle="Maintain building details and organize your service locations."
        actions={
          <Link to="/buildings/new" className="btn btn--primary">
            <PlusIcon size={16} /> Add building
          </Link>
        }
      />

      {flash && (
        <Alert tone="success" title={flash.title} onDismiss={() => setFlash(null)}>
          {flash.message}
        </Alert>
      )}

      <div className="stats-grid stats-grid--3">
        <StatCard label="Registered buildings" value={buildings.length} hint="Campus service locations" />
        <StatCard label="Building categories" value={categories} hint="Across the building register" />
        <StatCard label="Open reports" value={openReports} hint={`Across ${plural(buildingsWithOpen, 'building')}`} />
      </div>

      <section className="card table-card">
        <div className="toolbar">
          <SearchInput value={query} onChange={resetPage(setQuery)} placeholder="Search name or building number" />
          <FilterSelect value={category} onChange={resetPage(setCategory)} options={BUILDING_CATEGORIES} allLabel="All categories" />
          <span className="toolbar__count">{plural(filtered.length, 'building')}</span>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Building name</th>
                <th>Number</th>
                <th>Category</th>
                <th>Open reports</th>
                <th>Site contact</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className={flash?.highlightId === b.id ? 'is-highlight' : ''}>
                  <td>
                    <strong>{b.name}</strong>
                  </td>
                  <td>{b.number}</td>
                  <td>
                    <Tag>{b.category}</Tag>
                  </td>
                  <td>{plural(b.openReports, 'report')}</td>
                  <td>{contactName(b.contactId)}</td>
                  <td>
                    <div className="actions">
                      <Link className="link link--strong" to={`/buildings/${b.id}/edit`}>
                        Edit
                      </Link>
                      <button className="link link--danger" onClick={() => askRemove(b)}>
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!rows.length && <EmptyRow colSpan={6}>No buildings match these filters.</EmptyRow>}
            </tbody>
          </table>
        </div>

        <div className="table-foot">
          <span>
            Showing {filtered.length ? (current - 1) * PAGE_SIZE + 1 : 0}–{Math.min(current * PAGE_SIZE, filtered.length)} of {plural(filtered.length, 'building')}
          </span>
          <Pagination page={current} pageCount={pageCount} onChange={setPage} />
        </div>
      </section>

      <p className="page-footnote">Buildings with linked reports cannot be removed. Resolve or relocate those reports first.</p>

      <Modal open={!!toRemove} onClose={() => setToRemove(null)} labelledBy="remove-title">
        {toRemove && (
          <>
            <span className="modal__icon">
              <TrashIcon size={20} />
            </span>
            <h2 id="remove-title">{blocked ? 'This building can’t be removed yet' : 'Remove this building?'}</h2>
            <p className="modal__text">
              {blocked
                ? `${toRemove.name} has ${plural(toRemove.openReports, 'open report')}. Resolve or relocate them first.`
                : `${toRemove.name} will be removed from the building register. It has no linked maintenance reports.`}
            </p>
            <div className="modal__chip">
              {toRemove.name} - {toRemove.number}
            </div>
            {!blocked && (
              <p className="modal__warn">This action cannot be undone. Users will no longer be able to submit reports for this building.</p>
            )}
            {removeError && <p className="modal__warn">{removeError}</p>}
            <div className="btn-row btn-row--end">
              <button className="btn btn--secondary" onClick={() => setToRemove(null)}>
                {blocked ? 'Close' : 'Cancel'}
              </button>
              {!blocked && (
                <button className="btn btn--danger" onClick={confirmRemove} disabled={removing}>
                  {removing ? 'Removing…' : 'Remove building'}
                </button>
              )}
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
