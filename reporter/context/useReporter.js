import { useContext } from "react";
import { ReporterContext } from "./ReporterContextValue.js";

export function useReporter() {
  const context = useContext(ReporterContext);

  if (!context) {
    throw new Error("useReporter must be used within ReporterProvider");
  }

  return context;
}
