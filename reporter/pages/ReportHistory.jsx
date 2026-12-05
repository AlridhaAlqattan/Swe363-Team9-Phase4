import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiPlus, FiSearch } from "react-icons/fi";

import { useReporter } from "../context/useReporter.js";

import {
  formatDate,
  priorities,
  statuses,
  isThisWeek,
} from "../data/demoData.js";

import {
  StatusBadge,
  PriorityBadge,
  EmptyState,
  Pagination,
} from "../components/UI.jsx";

const PAGE_SIZE = 5;

export default function ReportHistory() {
  // Get reports from Context
  const { reports, findBuilding } = useReporter();

  // State variables
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("all");
  const [status, setStatus] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [nowMs, setNowMs] = useState(null);
  const [page, setPage] = useState(1);

  const now = new Date(nowMs ?? 0);
  // 1. Search and filtering
  const filteredReports = reports.filter((report) => {
    const building = findBuilding(report.buildingId);

    const searchTerm = search.trim().toLowerCase();

    // Search by report ID, title, or building
    const matchesSearch =
      report.id.toLowerCase().includes(searchTerm) ||
      report.title.toLowerCase().includes(searchTerm) ||
      (building?.name ?? "").toLowerCase().includes(searchTerm) ||
      (building?.number ?? "").toLowerCase().includes(searchTerm);

    // Filter by priority
    const matchesPriority = priority === "all" || report.priority === priority;

    // Filter by status
    const matchesStatus = status === "all" || report.status === status;

    // Filter by date
    const reportDate = new Date(report.createdAt);

    let matchesDate = true;

    if (dateFilter === "week") {
      matchesDate = isThisWeek(report.createdAt);
    }

    if (dateFilter === "month") {
      matchesDate =
        reportDate.getMonth() === now.getMonth() &&
        reportDate.getFullYear() === now.getFullYear();
    }

    if (dateFilter === "last30") {
      const thirtyDaysAgo = now.getTime() - 30 * 24 * 60 * 60 * 1000;

      matchesDate =
        reportDate.getTime() >= thirtyDaysAgo &&
        reportDate.getTime() <= now.getTime();
    }

    // Return reports matching all filters
    return matchesSearch && matchesPriority && matchesStatus && matchesDate;
  });

  // 2. Sort newest first
  const sortedReports = [...filteredReports].sort(
    (first, second) => new Date(second.createdAt) - new Date(first.createdAt),
  );

  // 3. Pagination
  const currentPage = Math.min(page, Math.max(1, Math.ceil(sortedReports.length / PAGE_SIZE)));
  const visibleReports = sortedReports.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // 4. Reset pagination when filters change
  function changeSearch(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  function changePriority(event) {
    setPriority(event.target.value);
    setPage(1);
  }

  function changeStatus(event) {
    setStatus(event.target.value);
    setPage(1);
  }

  function changeDate(event) {
    setDateFilter(event.target.value);
    setNowMs(Date.now());
    setPage(1);
  }

  return (
    <div className="page-width page-top">
      {/* Page Heading */}
      <div className="page-heading with-action">
        <div>
          <span className="eyebrow">YOUR MAINTENANCE REQUESTS</span>

          <h1>View History</h1>

          <p>Track submitted reports and rate completed service.</p>
        </div>

        <Link className="btn btn-primary" to="/reporter/new">
          <FiPlus aria-hidden="true" />
          New Report
        </Link>
      </div>

      {/* Reports Table */}
      <section className="table-card" aria-label="My reports">
        <div className="filter-row">
          {/* Search */}
          <label className="search-field">
            <FiSearch aria-hidden="true" />

            <span className="sr-only">Search reports</span>

            <input
              type="search"
              placeholder="Search report ID, title or building"
              value={search}
              onChange={changeSearch}
            />
          </label>

          {/* Priority Filter */}
          <label className="select-wrap">
            <span className="sr-only">Filter by priority</span>

            <select value={priority} onChange={changePriority}>
              <option value="all">All priorities</option>

              {priorities.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          {/* Status Filter */}
          <label className="select-wrap">
            <span className="sr-only">Filter by status</span>

            <select value={status} onChange={changeStatus}>
              <option value="all">All statuses</option>

              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          {/* Date Filter */}
          <label className="select-wrap">
            <span className="sr-only">Filter by date</span>

            <select value={dateFilter} onChange={changeDate}>
              <option value="all">All dates</option>

              <option value="week">This week</option>

              <option value="month">This month</option>

              <option value="last30">Last 30 days</option>
            </select>
          </label>

          {/* Results Count */}
          <span className="result-count" role="status">
            {sortedReports.length} of {reports.length} reports
          </span>
        </div>

        {/* Display Reports */}
        {sortedReports.length === 0 ? (
          <EmptyState
            title="No reports found"
            message="Try changing your search or filters."
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>My Reports</th>
                  <th>Priority</th>
                  <th>Building</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {visibleReports.map((report) => {
                  const building = findBuilding(report.buildingId);

                  return (
                    <tr key={report.id}>
                      {/* Report */}
                      <td data-label="Report">
                        <Link
                          className="report-title"
                          to={`/reporter/history/${encodeURIComponent(report.id)}`}
                        >
                          <small>
                            {report.id} · {formatDate(report.createdAt)}
                          </small>

                          <strong>{report.title}</strong>
                        </Link>
                      </td>

                      {/* Priority */}
                      <td data-label="Priority">
                        <PriorityBadge priority={report.priority} />
                      </td>

                      {/* Building */}
                      <td data-label="Building">
                        {building?.name ?? "Unknown building"}
                      </td>

                      {/* Status */}
                      <td data-label="Status">
                        <StatusBadge status={report.status} />
                      </td>

                      {/* Action */}
                      <td data-label="Action">
                        <Link
                          className="action-link"
                          to={`/reporter/history/${encodeURIComponent(report.id)}`}
                        >
                          View
                          <FiArrowRight aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <Pagination
          current={currentPage}
          total={sortedReports.length}
          pageSize={PAGE_SIZE}
          onChange={setPage}
          label="reports"
        />
      </section>
    </div>
  );
}
