import { useEffect, useState } from "react";
import { ReporterContext } from "./ReporterContextValue.js";
import { useAuth } from "../../src/context/auth.js";
import * as api from "../../src/api/index.js";

// How often to check for updates from admins and technicians (status changes,
// new notifications) while the reporter workspace is open.
const REFRESH_MS = 30_000;

// The reporter pages show "Rated" for a resolved report that has a rating.
function toReporterReport(report) {
  return {
    ...report,
    userId: report.reporterId,
    createdAt: report.submittedAt,
    status: report.rating ? "Rated" : report.status,
  };
}

export function ReporterProvider({ children }) {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [warning, setWarning] = useState("");

  const [version, setVersion] = useState(0); // bump to reload now

  // Loads the signed-in reporter's reports (with photos), notifications and the
  // building list, then again every REFRESH_MS.
  useEffect(() => {
    let active = true;
    const load = () =>
      Promise.all([api.getReports({ withPhotos: true }), api.getNotifications(), api.getBuildings()])
        .then(([myReports, myNotifications, allBuildings]) => {
          if (!active) return;
          setReports(myReports.map(toReporterReport));
          setNotifications(myNotifications);
          setBuildings(allBuildings);
          setWarning("");
        })
        .catch((error) => active && setWarning(error.message || "Could not load your reports."))
        .finally(() => active && setLoaded(true));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [version]);

  const refresh = () => setVersion((v) => v + 1);

  function findBuilding(buildingId) {
    return buildings.find((building) => building.id === buildingId);
  }

  // Create a new report. Returns the new report ID, or throws with the server's message.
  async function createReport(values) {
    const created = await api.createReport({
      buildingId: values.buildingId,
      title: values.title.trim(),
      category: values.category,
      priority: values.priority,
      description: values.description.trim(),
      photo: values.photo ?? null,
      photoName: values.photoName ?? null,
    });
    const withPhoto = { ...created, photo: values.photo ?? null };
    setReports((previous) => [toReporterReport(withPhoto), ...previous]);
    return created.id;
  }

  // Rate a resolved report (0–10). Returns true when saved.
  async function rateReport(id, score, comment) {
    try {
      const updated = await api.rateReport(id, score, comment);
      setReports((previous) =>
        previous.map((item) => (item.id === id ? toReporterReport({ ...updated, photo: item.photo }) : item)),
      );
      return true;
    } catch {
      return false;
    }
  }

  function markNotificationsRead() {
    setNotifications((previous) => previous.map((n) => ({ ...n, read: true })));
    api.markAllNotificationsRead().catch(() => setWarning("Could not update notifications."));
  }

  function markNotificationRead(id) {
    setNotifications((previous) => previous.map((n) => (n.id === id ? { ...n, read: true } : n)));
    api.markNotificationRead(id).catch(() => setWarning("Could not update notifications."));
  }

  const value = {
    reporter: user && {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      role: user.role,
    },
    reports,
    notifications,
    buildings,
    findBuilding,
    createReport,
    rateReport,
    markNotificationsRead,
    markNotificationRead,
    refresh,
    storageWarning: warning,
  };

  if (!loaded) {
    return (
      <div className="page-width page-top" role="status">
        <p>Loading your reports…</p>
      </div>
    );
  }

  return (
    <ReporterContext.Provider value={value}>
      {children}
    </ReporterContext.Provider>
  );
}
