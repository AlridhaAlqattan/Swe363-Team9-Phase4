import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleIcon,
  InfoIcon,
  MinusIcon,
  SearchIcon,
} from './Icons.jsx';

// ---- Page header -----------------------------------------------------------
export function PageHeader({ title, subtitle, back, actions, meta }) {
  return (
    <div className="page-header">
      {back && (
        <Link to={back.to} className="back-link">
          <ArrowLeftIcon size={14} /> {back.label}
        </Link>
      )}
      <div className="page-header__row">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="page-header__sub">{subtitle}</p>}
        </div>
        <div className="page-header__actions">
          {meta}
          {actions}
        </div>
      </div>
    </div>
  );
}

// ---- Stat card -------------------------------------------------------------
export function StatCard({ label, value, hint }) {
  return (
    <div className="card stat-card">
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">{value}</span>
      <span className="stat-card__hint">{hint}</span>
    </div>
  );
}

// ---- Alerts ----------------------------------------------------------------
const ALERT_ICONS = { error: AlertCircleIcon, success: CheckCircleIcon, info: InfoIcon };

export function Alert({ tone = 'info', title, children, action, onDismiss }) {
  const Icon = ALERT_ICONS[tone];
  return (
    <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon size={18} className="alert__icon" />
      <div className="alert__body">
        {title && <strong>{title}</strong>}
        {children && <p>{children}</p>}
      </div>
      {action}
      {onDismiss && (
        <button className="alert__close" onClick={onDismiss} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}

// ---- Badges ----------------------------------------------------------------
export function StatusBadge({ status }) {
  const map = {
    Active: { cls: 'badge--success', icon: <CheckIcon size={12} strokeWidth={2.4} /> },
    Inactive: { cls: 'badge--muted', icon: <MinusIcon size={12} strokeWidth={2.4} /> },
    New: { cls: 'badge--brand', icon: <CircleIcon size={11} strokeWidth={2.6} /> },
    Assigned: { cls: 'badge--brand', icon: null },
    'In progress': { cls: 'badge--brand', icon: null },
    Resolved: { cls: 'badge--success', icon: <CheckIcon size={12} strokeWidth={2.4} /> },
  };
  const { cls, icon } = map[status] || { cls: 'badge--muted' };
  return (
    <span className={`badge ${cls}`}>
      {icon}
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  if (!priority) return <span className="badge badge--muted">Not set</span>;
  const urgent = priority === 'Critical' || priority === 'High';
  const cls = { Critical: 'badge--danger', High: 'badge--warning', Medium: 'badge--brand', Low: 'badge--muted' }[priority];
  return (
    <span className={`badge ${cls}`}>
      {urgent && '! '}
      {priority}
    </span>
  );
}

export const Tag = ({ children }) => <span className="tag">{children}</span>;

// ---- Toolbar controls ------------------------------------------------------
export function SearchInput({ value, onChange, placeholder }) {
  return (
    <label className="search">
      <SearchIcon size={16} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  );
}

export function FilterSelect({ value, onChange, options, allLabel, label }) {
  return (
    <label className="filter">
      <ChevronDownIcon size={16} />
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label || allLabel}>
        {allLabel && <option value="">{allLabel}</option>}
        {options.map((o) => {
          const opt = typeof o === 'string' ? { value: o, label: o } : o;
          return (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          );
        })}
      </select>
    </label>
  );
}

export function Pagination({ page, pageCount, onChange }) {
  return (
    <div className="pagination">
      <button className="btn btn--secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span className="pagination__page" aria-current="page">
        {page}
      </span>
      <button className="btn btn--secondary" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </div>
  );
}

export function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="table__empty">
        {children}
      </td>
    </tr>
  );
}

// ---- Form fields -----------------------------------------------------------
function FieldShell({ id, label, required, error, hint, success, children }) {
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      {label && (
        <label htmlFor={id} className="field__label">
          {label}
          {required && ' *'}
        </label>
      )}
      <div className="field__control">
        {children}
        {error && <AlertCircleIcon size={16} className="field__error-icon" />}
      </div>
      {error ? (
        <p className="field__msg field__msg--error" id={`${id}-msg`}>
          Error: {error}
        </p>
      ) : success ? (
        <p className="field__msg field__msg--success" id={`${id}-msg`}>
          <CheckIcon size={12} /> {success}
        </p>
      ) : hint ? (
        <p className="field__msg" id={`${id}-msg`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({ label, required, error, hint, success, value, onChange, inputRef, ...rest }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint} success={success}>
      <input
        id={id}
        ref={inputRef}
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error || hint || success ? `${id}-msg` : undefined}
        {...rest}
      />
    </FieldShell>
  );
}

export function TextArea({ label, required, error, hint, value, onChange, rows = 4, ...rest }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <textarea
        id={id}
        className="input textarea"
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        {...rest}
      />
    </FieldShell>
  );
}

export function SelectField({ label, required, error, hint, value, onChange, options, placeholder = 'Select an option', ...rest }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <select
        id={id}
        className={`input select ${value ? '' : 'is-placeholder'}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const opt = typeof o === 'string' ? { value: o, label: o } : o;
          return (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          );
        })}
      </select>
      <ChevronDownIcon size={16} className="select__chevron" />
    </FieldShell>
  );
}

// ---- Panels ----------------------------------------------------------------
export function Panel({ title, subtitle, children, footer, className = '' }) {
  return (
    <section className={`card panel ${className}`}>
      {(title || subtitle) && (
        <header className="panel__head">
          {title && <h2>{title}</h2>}
          {subtitle && <p>{subtitle}</p>}
        </header>
      )}
      <div className="panel__body">{children}</div>
      {footer && <footer className="panel__foot">{footer}</footer>}
    </section>
  );
}

export function InfoRow({ label, children }) {
  return (
    <div className="info-row">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}

export function Note({ children }) {
  return (
    <div className="note">
      <InfoIcon size={16} />
      <span>{children}</span>
    </div>
  );
}

// ---- Modal -----------------------------------------------------------------
export function Modal({ open, onClose, children, labelledBy }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    ref.current?.querySelector('button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={labelledBy} ref={ref}>
        {children}
      </div>
    </div>
  );
}

// ---- Load error (server down, network problem, …) --------------------------
export function LoadError({ title = 'Couldn’t load this page', message, back }) {
  return (
    <>
      {back && <PageHeader title={title} back={back} />}
      <Alert
        tone="error"
        title={back ? message : title}
        action={
          <button className="btn btn--secondary" onClick={() => window.location.reload()}>
            Try again
          </button>
        }
      >
        {back ? null : message}
      </Alert>
    </>
  );
}

// ---- Loading ---------------------------------------------------------------
export function Loading() {
  return <div className="loading">Loading…</div>;
}
