import { FiAlertCircle, FiCheckCircle, FiChevronLeft, FiChevronRight, FiInbox } from 'react-icons/fi'

export function StatusBadge({ status }) {
  return <span className={`status status-${status.toLowerCase().replace(/\s+/g, '-')}`}>{status}</span>
}

export function PriorityBadge({ priority }) {
  return <span className={`priority priority-${priority.toLowerCase()}`}>{priority}</span>
}

export function FieldError({ children, id }) {
  return children ? <span className="field-error" id={id} role="alert"><FiAlertCircle aria-hidden="true" /> {children}</span> : null
}

export function SuccessCard({ title, subtitle, children }) {
  return <div className="success-layout">
    <div className="success-card"><span className="success-icon"><FiCheckCircle aria-hidden="true" /></span><h1>{title}</h1><p>{subtitle}</p></div>
    <div className="success-actions">{children}</div>
  </div>
}

export function EmptyState({ title = 'No results found', message = 'Try changing your filters.' }) {
  return <div className="empty-state"><FiInbox size={32} aria-hidden="true" /><h3>{title}</h3><p>{message}</p></div>
}

export function Pagination({ current, total, onChange, count, label = 'items', pageSize }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const first = total === 0 ? 0 : (current - 1) * pageSize + 1
  const last = Math.min(total, current * pageSize)
  return <div className="pagination-footer"><span>Showing {first}–{last} of {total} {label}</span>
    <div className="pagination-actions">
      <button type="button" className="btn btn-secondary btn-small" disabled={current <= 1} onClick={() => onChange(current - 1)} aria-label="Previous page"><FiChevronLeft aria-hidden="true" /> Previous</button>
      <span className="page-current" aria-label={`Page ${current} of ${pages}`}>{current} / {pages}</span>
      <button type="button" className="btn btn-secondary btn-small" disabled={current >= pages} onClick={() => onChange(current + 1)} aria-label="Next page">Next <FiChevronRight aria-hidden="true" /></button>
    </div>
    {count !== undefined && <span className="sr-only">{count} filtered {label}</span>}
  </div>
}
