import { PRIORITIES, REPORT_STATUSES } from '../constants.js';

const DAY = 86_400_000;
const RIYADH_OFFSET = 3 * 3_600_000;

const monthName = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  timeZone: 'UTC',
});

export function reportingPeriod(month) {
  if (
    typeof month !== 'string' ||
    !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month)
  ) {
    return null;
  }

  const [year, number] = month.split('-').map(Number);

  // JavaScript months start at 0. Convert Riyadh midnight to UTC.
  const start = new Date(Date.UTC(year, number - 1, 1) - RIYADH_OFFSET);
  const end = new Date(Date.UTC(year, number, 1) - RIYADH_OFFSET);
  const previousStart = new Date(Date.UTC(year, number - 2, 1) - RIYADH_OFFSET);

  return { month, start, end, previousStart };
}

function resolutionDays(report) {
  if (report.status !== 'Resolved') return null;

  // Older technician reports may already record completion in their activity.
  const resolvedAt =
    report.resolvedAt ||
    report.activity?.findLast((entry) =>
      entry.text?.startsWith('Resolved by ')
    )?.at;

  if (!resolvedAt) return null;

  const days = (new Date(resolvedAt) - new Date(report.submittedAt)) / DAY;
  return Number.isFinite(days) && days >= 0 ? days : null;
}

function mean(total, count) {
  return count ? Math.round((total / count) * 10) / 10 : null;
}

export function summarize(period, reports, technicians) {
  const { month, start, end, previousStart } = period;

  const label = monthName.format(new Date(start.getTime() + RIYADH_OFFSET));
  const prevLabel = monthName.format(
    new Date(previousStart.getTime() + RIYADH_OFFSET)
  );

  const daysInMonth = (end - start) / DAY;
  const weeks = Array.from(
    { length: Math.ceil(daysInMonth / 7) },
    (_, index) => ({
      label: `${index * 7 + 1}–${Math.min(daysInMonth, (index + 1) * 7)}`,
      received: 0,
      resolved: 0,
      totalDays: 0,
      timed: 0,
    })
  );

  const priority = Object.fromEntries(PRIORITIES.map((key) => [key, 0]));
  const status = Object.fromEntries(REPORT_STATUSES.map((key) => [key, 0]));

  const staff = new Map(
    technicians.map((tech) => [
      tech._id,
      {
        id: tech._id,
        name: `${tech.firstName} ${tech.lastName}`,
        availability: tech.status,
        open: 0,
        resolved: 0,
      },
    ])
  );

  let previousReceived = 0;
  let previousDays = 0;
  let previousTimed = 0;
  let received = 0;
  let totalDays = 0;
  let timed = 0;
  let unassignedOpen = 0;

  for (const report of reports) {
    const submitted = new Date(report.submittedAt);
    if (!(submitted >= previousStart && submitted < end)) continue;

    const duration = resolutionDays(report);

    // The previous month supplies the dashboard's comparison figures.
    if (submitted < start) {
      previousReceived++;
      if (duration !== null) {
        previousDays += duration;
        previousTimed++;
      }
      continue;
    }

    const weekIndex = Math.floor((submitted - start) / (7 * DAY));
    const week = weeks[weekIndex];
    const resolved = report.status === 'Resolved';

    received++;
    week.received++;
    priority[report.priority]++;
    status[report.status]++;

    if (resolved) week.resolved++;

    if (duration !== null) {
      totalDays += duration;
      timed++;
      week.totalDays += duration;
      week.timed++;
    }

    if (report.technicianId) {
      const id = report.technicianId;

      // Historical reports can reference a technician who has since left.
      if (!staff.has(id)) {
        staff.set(id, {
          id,
          name: `Former technician (${id})`,
          availability: 'Former',
          open: 0,
          resolved: 0,
        });
      }

      staff.get(id)[resolved ? 'resolved' : 'open']++;
    } else if (!resolved) {
      unassignedOpen++;
    }
  }

  const meanDays = mean(totalDays, timed);
  const previousMean = mean(previousDays, previousTimed);

  return {
    month,
    label: `${label} ${month.slice(0, 4)}`,
    monthName: label,
    prevMonthName: prevLabel,
    received,
    receivedDelta: received - previousReceived,
    resolved: status.Resolved,
    open: received - status.Resolved,
    unassignedOpen,
    timed,
    meanResolutionDays: meanDays,
    meanResolutionDelta:
      meanDays !== null && previousMean !== null
        ? Number((meanDays - previousMean).toFixed(1))
        : null,
    weeklyVolume: weeks.map(({ label, received, resolved }) => ({
      label,
      received,
      resolved,
    })),
    resolutionWeekly: weeks.map((week) => mean(week.totalDays, week.timed)),
    priority,
    status,
    technicians: [...staff.values()],
  };
}