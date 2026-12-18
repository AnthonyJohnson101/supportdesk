import { AGENTS, CATEGORIES, PRIORITY, STATUS } from "./constants.js";
export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
export const PRIORITY_WEIGHT = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};
export const agentName = (id) =>
  AGENTS.find((agent) => agent.id === id)?.name ?? "Unassigned";
export const ticketLabel = (ticket) => `SD-${ticket.number}`;
let idSequence = 0;
function uid() {
  const crypto = globalThis.crypto;
  if (typeof crypto?.randomUUID === "function") return crypto.randomUUID();
  // getRandomValues also works on HTTP origins where randomUUID is unavailable.
  if (typeof crypto?.getRandomValues === "function") {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (value) =>
      value.toString(16).padStart(2, "0"),
    ).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  // Final fallback for local demo records; these IDs are not security tokens.
  idSequence += 1;
  const random = Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(
    36,
  );
  return `local-${Date.now().toString(36)}-${idSequence.toString(36)}-${random}`;
}
export function inputErrors(input) {
  const errors = {};
  if (!input.title.trim() || input.title.trim().length > 140)
    errors.title = "Enter a subject between 1 and 140 characters.";
  if (!input.description.trim() || input.description.trim().length > 5000)
    errors.description = "Describe the request in 1–5,000 characters.";
  if (!input.requesterName.trim() || input.requesterName.trim().length > 80)
    errors.requesterName = "Enter a requester name (up to 80 characters).";
  if (
    input.requesterEmail.length > 140 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.requesterEmail.trim())
  )
    errors.requesterEmail = "Enter a valid email address.";
  if (!Object.hasOwn(STATUS, input.status))
    errors.status = "Choose a valid status.";
  if (!Object.hasOwn(PRIORITY, input.priority))
    errors.priority = "Choose a valid priority.";
  if (!CATEGORIES.includes(input.category))
    errors.category = "Choose a valid category.";
  if (
    input.assigneeId !== null &&
    !AGENTS.some((agent) => agent.id === input.assigneeId)
  )
    errors.assigneeId = "Choose a valid agent.";
  return errors;
}
export function cleanInput(input) {
  const errors = inputErrors(input);
  if (Object.keys(errors).length) throw new Error(Object.values(errors)[0]);
  return {
    ...input,
    title: input.title.trim(),
    description: input.description.trim(),
    requesterName: input.requesterName.trim(),
    requesterEmail: input.requesterEmail.trim(),
  };
}
export function createTicket(workspace, input, now = Date.now()) {
  const fields = cleanInput(input);
  const number = Math.max(
    workspace.nextNumber,
    1001,
    ...workspace.tickets.map((ticket) => ticket.number + 1),
  );
  const ticket = {
    ...fields,
    id: uid(),
    number,
    createdAt: now,
    updatedAt: now,
    resolvedAt: fields.status === "resolved" ? now : null,
    notes: [],
    history: [
      {
        id: uid(),
        actorId: workspace.currentAgentId,
        action: "created this ticket",
        createdAt: now,
      },
    ],
  };
  return {
    workspace: {
      ...workspace,
      nextNumber: number + 1,
      tickets: [ticket, ...workspace.tickets],
    },
    ticket,
  };
}
export function updateTicket(workspace, id, patch, now = Date.now()) {
  const old = workspace.tickets.find((ticket) => ticket.id === id);
  if (!old) throw new Error("This ticket could not be found.");
  const input = cleanInput({ ...old, ...patch });
  const keys = [
    "title",
    "description",
    "requesterName",
    "requesterEmail",
    "category",
    "status",
    "priority",
    "assigneeId",
  ];
  const changes = keys.filter((key) => old[key] !== input[key]);
  if (!changes.length) return workspace;
  const labels = {
    title: "subject",
    description: "description",
    requesterName: "requester name",
    requesterEmail: "requester email",
    category: "category",
    status: "status",
    priority: "priority",
    assigneeId: "assignee",
  };
  const display = (key, value) =>
    key === "status"
      ? STATUS[value]
      : key === "priority"
        ? PRIORITY[value]
        : key === "assigneeId"
          ? agentName(value)
          : String(value);
  const history = changes.map((key) => ({
    id: uid(),
    actorId: workspace.currentAgentId,
    action: [
      "title",
      "description",
      "requesterEmail",
      "requesterName",
    ].includes(key)
      ? `updated the ${labels[key]}`
      : `changed ${labels[key]} from ${display(key, old[key])} to ${display(key, input[key])}`,
    createdAt: now,
  }));
  const next = {
    ...old,
    ...input,
    updatedAt: now,
    resolvedAt: input.status === "resolved" ? (old.resolvedAt ?? now) : null,
    history: [...old.history, ...history],
  };
  return {
    ...workspace,
    tickets: workspace.tickets.map((ticket) =>
      ticket.id === id ? next : ticket,
    ),
  };
}
export function addNote(workspace, id, body, now = Date.now()) {
  const text = body.trim();
  if (!text || text.length > 3000)
    throw new Error("Write a note between 1 and 3,000 characters.");
  if (!workspace.tickets.some((ticket) => ticket.id === id))
    throw new Error("This ticket could not be found.");
  return {
    ...workspace,
    tickets: workspace.tickets.map((ticket) =>
      ticket.id !== id
        ? ticket
        : {
            ...ticket,
            updatedAt: now,
            notes: [
              ...ticket.notes,
              {
                id: uid(),
                authorId: workspace.currentAgentId,
                body: text,
                createdAt: now,
              },
            ],
            history: [
              ...ticket.history,
              {
                id: uid(),
                actorId: workspace.currentAgentId,
                action: "added an internal note",
                createdAt: now,
              },
            ],
          },
    ),
  };
}
export function filterTickets(
  tickets,
  filters,
  sortKey = "updatedAt",
  direction = "desc",
) {
  const query = filters.query.trim().toLocaleLowerCase();
  const result = tickets.filter((ticket) => {
    const text = [
      ticketLabel(ticket),
      ticket.title,
      ticket.description,
      ticket.requesterName,
      ticket.requesterEmail,
      ticket.category,
      ...ticket.notes.map((note) => note.body),
    ]
      .join(" ")
      .toLocaleLowerCase();
    return (
      (!query || text.includes(query)) &&
      (filters.status === "all" || ticket.status === filters.status) &&
      (filters.priority === "all" || ticket.priority === filters.priority) &&
      (filters.category === "all" || ticket.category === filters.category) &&
      (filters.assigneeId === "all" ||
        (filters.assigneeId === "unassigned"
          ? ticket.assigneeId === null
          : ticket.assigneeId === filters.assigneeId))
    );
  });
  return result.sort((a, b) => {
    const aValue =
      sortKey === "priority" ? PRIORITY_WEIGHT[a.priority] : a[sortKey];
    const bValue =
      sortKey === "priority" ? PRIORITY_WEIGHT[b.priority] : b[sortKey];
    const compare =
      typeof aValue === "string"
        ? aValue.localeCompare(String(bValue))
        : Number(aValue) - Number(bValue);
    return compare
      ? compare * (direction === "asc" ? 1 : -1)
      : b.updatedAt - a.updatedAt || b.number - a.number;
  });
}
export function startOfDay(time) {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}
export function report(tickets, days = 7, now = Date.now()) {
  const rangeStart = new Date(startOfDay(now));
  rangeStart.setDate(rangeStart.getDate() - (days - 1));
  const start = rangeStart.getTime();
  const received = tickets.filter(
    (ticket) => ticket.createdAt >= start && ticket.createdAt <= now,
  );
  const resolved = tickets.filter(
    (ticket) =>
      ticket.status === "resolved" &&
      ticket.resolvedAt !== null &&
      ticket.resolvedAt >= start &&
      ticket.resolvedAt <= now,
  );
  const resolutionHours = resolved.length
    ? resolved.reduce(
        (sum, ticket) => sum + (ticket.resolvedAt - ticket.createdAt) / HOUR,
        0,
      ) / resolved.length
    : 0;
  const trend = Array.from({ length: days }, (_, index) => {
    const date = new Date(start);
    date.setDate(date.getDate() + index);
    const dayStart = date.getTime();
    const nextDay = new Date(dayStart);
    nextDay.setDate(nextDay.getDate() + 1);
    return {
      date: dayStart,
      received: tickets.filter(
        (ticket) =>
          ticket.createdAt >= dayStart &&
          ticket.createdAt < nextDay.getTime() &&
          ticket.createdAt <= now,
      ).length,
      resolved: resolved.filter(
        (ticket) =>
          ticket.resolvedAt >= dayStart &&
          ticket.resolvedAt < nextDay.getTime(),
      ).length,
    };
  });
  return {
    received,
    resolved,
    resolutionHours,
    trend,
    active: tickets.filter((ticket) => ticket.status !== "resolved"),
    unassigned: tickets.filter(
      (ticket) => !ticket.assigneeId && ticket.status !== "resolved",
    ),
  };
}
const object = (value) =>
  !!value && typeof value === "object" && !Array.isArray(value);
const text = (value, limit) =>
  typeof value === "string" && value.length > 0 && value.length <= limit;
const timestamp = (value) =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= 0 &&
  value <= 8_640_000_000_000_000;
const agent = (value) => AGENTS.some((entry) => entry.id === value);
export function parseWorkspace(raw) {
  if (
    !object(raw) ||
    raw.schemaVersion !== 1 ||
    !text(raw.name, 60) ||
    !agent(raw.currentAgentId) ||
    !["light", "dark"].includes(String(raw.theme)) ||
    !Number.isSafeInteger(raw.nextNumber) ||
    Number(raw.nextNumber) < 1001 ||
    Number(raw.nextNumber) > 1_000_000_000 ||
    !Array.isArray(raw.tickets) ||
    raw.tickets.length > 1000
  )
    throw new Error("This is not a valid SupportDesk backup (version 1).");
  const ids = new Set();
  const numbers = new Set();
  for (const entry of raw.tickets) {
    if (
      !object(entry) ||
      !text(entry.id, 100) ||
      !Number.isSafeInteger(entry.number) ||
      Number(entry.number) < 1001 ||
      Number(entry.number) >= 1_000_000_000 ||
      !timestamp(entry.createdAt) ||
      !timestamp(entry.updatedAt) ||
      entry.updatedAt < entry.createdAt ||
      !(
        entry.resolvedAt === null ||
        (timestamp(entry.resolvedAt) && entry.resolvedAt >= entry.createdAt)
      ) ||
      !Array.isArray(entry.notes) ||
      entry.notes.length > 200 ||
      !Array.isArray(entry.history) ||
      entry.history.length > 500
    )
      throw new Error("The backup contains an invalid ticket.");
    for (const key of [
      "title",
      "description",
      "requesterName",
      "requesterEmail",
      "status",
      "priority",
      "category",
    ])
      if (typeof entry[key] !== "string")
        throw new Error("The backup contains incomplete ticket fields.");
    if (entry.assigneeId !== null && !agent(entry.assigneeId))
      throw new Error("A ticket has an unknown agent.");
    if (Object.keys(inputErrors(entry)).length)
      throw new Error("The backup contains invalid ticket details.");
    if (
      entry.status === "resolved"
        ? entry.resolvedAt === null
        : entry.resolvedAt !== null
    )
      throw new Error("Ticket resolution dates do not match their statuses.");
    if (ids.has(String(entry.id)) || numbers.has(Number(entry.number)))
      throw new Error("The backup contains duplicate ticket IDs or numbers.");
    ids.add(String(entry.id));
    numbers.add(Number(entry.number));
    for (const note of entry.notes)
      if (
        !object(note) ||
        !text(note.id, 100) ||
        !agent(note.authorId) ||
        !text(note.body, 3000) ||
        !timestamp(note.createdAt) ||
        note.createdAt < entry.createdAt
      )
        throw new Error("The backup contains an invalid note.");
    for (const event of entry.history)
      if (
        !object(event) ||
        !text(event.id, 100) ||
        !(event.actorId === null || agent(event.actorId)) ||
        !text(event.action, 1000) ||
        !timestamp(event.createdAt) ||
        event.createdAt < entry.createdAt
      )
        throw new Error("The backup contains invalid activity history.");
  }
  const copy = structuredClone(raw);
  copy.nextNumber = Math.max(
    copy.nextNumber,
    1001,
    ...copy.tickets.map((ticket) => ticket.number + 1),
  );
  return copy;
}
export function parseBackup(contents) {
  if (contents.length > 5_000_000)
    throw new Error("Choose a backup smaller than 5 MB.");
  try {
    return parseWorkspace(JSON.parse(contents));
  } catch (error) {
    if (error instanceof SyntaxError)
      throw new Error(
        "This file is not valid JSON. Choose a SupportDesk backup.",
      );
    throw error;
  }
}
export function csvCell(value) {
  let text = String(value ?? "");
  if (/^[=+@-]/.test(text.trimStart()) || /^[\t\r]/.test(text))
    text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
export function ticketsCSV(tickets) {
  return [
    [
      "Ticket",
      "Subject",
      "Status",
      "Priority",
      "Category",
      "Assignee",
      "Requester",
      "Email",
      "Created",
      "Updated",
    ],
    ...tickets.map((ticket) => [
      ticketLabel(ticket),
      ticket.title,
      STATUS[ticket.status],
      PRIORITY[ticket.priority],
      ticket.category,
      agentName(ticket.assigneeId),
      ticket.requesterName,
      ticket.requesterEmail,
      new Date(ticket.createdAt).toISOString(),
      new Date(ticket.updatedAt).toISOString(),
    ]),
  ]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}
