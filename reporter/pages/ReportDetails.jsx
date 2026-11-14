import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiStar } from "react-icons/fi";

import { useReporter } from "../context/useReporter.js";

import { findBuilding, formatDate } from "../data/demoData.js";

import { StatusBadge, PriorityBadge } from "../components/UI.jsx";

export default function ReportDetails() {
  // 1. Get report ID from URL
  const { id } = useParams();

  // 2. Get reports from Context
  const { reports } = useReporter();

  // 3. Find the selected report
  const report = reports.find((item) => item.id === id);

  // 4. Handle report not found
  if (!report) {
    return (
      <div className="form-page page-top">
        <h1>Report not found</h1>

        <p>The requested report does not exist.</p>

        <Link className="btn btn-secondary" to="/reporter/history">
          Back to History
        </Link>
      </div>
    );
  }

  // 5. Find the report building
  const building = findBuilding(report.buildingId);

  // 6. Check if rating is allowed
  const canRate = report.status === "Resolved" && report.rating == null;

  // 7. Check if rating already exists
  const hasRating = report.rating != null;

  return (
    <div className="form-page page-top">
      {/* Page Heading */}
      <div className="page-heading">
        <span className="eyebrow">REPORT DETAILS</span>

        <h1>{report.title}</h1>

        <p>Report ID: {report.id}</p>
      </div>

      {/* Report Information */}
      <article className="details-card">
        <div className="details-titlebar">
          <h2>Report Information</h2>
        </div>

        <div className="details-grid">
          {/* Report ID */}
          <div>
            <span className="detail-label">Report ID</span>

            <strong>{report.id}</strong>
          </div>

          {/* Building */}
          <div>
            <span className="detail-label">Building</span>

            <strong>{building?.name ?? "Unknown building"}</strong>

            <small>{building?.number ?? ""}</small>
          </div>

          {/* Category */}
          <div>
            <span className="detail-label">Issue Category</span>

            <strong>{report.category || "Not specified"}</strong>
          </div>

          {/* Priority */}
          <div>
            <span className="detail-label">Priority</span>

            <PriorityBadge priority={report.priority} />
          </div>

          {/* Status */}
          <div>
            <span className="detail-label">Status</span>

            <StatusBadge status={report.status} />
          </div>

          {/* Submission Date */}
          <div>
            <span className="detail-label">Submitted On</span>

            <strong>{formatDate(report.createdAt)}</strong>
          </div>

          {/* Last Updated */}
          <div>
            <span className="detail-label">Last Updated</span>

            <strong>{formatDate(report.updatedAt ?? report.createdAt)}</strong>
          </div>
        </div>

        {/* Description */}
        <section className="detail-description">
          <h3>Description</h3>

          <p>{report.description || "No description provided."}</p>
        </section>

        {/* Uploaded Photo */}
        <section className="detail-description">
          <h3>Attached Photo</h3>

          {report.photo ? (
            <img
              className="report-photo"
              src={report.photo}
              alt={`Maintenance issue: ${report.title}`}
            />
          ) : (
            <p>No photo attached.</p>
          )}
        </section>

        {/* Previous Rating */}
        {hasRating && (
          <section className="rating-summary">
            <FiStar size={24} aria-hidden="true" />

            <div>
              <strong>Service Rating: {report.rating.score}/10</strong>

              <p>{report.rating.comment || "No comment provided."}</p>

              {report.rating.date && (
                <small>Rated on {formatDate(report.rating.date)}</small>
              )}
            </div>
          </section>
        )}
      </article>

      {/* Rate Service Button */}
      {canRate && (
        <div className="callout">
          <div>
            <strong>Your maintenance request is resolved!</strong>

            <p>You can now rate the maintenance service.</p>
          </div>

          <Link
            className="btn btn-primary"
            to={`/reporter/history/${encodeURIComponent(report.id)}/rate`}
          >
            <FiStar aria-hidden="true" />
            Rate Service
          </Link>
        </div>
      )}

      {/* Back Button */}
      <div className="below-card-actions">
        <Link className="btn btn-secondary" to="/reporter/history">
          <FiArrowLeft aria-hidden="true" />
          Back to History
        </Link>
      </div>
    </div>
  );
}
