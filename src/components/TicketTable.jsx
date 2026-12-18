import { useEffect, useRef } from "react";
import { agentName, ticketLabel } from "../lib/tickets.js";
import Icon from "./Icon.jsx";
import {
  absoluteDate,
  Avatar,
  PriorityBadge,
  relativeDate,
  StatusBadge,
} from "./ui.jsx";
export function SelectionBox({ checked, mixed = false, label, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = mixed;
  }, [mixed]);
  return (
    <input
      ref={ref}
      type="checkbox"
      className="selection-box"
      checked={checked}
      onChange={onChange}
      aria-label={label}
    />
  );
}
export function TicketTable({
  tickets,
  onOpen,
  selected,
  onToggle,
  onSelectPage,
  sortKey,
  direction,
  onSort,
  compact = false,
}) {
  const allSelected =
    tickets.length > 0 && tickets.every((ticket) => selected?.has(ticket.id));
  const someSelected = tickets.some((ticket) => selected?.has(ticket.id));
  const heading = (label, key) =>
    onSort ? (
      <button
        className={`table-sort ${sortKey === key ? "is-sorted" : ""}`}
        onClick={() => onSort(key)}
      >
        {label}
        <Icon name="sort" size={14} />
        <span className="sr-only">
          {sortKey === key
            ? `, ${direction === "asc" ? "ascending" : "descending"}`
            : ", sort"}
        </span>
      </button>
    ) : (
      label
    );
  return (
    <div className={`table-scroll ${compact ? "table-compact" : ""}`}>
      <table className="ticket-table">
        <thead>
          <tr>
            {selected && (
              <th className="selection-cell">
                <SelectionBox
                  checked={allSelected}
                  mixed={someSelected && !allSelected}
                  label="Select all tickets on this page"
                  onChange={() => onSelectPage?.()}
                />
              </th>
            )}
            <th
              className="subject-column"
              aria-sort={
                sortKey === "title"
                  ? direction === "asc"
                    ? "ascending"
                    : "descending"
                  : undefined
              }
            >
              {heading("Ticket", "title")}
            </th>
            <th
              aria-sort={
                sortKey === "priority"
                  ? direction === "asc"
                    ? "ascending"
                    : "descending"
                  : undefined
              }
            >
              {heading("Priority", "priority")}
            </th>
            <th
              aria-sort={
                sortKey === "status"
                  ? direction === "asc"
                    ? "ascending"
                    : "descending"
                  : undefined
              }
            >
              {heading("Status", "status")}
            </th>
            {!compact && <th>Assignee</th>}
            <th
              aria-sort={
                sortKey === "updatedAt"
                  ? direction === "asc"
                    ? "ascending"
                    : "descending"
                  : undefined
              }
            >
              {heading("Updated", "updatedAt")}
            </th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr
              key={ticket.id}
              className={selected?.has(ticket.id) ? "is-selected" : ""}
            >
              {selected && (
                <td className="selection-cell">
                  <SelectionBox
                    checked={selected.has(ticket.id)}
                    label={`Select ${ticketLabel(ticket)}`}
                    onChange={() => onToggle?.(ticket.id)}
                  />
                </td>
              )}
              <td className="ticket-subject-cell">
                <button
                  className="ticket-subject"
                  onClick={() => onOpen(ticket.id)}
                >
                  <span className="ticket-number">{ticketLabel(ticket)}</span>{" "}
                  <span>{ticket.title}</span>
                </button>
                <p className="ticket-requester">
                  {ticket.requesterName}
                  <span aria-hidden="true"> · </span>
                  {ticket.category}
                </p>
              </td>
              <td>
                <PriorityBadge priority={ticket.priority} />
              </td>
              <td>
                <StatusBadge status={ticket.status} />
              </td>
              {!compact && (
                <td>
                  <span className="table-assignee">
                    <Avatar agentId={ticket.assigneeId} small />
                    <span>{agentName(ticket.assigneeId).split(" ")[0]}</span>
                  </span>
                </td>
              )}
              <td>
                <time
                  className="table-time"
                  dateTime={new Date(ticket.updatedAt).toISOString()}
                  title={absoluteDate(ticket.updatedAt)}
                >
                  {relativeDate(ticket.updatedAt)}
                </time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
