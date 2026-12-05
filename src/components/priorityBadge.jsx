import { Badge } from 'react-bootstrap';

// Coloured priority label used by the technician pages.
export const priorityBadge = (priority) => {
    if (priority === "Critical") { return <Badge bg="danger">! Critical</Badge> }
    else if (priority === "High") { return <Badge bg="danger">High</Badge> }
    else if (priority === "Medium") { return <Badge bg="warning">Medium</Badge> }
    else if (priority === "Low") { return <Badge bg="success">Low</Badge> }
    return null;
}
