import { Link } from "react-router-dom";

export default function NewReportHome() {
  return (
    <div className="home-page">
      <div className="page-heading">
        <h1>New Report</h1>
        <p>Add a new maintenance request</p>
      </div>
      <p className="new-report-intro">
        Choose a building, explain the issue, and submit a report.
      </p>
      <div className="new-home-launch">
        <Link className="new-home-cta" to="/reporter/new/buildings">
          Start a new report
        </Link>
      </div>
    </div>
  );
}
