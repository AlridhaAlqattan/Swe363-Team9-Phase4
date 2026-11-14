import { Link, useParams } from "react-router-dom";
import { useReporter } from "../context/useReporter.js";
import { SuccessCard } from "../components/UI.jsx";

export default function SubmitSuccess() {
  // Get report ID from the URL
  const { id } = useParams();

  // Get reports from React Context
  const { reports } = useReporter();

  // Find the submitted report
  const report = reports.find((item) => item.id === id);

  // Check if the report exists
  if (!report) {
    return (
      <div className="success-layout">
        <div className="success-card">
          <h1>Report not found</h1>

          <p>We couldn't find this report. Please return to Report History.</p>
        </div>

        <div className="success-actions">
          <Link className="btn btn-primary btn-large" to="/reporter/history">
            View History
          </Link>
        </div>
      </div>
    );
  }

  // Display success message
  return (
    <SuccessCard
      title="Report Submitted Successfully!"
      subtitle={`Your report "${report.title}" has been saved. Report ID: ${report.id}`}
    >
      {/* View submitted report */}
      <Link
        className="btn btn-primary btn-large"
        to={`/reporter/history/${encodeURIComponent(report.id)}`}
      >
        View Report
      </Link>

      {/* View report history */}
      <Link className="btn btn-secondary btn-large" to="/reporter/history">
        View History
      </Link>

      {/* Create another report */}
      <Link className="btn btn-secondary btn-large" to="/reporter/new">
        New Report
      </Link>
    </SuccessCard>
  );
}
