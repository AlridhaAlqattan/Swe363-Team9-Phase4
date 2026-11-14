import { useEffect, useRef, useState } from "react";
import { ReporterContext } from "./ReporterContextValue.js";
import {
  demoReports,
  findBuilding,
  initialNotifications,
  reporter,
} from "../data/demoData.js";

export function ReporterProvider({ children }) {
  const [reports, setReports] = useState(() => {
    try {
      const savedReports = localStorage.getItem("reporterReports");

      if (savedReports) {
        const parsedReports = JSON.parse(savedReports);

        if (Array.isArray(parsedReports)) {
          return parsedReports;
        }
      }
    } catch (error) {
      console.error("Could not load reports:", error);
    }

    return demoReports;
  });

  useEffect(() => {
    try {
      localStorage.setItem("reporterReports", JSON.stringify(reports));
    } catch (error) {
      console.error("Could not save reports:", error);
    }
  }, [reports]);

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("reporterNotifications");

      if (saved !== null) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {
      console.error("Could not load notifications:", error);
    }

    return initialNotifications;
  });

  // Generate unique report IDs
  const nextReportNumber = useRef(
    Math.max(
      0,
      ...reports.map((report) => Number(report.id.replace("R-", "")) || 0),
    ) + 1,
  );

  // Create a new report
  function createReport(values) {
    // Check that the building exists
    if (!findBuilding(values.buildingId)) {
      return null;
    }

    const id = `R-${nextReportNumber.current++}`;

    const now = new Date().toISOString();

    const newReport = {
      id,
      userId: reporter.id,
      title: values.title.trim(),
      buildingId: values.buildingId,
      category: values.category,
      priority: values.priority,
      description: values.description.trim(),
      status: "New",
      createdAt: now,
      updatedAt: now,
      photo: values.photo ?? null,
      rating: null,
    };

    // Add the report to React state
    setReports((previous) => [newReport, ...previous]);

    // Return the new report ID
    return id;
  }

  function rateReport(id, score, comment) {
    // 1. Validate the rating
    const numericScore = Number(score);

    if (
      score === "" ||
      !Number.isInteger(numericScore) ||
      numericScore < 0 ||
      numericScore > 10 ||
      typeof comment !== "string" ||
      comment.length > 500
    ) {
      return false;
    }

    // 2. Find the report
    const report = reports.find(
      (item) => item.id === id && item.userId === reporter.id,
    );

    // 3. Check whether rating is allowed
    if (!report || report.status !== "Resolved" || report.rating != null) {
      return false;
    }

    // 4. Get the current date
    const now = new Date().toISOString();

    // 5. Update the report
    setReports((previous) =>
      previous.map((item) => {
        if (
          item.id === id &&
          item.userId === reporter.id &&
          item.status === "Resolved" &&
          item.rating == null
        ) {
          return {
            ...item,

            status: "Rated",

            updatedAt: now,

            rating: {
              score: numericScore,
              comment: comment.trim(),
              date: now,
            },
          };
        }

        return item;
      }),
    );

    // 6. Rating saved successfully
    return true;
  }

  function markNotificationsRead() {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      })),
    );
  }

  function markNotificationRead(id) {
    setNotifications((previous) =>
      previous.map((notification) => {
        if (notification.id === id) {
          return {
            ...notification,
            read: true,
          };
        }

        return notification;
      }),
    );
  }

  useEffect(() => {
    try {
      localStorage.setItem(
        "reporterNotifications",
        JSON.stringify(notifications),
      );
    } catch (error) {
      console.error("Could not save notifications:", error);
    }
  }, [notifications]);

  const value = {
    reports: reports.filter((report) => report.userId === reporter.id),
    notifications,
    createReport,
    rateReport,
    markNotificationsRead,
    markNotificationRead,
    storageWarning: "",
  };

  return (
    <ReporterContext.Provider value={value}>
      {children}
    </ReporterContext.Provider>
  );
}
