import test from "node:test";
import assert from "node:assert/strict";
import { createDemoWorkspace } from "../src/lib/seed.js";
import {
  addNote,
  createTicket,
  csvCell,
  filterTickets,
  HOUR,
  parseBackup,
  parseWorkspace,
  report,
  ticketsCSV,
  updateTicket,
} from "../src/lib/tickets.js";
import { EMPTY_FILTERS } from "../src/lib/constants.js";
const now = new Date("2026-12-18T18:00:00Z").getTime();
const input = {
  title: "  Test monitor issue  ",
  description: "  The second monitor is not detected.  ",
  requesterName: "  Jamie Taylor ",
  requesterEmail: "jamie@example.com",
  priority: "high",
  status: "open",
  category: "Hardware",
  assigneeId: "tony",
};
test("the fictional workspace passes the same validation used for backups", () => {
  const workspace = createDemoWorkspace(now);
  const restored = parseBackup(JSON.stringify(workspace));
  assert.deepEqual(restored, workspace);
  assert.equal(restored.tickets.length, 36);
  assert.ok(
    restored.tickets.every((ticket) =>
      ticket.requesterEmail.endsWith("@example.com"),
    ),
  );
});
test("creating a ticket trims fields, allocates a unique number, and preserves the old state", () => {
  const workspace = createDemoWorkspace(now);
  const snapshot = structuredClone(workspace);
  const result = createTicket(workspace, input, now);
  assert.equal(result.ticket.number, 1037);
  assert.equal(result.ticket.title, "Test monitor issue");
  assert.equal(result.ticket.history[0].actorId, "tony");
  assert.equal(result.workspace.tickets.length, 37);
  assert.equal(result.workspace.nextNumber, 1038);
  assert.deepEqual(workspace, snapshot);
});
test("a stale number counter cannot create a duplicate ticket number", () => {
  const workspace = createDemoWorkspace(now);
  workspace.nextNumber = 1001;
  assert.equal(createTicket(workspace, input, now).ticket.number, 1037);
});
test("invalid form data never creates a ticket", () => {
  assert.throws(
    () =>
      createTicket(createDemoWorkspace(now), { ...input, title: "  " }, now),
    /subject/,
  );
  assert.throws(
    () =>
      createTicket(
        createDemoWorkspace(now),
        { ...input, requesterEmail: "invalid" },
        now,
      ),
    /email/,
  );
});
test("resolving and reopening set and clear the resolution timestamp with activity history", () => {
  const initial = createDemoWorkspace(now);
  const id = initial.tickets[0].id;
  const resolved = updateTicket(
    initial,
    id,
    { status: "resolved" },
    now + HOUR,
  );
  const ticket = resolved.tickets.find((entry) => entry.id === id);
  assert.equal(ticket.resolvedAt, now + HOUR);
  assert.match(ticket.history.at(-1).action, /Open to Resolved/);
  const reopened = updateTicket(
    resolved,
    id,
    { status: "in_progress" },
    now + 2 * HOUR,
  );
  assert.equal(
    reopened.tickets.find((entry) => entry.id === id).resolvedAt,
    null,
  );
  assert.equal(initial.tickets[0].status, "open");
});
test("saving unchanged values does not add misleading activity", () => {
  const workspace = createDemoWorkspace(now);
  assert.equal(
    updateTicket(workspace, workspace.tickets[0].id, {
      title: workspace.tickets[0].title,
    }),
    workspace,
  );
});
test("notes preserve literal text, update activity, and reject empty notes", () => {
  const initial = createDemoWorkspace(now);
  const id = initial.tickets[0].id;
  const next = addNote(initial, id, "  <script>literal note</script>  ", now);
  const ticket = next.tickets.find((entry) => entry.id === id);
  assert.equal(ticket.notes.at(-1).body, "<script>literal note</script>");
  assert.match(ticket.history.at(-1).action, /internal note/);
  assert.equal(ticket.updatedAt, now);
  assert.throws(() => addNote(initial, id, "  "), /Write a note/);
});
test("search and filters combine instead of overriding each other", () => {
  const workspace = createDemoWorkspace(now);
  const filtered = filterTickets(workspace.tickets, {
    ...EMPTY_FILTERS,
    query: "vpn",
    category: "Network",
    status: "open",
    priority: "high",
    assigneeId: "tony",
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].number, 1001);
  assert.equal(
    filterTickets(workspace.tickets, {
      ...EMPTY_FILTERS,
      query: "vpn",
      status: "resolved",
    }).length,
    0,
  );
  assert.equal(
    filterTickets(workspace.tickets, { ...EMPTY_FILTERS, query: "  SD-1001  " })
      .length,
    1,
  );
});
test("search includes internal note content and returns a new sorted array", () => {
  const initial = createDemoWorkspace(now);
  const sourceOrder = initial.tickets.map((ticket) => ticket.id);
  const workspace = addNote(
    initial,
    initial.tickets[1].id,
    "Unique diagnostic fingerprint",
    now,
  );
  assert.equal(
    filterTickets(workspace.tickets, {
      ...EMPTY_FILTERS,
      query: "DIAGNOSTIC FINGERPRINT",
    }).length,
    1,
  );
  const result = filterTickets(
    initial.tickets,
    EMPTY_FILTERS,
    "priority",
    "desc",
  );
  assert.equal(result[0].priority, "critical");
  assert.deepEqual(
    initial.tickets.map((ticket) => ticket.id),
    sourceOrder,
  );
});
test("backup import rejects duplicate ticket IDs and duplicate numbers", () => {
  const workspace = createDemoWorkspace(now);
  workspace.tickets[1].id = workspace.tickets[0].id;
  assert.throws(() => parseWorkspace(workspace), /duplicate/);
  const other = createDemoWorkspace(now);
  other.tickets[1].number = other.tickets[0].number;
  assert.throws(() => parseWorkspace(other), /duplicate/);
});
test("backup import rejects malformed data, foreign agents, and inconsistent resolution dates", () => {
  assert.throws(() => parseBackup("not json"), /valid JSON/);
  assert.throws(() => parseWorkspace({ schemaVersion: 3 }), /version 1/);
  const workspace = createDemoWorkspace(now);
  workspace.tickets[0].resolvedAt = now;
  assert.throws(() => parseWorkspace(workspace), /resolution dates/);
  const other = createDemoWorkspace(now);
  other.tickets[0].assigneeId = "unknown";
  assert.throws(() => parseWorkspace(other), /unknown agent/);
});
test("backup import keeps monotonically increasing IDs and handles an empty workspace", () => {
  const workspace = createDemoWorkspace(now);
  workspace.nextNumber = 1001;
  assert.equal(parseWorkspace(workspace).nextNumber, 1037);
  assert.equal(parseWorkspace({ ...workspace, tickets: [] }).tickets.length, 0);
});
test("CSV export escapes quotes and newlines and neutralizes formula-like cells", () => {
  assert.equal(
    csvCell('Hello, "team"\nNext line'),
    '"Hello, ""team""\nNext line"',
  );
  assert.equal(csvCell("=SUM(A1:A9)"), '"\'=SUM(A1:A9)"');
  assert.equal(csvCell("  @formula"), '"\'  @formula"');
  assert.match(ticketsCSV(createDemoWorkspace(now).tickets), /"SD-1001"/);
});
test("report calculations use actual ticket timestamps and update after a resolution", () => {
  const workspace = { ...createDemoWorkspace(now), tickets: [] };
  const created = createTicket(workspace, input, now - 3 * HOUR);
  const resolved = updateTicket(
    created.workspace,
    created.ticket.id,
    { status: "resolved" },
    now - HOUR,
  );
  const data = report(resolved.tickets, 7, now);
  assert.equal(data.received.length, 1);
  assert.equal(data.resolved.length, 1);
  assert.equal(data.active.length, 0);
  assert.equal(data.resolutionHours, 2);
  assert.equal(data.trend.length, 7);
  assert.equal(
    data.trend.reduce((sum, day) => sum + day.resolved, 0),
    1,
  );
});
test("empty reports contain zero counts and no invalid averages", () => {
  const data = report([], 7, now);
  assert.equal(data.resolutionHours, 0);
  assert.equal(data.active.length, 0);
  assert.equal(data.received.length, 0);
  assert.ok(
    data.trend.every((day) => day.received === 0 && day.resolved === 0),
  );
});
test("report ranges follow local midnights across daylight-saving changes", () => {
  const previous = process.env.TZ;
  process.env.TZ = "America/New_York";
  try {
    const time = new Date("2026-11-03T15:00:00-05:00").getTime();
    const data = report([], 7, time);
    assert.ok(data.trend.every((day) => new Date(day.date).getHours() === 0));
  } finally {
    if (previous) process.env.TZ = previous;
    else delete process.env.TZ;
  }
});
