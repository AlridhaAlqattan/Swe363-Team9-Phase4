import { Link, useParams } from "react-router-dom";

import { useReporter } from "../context/useReporter.js";

import { SuccessCard } from "../components/UI.jsx";

export default function RatingSuccess() {
  // 1. Get report ID from URL
  const { id } = useParams();

  // 2. Get reports from React Context
  const { reports } = useReporter();

  // 3. Find the selected report
  const report = reports.find((item) => item.id === id);

  // 4. Check if rating was saved
  const ratingExists =
    report && report.status === "Rated" && report.rating != null;

  // 5. Handle missing rating
  if (!ratingExists) {
    return (
      <div className="success-layout">
        <div className="success-card">
          <h1>Rating Not Found</h1>

          <p>
            This report does not have a saved rating. Please return to Report
            History.
          </p>
        </div>

        <div className="success-actions">
          <Link className="btn btn-primary btn-large" to="/reporter/history">
            View History
          </Link>
        </div>
      </div>
    );
  }

  // 6. Display confirmation
  return (
    <SuccessCard
      title="Your Rating Was Submitted!"
      subtitle={`Thank you for rating report ${report.id}: "${report.title}". Your rating: ${report.rating.score}/10.`}
    >
      {/* View the rated report */}
      <Link
        className="btn btn-primary btn-large"
        to={`/reporter/history/${encodeURIComponent(report.id)}`}
      >
        View Report
      </Link>

      {/* Return to history */}
      <Link className="btn btn-secondary btn-large" to="/reporter/history">
        View History
      </Link>

      {/* Create another report */}
      <Link className="btn btn-secondary btn-large" to="/reporter/new">
        New Report
      </Link>

      {/* Display the saved comment */}
      {report.rating.comment && <p>Your comment: {report.rating.comment}</p>}
    </SuccessCard>
  );
}
