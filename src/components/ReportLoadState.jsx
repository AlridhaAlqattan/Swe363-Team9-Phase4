import { Button, Spinner } from 'react-bootstrap';

export default function ReportLoadState({ loading, error, reload, label = 'Loading reports…' }) {
  if (loading) return <p role="status" style={{ padding: '1rem' }}><Spinner size="sm" aria-hidden="true" /> {label}</p>;
  if (error) return <div role="alert" style={{ color: '#b83a35', padding: '1rem' }}>{error}{' '}<Button variant="outline-success" onClick={reload}>Retry</Button></div>;
  return null;
}
