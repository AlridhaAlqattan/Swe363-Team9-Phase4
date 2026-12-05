import { useEffect, useState } from 'react';
import * as api from '../api/index.js';
import {
  CalendarIcon,
  CheckIcon,
  CircleIcon,
  DownloadIcon,
  MinusIcon,
} from '../components/Icons.jsx';
import {
  LoadError,
  Loading,
  PageHeader,
  Panel,
  StatCard,
} from '../components/ui.jsx';
import { downloadCsv } from '../utils/format.js';

const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

// ---- Grouped bar chart (received vs resolved per week) ---------------------
function VolumeChart({ data }) {
  const W = 680, H = 230, padL = 36, padB = 34, padT = 20;
  const highestCount = Math.max(
  ...data.map((week) => Math.max(week.received, week.resolved))
  );
  const step = Math.max(1, Math.ceil(highestCount / 4));
  const max = step * 4;
  const plotH = H - padB - padT;
  const groupW = (W - padL) / data.length;
  const barW = Math.min(32, groupW / 4);
  const y = (v) => padT + plotH - (v / max) * plotH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Received and resolved reports by week">
      {[0, step, step * 2, step * 3, max].map((t) => (
        <g key={t}>
          <line x1={padL} x2={W} y1={y(t)} y2={y(t)} className="chart__grid" />
          <text x={padL - 10} y={y(t) + 4} className="chart__axis" textAnchor="end">
            {t}
          </text>
        </g>
      ))}
      {data.map((d, i) => {
        const cx = padL + groupW * i + groupW / 2;
        return (
          <g key={d.label}>
            <rect x={cx - barW - 4} y={y(d.received)} width={barW} height={y(0) - y(d.received)} rx="3" className="chart__bar" />
            <rect x={cx + 4} y={y(d.resolved)} width={barW} height={y(0) - y(d.resolved)} rx="3" className="chart__bar chart__bar--light" />
            <text x={cx - barW / 2 - 4} y={y(d.received) - 7} textAnchor="middle" className="chart__value">
              {d.received}
            </text>
            <text x={cx} y={H - 8} textAnchor="middle" className="chart__axis">
              {d.label}
            </text>
            <title>{`${d.label}: ${d.received} received, ${d.resolved} resolved`}</title>
          </g>
        );
      })}
    </svg>
  );
}

// ---- Line chart (weekly mean resolution time) ------------------------------
function ResolutionChart({ data }) {
  const W = 680, H = 160;
  const padL = 40, padR = 40, padB = 28, padT = 22;
  const max = Math.max(1, ...data.filter((days) => days !== null));
  const plotH = H - padB - padT;

  const x = (i) => padL + ((W - padL - padR) / (data.length - 1)) * i;
  const y = (days) => padT + plotH - (days / max) * plotH;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="chart"
      role="img"
      aria-label="Weekly mean resolution time in days"
    >
      {[0, max / 2, max].map((tick) => (
        <g key={tick}>
          <line
            x1={padL} x2={W - 10}
            y1={y(tick)} y2={y(tick)}
            className="chart__grid"
          />
          <text
            x={padL - 12} y={y(tick) + 4}
            className="chart__axis" textAnchor="end"
          >
            {Number(tick.toFixed(2))}d
          </text>
        </g>
      ))}

      {data.map((days, i) => (
        <g key={i}>
          {days !== null && (
            <>
              {i > 0 && data[i - 1] !== null && (
                <line
                  x1={x(i - 1)} y1={y(data[i - 1])}
                  x2={x(i)} y2={y(days)}
                  className="chart__line"
                />
              )}
              <circle cx={x(i)} cy={y(days)} r="3.5" className="chart__dot" />
              <text
                x={x(i)} y={y(days) - 10}
                textAnchor="middle" className="chart__value"
              >
                {days.toFixed(1)}d
              </text>
            </>
          )}

          <text x={x(i)} y={H - 6} textAnchor="middle" className="chart__axis">
            Week {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ---- Horizontal distribution bars -----------------------------------------
function Distribution({ items, total }) {
  return (
    <ul className="dist">
      {items.map((it) => (
        <li key={it.label}>
          <div className="dist__row">
            <span>
              {it.icon}
              {it.label}
            </span>
            <strong>
              {it.value} · {pct(it.value, total)}%
            </strong>
          </div>
          <div className="dist__track">
            <div className={`dist__fill dist__fill--${it.tone}`} style={{ width: `${pct(it.value, total)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Statistics() {
  const [month, setMonth] = useState(() => {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === 'year').value;
  const monthNumber = parts.find((part) => part.type === 'month').value;
  return `${year}-${monthNumber}`;
});

const [stats, setStats] = useState(null);

useEffect(() => {
  let cancelled = false;

  api.getStatistics(month)
    .then((data) => {
      if (!cancelled) setStats({ month, data });
    })
    .catch((error) => {
      if (!cancelled) setStats({ month, error: error.message });
    });

  return () => {
    cancelled = true;
  };
  }, [month]);

  if (stats?.month !== month) return <Loading />;
  if (stats.error) return <LoadError message={stats.error} />;

  const s = stats.data;
  const totalPriority = Object.values(s.priority).reduce((a, b) => a + b, 0);
  const totalStatus = Object.values(s.status).reduce((a, b) => a + b, 0);
  const maxOpen = Math.max(15, ...s.technicians.map((t) => t.open));
  const totalOpenAssigned = s.technicians.reduce((a, t) => a + t.open, 0);
  

  function exportSummary() {
    downloadCsv(`kfupm-statistics-${month}.csv`, [
      ['Metric', 'Value'],
      ['Period', s.label],
      ['Reports received', s.received],
      ['Reports resolved', s.resolved],
      ['Mean resolution time (days)', s.meanResolutionDays ?? ''],
      ['Reports with recorded resolution time', s.timed],
      ['Currently open from selected intake', s.open],
      [],
      ['Week', 'Received', 'Resolved'],
      ...s.weeklyVolume.map((w) => [w.label, w.received, w.resolved]),
      [],
      ['Priority', 'Reports'],
      ...Object.entries(s.priority),
      [],
      ['Status', 'Reports'],
      ...Object.entries(s.status),
      [],
      ['Technician', 'Open workload', 'Resolved from selected intake', 'Availability'],
      ...s.technicians.map((t) => [t.name, t.open, t.resolved, t.availability]),
    ]);
  }

  return (
    <>
      <PageHeader
        title="Statistics"
        subtitle="A clear view of maintenance demand and service performance."
        actions={
          <>
            <label className="btn btn--secondary date-select">
              <CalendarIcon size={16} />
              <input
                type="month"
                value={month}
                aria-label="Reporting period"
                onChange={(event) => {
                  const value = event.target.value;
                  if (/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value)) {
                    setMonth(value);
                  }
                }}
              />
            </label>
            <button className="btn btn--secondary" onClick={exportSummary}>
              <DownloadIcon size={16} /> Export summary
            </button>
          </>
        }
      />

      <p className="muted small">
        Reports submitted in {s.label} · Current status and assignment · Riyadh time
      </p>

      <div className="stats-grid stats-grid--4">
        <StatCard
          label="Reports received"
          value={s.received}
          hint={`${s.monthName} intake · ${s.receivedDelta >= 0 ? '+' : ''}${s.receivedDelta} vs ${s.prevMonthName}`}
        />
        <StatCard
          label="Reports resolved"
          value={s.resolved}
          hint={
            s.received
            ? `${pct(s.resolved, s.received)}% of ${s.monthName} intake`
            : 'No submissions this month'
          }
        />

        <StatCard
          label="Mean resolution time"
          value={s.meanResolutionDays === null ? '—' : `${s.meanResolutionDays} days`}
          hint={
            s.meanResolutionDelta === null
            ? `${s.timed} with a recorded duration`
            : `${s.meanResolutionDelta > 0 ? '+' : ''}${s.meanResolutionDelta} days vs ${s.prevMonthName}`
          }
        />

        <StatCard
          label="Currently open"
          value={s.open}
          hint={`${s.unassignedOpen} unassigned · ${s.open - s.unassignedOpen} with technicians`}
        />
      </div>

      <div className="charts-grid">
        <Panel title="Report volume" subtitle={`Received and currently resolved by submission week · ${s.monthName} intake`}>
          <div className="legend">
            <span>
              <i className="legend__swatch" /> Received · {s.received}
            </span>
            <span>
              <i className="legend__swatch legend__swatch--light" /> Resolved · {s.resolved}
            </span>
          </div>
          <VolumeChart data={s.weeklyVolume} />
        </Panel>

        <Panel title="Priority distribution" subtitle={`All ${s.received} reports · ${s.monthName} intake`}>
          <Distribution
            total={totalPriority}
            items={[
              { label: '! Critical', value: s.priority.Critical, tone: 'danger' },
              { label: '! High', value: s.priority.High, tone: 'warning' },
              { label: 'Medium', value: s.priority.Medium, tone: 'brand' },
              { label: 'Low', value: s.priority.Low, tone: 'muted' },
            ]}
          />
        </Panel>

        <Panel title="Resolution time" subtitle={`Mean duration by submission week · ${s.monthName}`}>
          <ResolutionChart data={s.resolutionWeekly} />
          <p className="muted small">{s.timed} of {s.resolved} resolved reports have a recorded completion time.</p>
        </Panel>

        <Panel title="Status distribution" 	subtitle={`${s.monthName} intake · Current status`}>
          <Distribution
            total={totalStatus}
            items={[
              { label: 'Resolved', value: s.status.Resolved, tone: 'brand', icon: <CheckIcon size={12} /> },
              { label: 'Assigned', value: s.status.Assigned, tone: 'brand-mid' },
              { label: 'In progress', value: s.status['In progress'], tone: 'brand-soft' },
              { label: 'New', value: s.status.New, tone: 'muted', icon: <CircleIcon size={11} /> },
            ]}
          />
        </Panel>
      </div>

      <section className="card table-card">
        <header className="panel__head">
          <h2>Technician workload</h2>
          <p>Current assignments among reports submitted in {s.monthName}</p>
        </header>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Technician</th>
                <th>Open workload · {totalOpenAssigned} assigned reports</th>
                <th>Resolved from {s.monthName} intake</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {s.technicians.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong>{t.name}</strong>
                  </td>
                  <td>
                    <div className="workload">
                      <div className="dist__track">
                        <div className="dist__fill dist__fill--brand" style={{ width: `${(t.open / maxOpen) * 100}%` }} />
                      </div>
                      <strong>{t.open}</strong>
                    </div>
                  </td>
                  <td>{t.resolved} reports</td>
                  <td>
                    <span className={`badge ${t.availability === 'Active' ? 'badge--success' : 'badge--muted'}`}>
                      {t.availability === 'Active' ? <CheckIcon size={12} /> : <MinusIcon size={12} />}
                      {t.availability}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="page-footnote">
        Open reports include New, Assigned, and In progress. Technician workload
        excludes the {s.unassignedOpen} open reports awaiting assignment.
      </p>
    </>
  );
}
