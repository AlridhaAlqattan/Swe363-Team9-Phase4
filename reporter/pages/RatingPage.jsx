import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useReporter } from "../context/useReporter.js";
import { FieldError } from "../components/UI.jsx";

export default function RatingPage() {
  // 1. Get report ID from URL
  const { id } = useParams();

  // 2. Get reports from Context
  const { reports, rateReport } = useReporter();

  const navigate = useNavigate();

  // 3. Find selected report
  const report = reports.find((item) => item.id === id);

  // 4. State variables
  const [score, setScore] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  // 5. Handle form submission
  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const nextErrors = {};

    // Validate rating
    if (
      score === "" ||
      !Number.isInteger(Number(score)) ||
      Number(score) < 0 ||
      Number(score) > 10
    ) {
      nextErrors.score = "Please select a rating between 0 and 10.";
    }

    // Validate comment
    if (comment.length > 500) {
      nextErrors.comment = "Comment must be 500 characters or fewer.";
    }

    // Update errors
    setErrors(nextErrors);

    // Stop if validation fails
    if (Object.keys(nextErrors).length > 0) {
      setMessage("Please correct the errors.");
      return;
    }

    setSaving(true);
    try {
      await rateReport(id, Number(score), comment);
      navigate(`/reporter/history/${encodeURIComponent(id)}/rated`);
    } catch (error) {
      setErrors(error.fieldErrors || {});
      setMessage(error.message || "Could not save the rating. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // 6. Report not found
  if (!report) {
    return (
      <div className="form-page page-top">
        <h1>Report not found</h1>

        <Link className="btn btn-secondary" to="/reporter/history">
          Back to History
        </Link>
      </div>
    );
  }

  // 7. Prevent rating an ineligible report
  if (report.status !== "Resolved" || report.rating != null) {
    return (
      <div className="form-page page-top">
        <h1>Rating unavailable</h1>

        <p>
          {report.rating != null
            ? "This report has already been rated."
            : "You can only rate resolved reports."}
        </p>

        <Link
          className="btn btn-secondary"
          to={`/reporter/history/${encodeURIComponent(id)}`}
        >
          Back to Report
        </Link>
      </div>
    );
  }

  return (
    <div className="form-page page-top">
      {/* Page Heading */}
      <div className="page-heading">
        <span className="eyebrow">SERVICE FEEDBACK</span>

        <h1>Rate Maintenance Service</h1>

        <p>
          Report {report.id} · {report.title}
        </p>
      </div>

      {/* Rating Form */}
      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <header className="form-header">
          <div>
            <h2>Service Rating</h2>

            <p>Tell us about your maintenance experience.</p>
          </div>
        </header>

        <div className="form-content">
          {/* Rating */}
          <div className="form-field">
            <label htmlFor="service-score">Rate our service from 0–10 *</label>

            <select
              id="service-score"
              required
              value={score}
              className={errors.score ? "invalid" : ""}
              aria-invalid={Boolean(errors.score)}
              aria-describedby={errors.score ? "score-error" : undefined}
              onChange={(event) => {
                setScore(event.target.value);

                setErrors((previous) => ({
                  ...previous,
                  score: "",
                }));

                setMessage("");
              }}
            >
              <option value="">Select a rating</option>

              {Array.from({ length: 11 }, (_, index) => (
                <option key={index} value={index}>
                  {index}
                </option>
              ))}
            </select>

            <FieldError id="score-error">{errors.score}</FieldError>
          </div>

          {/* Comment */}
          <div className="form-field">
            <label htmlFor="rating-comment">Comment (Optional)</label>

            <textarea
              id="rating-comment"
              rows={5}
              maxLength={500}
              value={comment}
              placeholder="Describe your experience..."
              className={errors.comment ? "invalid" : ""}
              aria-invalid={Boolean(errors.comment)}
              aria-describedby={errors.comment ? "comment-error" : undefined}
              onChange={(event) => {
                setComment(event.target.value);

                setErrors((previous) => ({
                  ...previous,
                  comment: "",
                }));

                setMessage("");
              }}
            />

            <div className="input-meta">
              <span>Maximum 500 characters</span>
              <span>{comment.length}/500</span>
            </div>

            <FieldError id="comment-error">{errors.comment}</FieldError>
          </div>

          {/* Validation Message */}
          {message && (
            <p className="prototype-note" role="status">
              {message}
            </p>
          )}
        </div>

        {/* Form Footer */}
        <footer className="form-footer">
          <span>Fields marked * are required.</span>

          <div>
            <Link
              className="btn btn-secondary"
              to={`/reporter/history/${encodeURIComponent(id)}`}
            >
              Back
            </Link>

            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save Rating"}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
