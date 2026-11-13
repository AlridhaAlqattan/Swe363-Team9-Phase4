import { useEffect, useState } from 'react';
import * as api from '../api/index.js';
import { ArrowDownIcon, ArrowUpIcon, CalendarIcon, CheckIcon, CircleIcon, DownloadIcon, InfoIcon, MinusIcon } from '../components/Icons.jsx';
import { Loading, PageHeader, Panel, StatCard } from '../components/ui.jsx';
import { downloadCsv } from '../utils/format.js';

const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

// ---- Grouped bar chart (received vs resolved per week) ---------------------
function VolumeChart({ data }) {
  const W = 680, H = 230, padL = 36, padB = 34, padT = 20;
  const max = 40;
  const plotH = H - padB - padT;
  const groupW = (W - padL) / data.length;
  const barW = Math.min(32, groupW / 4);
  const y = (v) => padT + plotH - (v / max) * plotH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Received and resolved reports by week">
      {[0, 10, 20, 30, 40].map((t) => (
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
  const W = 680, H = 160, padL = 40, padR = 40, padB = 28, padT = 22;
  const min = 2, max = 5;
  const plotH = H - padB - padT;
  const x = (i) => padL + ((W - padL - padR) / (data.length - 1)) * i;
  const y = (v) => padT + plotH - ((Math.max(min, v) - min) / (max - min)) * plotH;
  const points = data.map((v, i) => `${x(i)},${y(v)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Weekly mean resolution time in days">
      {[2, 3, 4, 5].map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - 10} y1={y(t)} y2={y(t)} className="chart__grid" />
          <text x={padL - 12} y={y(t) + 4} className="chart__axis" textAnchor="end">
            {t}d
          </text>
        </g>
      ))}
      <polyline points={points} className="chart__line" />
      {data.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r="3.5" className="chart__dot" />
          <text x={x(i)} y={y(v) - 10} textAnchor="middle" className="chart__value">
            {v.toFixed(1)}d
          </text>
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
  const [month, setMonth] = useState(api.statisticMonths[0].key);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api.getStatistics(month).then((data) => !cancelled && setStats({ month, data }));
    return () => {
      cancelled = true;
    };
  }, [month]);

  if (stats?.month !== month) return <Loading />;

  const s = stats.data;
  const totalPriority = Object.values(s.priority).reduce((a, b) => a + b, 0);
  const totalStatus = Object.values(s.status).reduce((a, b) => a + b, 0);
  const maxOpen = Math.max(15, ...s.technicians.map((t) => t.open));
  const totalOpenAssigned = s.technicians.reduce((a, t) => a + t.open, 0);
  const avgRes = s.resolutionWeekly.reduce((a, b) => a + b, 0) / s.resolutionWeekly.length;

  function exportSummary() {
    downloadCsv(`kfupm-statistics-${month}.csv`, [
      ['Metric', 'Value'],
      ['Period', s.label],
      ['Reports received', s.received],
      ['Reports resolved', s.resolved],
      ['Mean resolution time (days)', s.meanResolutionDays],
      ['Open at month end', s.openAtMonthEnd],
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
      ['Technician', 'Open workload', `Resolved in ${s.monthName}`, 'Availability'],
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
              <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Reporting period">
                {api.statisticMonths.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn--secondary" onClick={exportSummary}>
              <DownloadIcon size={16} /> Export summary
            </button>
          </>
        }
      />

      <div className="banner-info">
        <InfoIcon size={16} />
        <span>
          Illustrative statistics · Sample data for {s.monthName} 2026, not live system performance.
        </span>
        <strong>Monthly view</strong>
      </div>

      <div className="stats-grid stats-grid--4">
        <StatCard
          label="Reports received"
          value={s.received}
          hint={`${s.monthName} intake · ${s.receivedDelta >= 0 ? '+' : ''}${s.receivedDelta} vs ${s.prevMonthName}`}
        />
        <StatCard label="Reports resolved" value={s.resolved} hint={`${((s.resolved / s.received) * 100).toFixed(1)}% of ${s.monthName} intake`} />
        <StatCard
          label="Mean resolution time"
          value={`${s.meanResolutionDays} days`}
          hint={
            <>
              {s.meanResolutionDelta < 0 ? <ArrowDownIcon size={12} /> : <ArrowUpIcon size={12} />} {Math.abs(s.meanResolutionDelta)} days vs{' '}
              {s.prevMonthName}
            </>
          }
        />
        <StatCard label="Open at month end" value={s.openAtMonthEnd} hint={`${s.openNew} new · ${s.openWithTechnicians} with technicians`} />
      </div>

      <div className="charts-grid">
        <Panel title="Report volume" subtitle={`Received and resolved reports by week · ${s.monthName} intake`}>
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

        <Panel title="Resolution time" subtitle={`Weekly mean · Resolved ${s.monthName} reports`}>
          <ResolutionChart data={s.resolutionWeekly} />
          <p className="muted small">Mean time from submission to resolution · Monthly average: {avgRes.toFixed(1)} days</p>
        </Panel>

        <Panel title="Status distribution" subtitle={`${s.monthName} intake · At month end`}>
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
          <p>Assigned and in-progress reports at month end · Resolved reports from {s.monthName} intake</p>
        </header>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Technician</th>
                <th>Open workload · {totalOpenAssigned} assigned reports</th>
                <th>Resolved in {s.monthName}</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {s.technicians.map((t) => (
                <tr key={t.name}>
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
        Definitions: Open = New + Assigned + In progress. Resolution rate = resolved ÷ received. Workload excludes {s.openNew} unassigned reports. All figures are illustrative.
      </p>
    </>
  );
}
