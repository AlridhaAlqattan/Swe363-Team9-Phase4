import { useEffect, useRef, useState } from "react";
import { ReporterContext } from "./ReporterContextValue.js";
import { useAuth } from "../../src/context/auth.js";
import * as api from "../../src/api/index.js";
import { toReporterReport, upsertReport } from "./reporterData.js";

const REFRESH_MS = 30_000;

export function ReporterProvider({ children }) {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [warning, setWarning] = useState("");
  const [version, setVersion] = useState(0);
  const revision = useRef(0);
  const pendingWrites = useRef(0);

  // Ignore a poll that began before a local write. It may contain stale data.
  useEffect(() => {
    let active = true;
    let loading = false;
    async function load() {
      if (loading || pendingWrites.current) return;
      loading = true;
      const snapshot = revision.current;
      try {
        const [myReports, myNotifications, allBuildings] = await Promise.all([
          api.getReports({ withPhotos: true }), api.getNotifications(), api.getBuildings(),
        ]);
        if (!active || snapshot !== revision.current) return;
        setReports(myReports.map(toReporterReport));
        setNotifications(myNotifications);
        setBuildings(allBuildings);
        setLoaded(true);
        setWarning("");
      } catch (error) {
        if (active && snapshot === revision.current) {
          setWarning(error.message || "Could not load your reporter workspace.");
        }
      } finally {
        loading = false;
      }
    }
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => { active = false; clearInterval(timer); };
  }, [version]);

  const refresh = () => setVersion((v) => v + 1);

  async function write(action) {
    pendingWrites.current += 1;
    revision.current += 1;
    try {
      return await action();
    } finally {
      pendingWrites.current -= 1;
      revision.current += 1;
      if (!pendingWrites.current) refresh();
    }
  }

  function findBuilding(buildingId) {
    return buildings.find((building) => building.id === buildingId);
  }

  async function createReport(values) {
    return write(async () => {
      const created = await api.createReport({
        buildingId: values.buildingId,
        title: values.title.trim(),
        category: values.category,
        priority: values.priority,
        description: values.description.trim(),
        photo: values.photo ?? null,
        photoName: values.photoName ?? null,
      });
      setReports((previous) => upsertReport(previous, { ...created, photo: values.photo ?? null }));
      return created.id;
    });
  }

  async function rateReport(id, score, comment) {
    return write(async () => {
      const updated = await api.rateReport(id, score, comment);
      setReports((previous) => upsertReport(previous, updated));
      return updated;
    });
  }

  async function markNotificationsRead() {
    try {
      await write(async () => {
        await api.markAllNotificationsRead();
        setNotifications((previous) => previous.map((n) => ({ ...n, read: true })));
      });
    } catch (error) {
      setWarning(error.message || "Could not update notifications.");
    }
  }

  async function markNotificationRead(id) {
    try {
      await write(async () => {
        const updated = await api.markNotificationRead(id);
        setNotifications((previous) => previous.map((n) => (n.id === id ? updated : n)));
      });
    } catch (error) {
      setWarning(error.message || "Could not update notification.");
    }
  }

  const value = {
    reporter: user && { id: user.id, name: `${user.firstName} ${user.lastName}`, role: user.role },
    reports, notifications, buildings, findBuilding, createReport, rateReport,
    markNotificationsRead, markNotificationRead, refresh, storageWarning: warning,
  };

  // Never show empty results when the first request actually failed.
  if (!loaded) {
    return (
      <div className="page-width page-top">
        {warning ? (
          <><p role="alert">{warning}</p><button type="button" className="btn btn-primary" onClick={refresh}>Retry</button></>
        ) : <p role="status">Loading your reporter workspace…</p>}
      </div>
    );
  }

  return <ReporterContext.Provider value={value}>{children}</ReporterContext.Provider>;
}
