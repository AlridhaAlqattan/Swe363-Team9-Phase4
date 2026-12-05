import test from 'node:test';
import assert from 'node:assert/strict';
import { reportingPeriod, summarize } from '../server/src/utils/statistics.js';

const period = reportingPeriod('2026-01');

const report = (submittedAt, changes = {}) => ({
  submittedAt,
  priority: 'High',
  status: 'New',
  ...changes,
});

test('periods use Riyadh midnight and cross year boundaries', () => {
  assert.equal(period.start.toISOString(), '2025-12-31T21:00:00.000Z');
  assert.equal(period.previousStart.toISOString(), '2025-11-30T21:00:00.000Z');
  assert.equal(period.end.toISOString(), '2026-01-31T21:00:00.000Z');

  for (const invalid of [undefined, ['2026-01'], '26-01', '2026-00', '2026-13', '2026-1']) {
    assert.equal(reportingPeriod(invalid), null);
  }
});

test('empty months have zero counts and no invented durations', () => {
  const empty = summarize(reportingPeriod('2025-02'), [], []);

  assert.equal(empty.weeklyVolume.length, 4);
  assert.deepEqual(empty.resolutionWeekly, [null, null, null, null]);
  assert.equal(empty.received, 0);
  assert.equal(empty.open, 0);
  assert.equal(empty.meanResolutionDays, null);
  assert.equal(empty.meanResolutionDelta, null);

  const leapFebruary = summarize(reportingPeriod('2024-02'), [], []);
  assert.equal(leapFebruary.weeklyVolume.at(-1).label, '29–29');
});

test('current status, workload and weekly counts follow submission date', () => {
  const staff = [
    { _id: 't', firstName: 'Test', lastName: 'Tech', status: 'Active' },
  ];

  const reports = [
    report(period.previousStart, {
      status: 'Resolved',
      resolvedAt: period.previousStart,
    }),
    report(period.start, {
      status: 'Resolved',
      technicianId: 't',
      resolvedAt: '2026-01-02T21:00:00Z',
    }),
    report('2026-01-15', { status: 'Assigned', technicianId: 't' }),
    report('2026-01-29', {
      status: 'Resolved',
      technicianId: 'old',
      activity: [
        { text: 'Resolved by Former Tech', at: '2026-02-01' },
        { text: 'Rated 10/10', at: '2026-02-05' },
      ],
    }),
    report('2026-01-30', { status: 'Resolved', updatedAt: '2026-04-01' }),
    report('2026-01-31T20:59:59Z'),
    report(period.end),
  ];

  const s = summarize(period, reports, staff);

  assert.equal(s.received, 5);
  assert.equal(s.receivedDelta, 4);
  assert.equal(s.status.Resolved, 3);
  assert.equal(s.open, 2);
  assert.equal(s.unassignedOpen, 1);
  assert.equal(s.priority.High, 5);
  assert.deepEqual(s.weeklyVolume.map((week) => week.received), [1, 0, 1, 0, 3]);
  assert.deepEqual(s.resolutionWeekly, [2, null, null, null, 3]);
  assert.equal(s.meanResolutionDays, 2.5);
  assert.equal(s.timed, 2);
  assert.equal(s.meanResolutionDelta, 2.5);
  assert.deepEqual(
    s.technicians.map((tech) => [tech.id, tech.open, tech.resolved]),
    [['t', 1, 1], ['old', 0, 1]]
  );
});