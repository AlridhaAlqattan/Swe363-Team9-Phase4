import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  FiBell,
  FiBookOpen,
  FiClipboard,
  FiFilePlus,
  FiHelpCircle,
  FiLogOut,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useReporter } from "../context/useReporter.js";
import { useAuth } from '../../src/context/auth.js';

function getCrumb(pathname) {
  if (pathname.includes("/saved/")) return "New Report / Saved";
  if (pathname.includes("/rated")) return "View History / Rating Submitted";
  if (pathname.includes("/rate")) return "View History / Service Rating";
  if (pathname.startsWith("/reporter/history/"))
    return "View History / Report Details";
  if (pathname.startsWith("/reporter/history")) return "View History";
  if (pathname.startsWith("/reporter/new/buildings/"))
    return "New Report / Building / Information";
  if (pathname.includes("/buildings")) return "New Report / Building";
  if (pathname.includes("/sign-out")) return "Signed out";
  return "New Report";
}

export default function ReporterLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const { signOut } = useAuth();
  const helpButtonRef = useRef(null);
  const helpModalRef = useRef(null);
  const {
    reporter,
    notifications,
    markNotificationsRead,
    markNotificationRead,
    storageWarning,
    refresh,
  } = useReporter();
  const location = useLocation();
  const navigate = useNavigate();
  const unread = notifications.filter((note) => !note.read).length;
  const initials = (reporter?.name || "")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  function openNotifications() {
    setNotificationOpen((previous) => !previous);
  }

  useEffect(() => {
    if (!helpOpen) return;
    const helpButton = helpButtonRef.current;
    const modal = helpModalRef.current;

    if (!modal) return;

    // Find interactive elements inside the modal
    const focusableElements = modal.querySelectorAll(
      "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])",
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    // Move keyboard focus into the modal
    firstElement?.focus();

    function handleKeyDown(event) {
      // Close modal when Escape is pressed
      if (event.key === "Escape") {
        event.preventDefault();
        setHelpOpen(false);
        return;
      }

      // Keep Tab navigation inside the modal
      if (event.key === "Tab") {
        if (!firstElement || !lastElement) {
          event.preventDefault();
          return;
        }

        const focusIsOutside = !modal.contains(document.activeElement);

        if (
          event.shiftKey &&
          (document.activeElement === firstElement || focusIsOutside)
        ) {
          event.preventDefault();
          lastElement.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === lastElement || focusIsOutside)
        ) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    // Cleanup when modal closes
    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      helpButton?.focus();
    };
  }, [helpOpen]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#reporter-main">
        Skip to main content
      </a>
      <div className="brand-strip">
        Workspace / {getCrumb(location.pathname)}
      </div>
      {mobileOpen && (
        <button
          className="mobile-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <aside
        className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}
        aria-label="Reporter navigation"
      >
        <div className="logo">
          <span className="logo-icon">
            <FiBookOpen aria-hidden="true" />
          </span>
          <strong>Maintenance</strong>
          <button
            className="mobile-close icon-button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          >
            <FiX />
          </button>
        </div>
        <div className="campus-box">
          <strong>KFUPM Maintenance</strong>
          <span>Building services · Reporter</span>
        </div>
        <span className="sidebar-label">WORKSPACE</span>
        <nav className="nav-list">
          <NavLink
            className={() =>
              `nav-link ${location.pathname.startsWith("/reporter/new") ? "nav-active" : ""}`
            }
            to="/reporter/new"
            onClick={() => setMobileOpen(false)}
          >
            <FiFilePlus aria-hidden="true" /> New Report
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `nav-link ${isActive ? "nav-active" : ""}`
            }
            to="/reporter/history"
            onClick={() => setMobileOpen(false)}
          >
            <FiClipboard aria-hidden="true" /> View History
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-box">
            <FiHelpCircle aria-hidden="true" />
            <strong>Need a hand?</strong>
            <p>Contact the building services support team.</p>
            <button
              ref={helpButtonRef}
              className="text-link"
              onClick={() => setHelpOpen(true)}
            >
              Open help center ↗
            </button>
          </div>
          <div className="profile">
            <span className="avatar">{initials}</span>
            <span>
              <strong>{reporter?.name}</strong>
              <small>{reporter?.role}</small>
            </span>
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="mobile-menu icon-button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <FiMenu />
            </button>
            <Link to="/reporter/new">Workspace</Link>
            <span>/</span>
            <span>{getCrumb(location.pathname)}</span>
          </div>
          <div className="top-actions">
            <span className="role-label">Reporter access</span>
            <div className="notifications-wrapper">
              {/* Notification Bell */}
              <button
                className="icon-button notify-button"
                aria-label={`Notifications (${unread} unread)`}
                aria-expanded={notificationOpen}
                onClick={openNotifications}
              >
                <FiBell aria-hidden="true" />

                {unread > 0 && <span className="unread-count">{unread}</span>}
              </button>

              {/* Notification Panel */}
              {notificationOpen && (
                <div className="notifications-panel">
                  <div className="notifications-heading">
                    <strong>Notifications</strong>
                    <span>{unread} unread</span>
                  </div>

                  {/* Mark All as Read */}
                  {unread > 0 && (
                    <button
                      type="button"
                      className="notification-mark-all"
                      onClick={markNotificationsRead}
                    >
                      Mark all as read
                    </button>
                  )}

                  {/* Notification List */}
                  {notifications.length === 0 ? (
                    <p className="muted padded">No notifications yet.</p>
                  ) : (
                    notifications.map((note) => (
                      <button
                        key={note.id}
                        type="button"
                        className={`notification-row ${!note.read ? "unread" : ""}`}
                        onClick={() => {
                          markNotificationRead(note.id);

                          setNotificationOpen(false);

                          if (note.reportId) {
                            navigate(`/reporter/history/${encodeURIComponent(note.reportId)}`);
                          }
                        }}
                      >
                        <span>{note.message}</span>

                        <small>
                          {new Date(note.createdAt).toLocaleDateString("en-GB")}
                        </small>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <Link
                className="signout-link"
                to="/login"
                onClick={signOut}
              >
                <FiLogOut aria-hidden="true" /> Sign out
                </Link>
          </div>
        </header>
        {storageWarning && (
          <div className="warning-banner" role="alert">
            {storageWarning} {" "}
            <button type="button" className="btn btn-secondary btn-small" onClick={refresh}>Retry</button>
          </div>
        )}
        <main
          id="reporter-main"
          className="page-body"
          tabIndex={-1}
          onClick={() => notificationOpen && setNotificationOpen(false)}
        >
          <Outlet />
        </main>
      </div>
      {helpOpen && (
        <div
          className="modal-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setHelpOpen(false);
            }
          }}
        >
          <section
            ref={helpModalRef}
            className="help-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            aria-describedby="help-description"
          >
            {/* Close Button */}
            <button
              type="button"
              className="icon-button modal-close"
              onClick={() => setHelpOpen(false)}
              aria-label="Close help center"
            >
              <FiX aria-hidden="true" />
            </button>

            <FiHelpCircle size={27} aria-hidden="true" />

            <h2 id="help-title">Help center</h2>

            <p id="help-description">
              Need to report a maintenance issue? Choose{" "}
              <strong>New Report</strong>, select a building, describe the
              issue, and save your report.
            </p>

            <p>
              Use <strong>View History</strong> to track updates and rate
              completed repairs.
            </p>

            <p className="muted">
              For emergencies, contact campus emergency services directly. This
              is a maintenance reporting system, not an emergency reporting channel.
            </p>

            {/* Confirmation Button */}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setHelpOpen(false)}
            >
              Got it
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
