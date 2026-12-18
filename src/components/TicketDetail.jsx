import { useState } from "react";
import { AGENTS, CATEGORIES, PRIORITY, STATUS } from "../lib/constants.js";
import { agentName, ticketLabel } from "../lib/tickets.js";
import Icon from "./Icon.jsx";
import {
  absoluteDate,
  Avatar,
  CloseButton,
  relativeDate,
  Select,
  StatusBadge,
} from "./ui.jsx";
export default function TicketDetail({
  ticket,
  onClose,
  onEdit,
  onChange,
  onNote,
}) {
  const [tab, setTab] = useState("notes");
  const [body, setBody] = useState("");
  const [noteError, setNoteError] = useState("");
  function submit() {
    if (!body.trim()) {
      setNoteError("Write a note before adding it.");
      return;
    }
    onNote(body);
    setBody("");
    setNoteError("");
  }
  return (
    <div className="ticket-detail">
      <div className="drawer-topline">
        <span className="ticket-number">{ticketLabel(ticket)}</span>
        <span className="drawer-top-actions">
          <button
            className="button button-small button-secondary"
            onClick={onEdit}
          >
            <Icon name="edit" size={15} />
            Edit
          </button>
          <CloseButton onClick={onClose} label="Close ticket details" />
        </span>
      </div>
      <div className="drawer-body">
        <StatusBadge status={ticket.status} />
        <h2 id="modal-title" className="detail-title">
          {ticket.title}
        </h2>
        <div className="requester-line">
          <Avatar name={ticket.requesterName} />
          <div>
            <strong>{ticket.requesterName}</strong>
            <span>{ticket.requesterEmail}</span>
          </div>
          <span className="requester-label">Requester</span>
        </div>
        <div className="detail-properties">
          <label>
            <span>Status</span>
            <Select
              aria-label="Ticket status"
              value={ticket.status}
              onChange={(event) =>
                onChange({
                  status: event.target.value,
                })
              }
            >
              {Object.entries(STATUS).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label>
            <span>Priority</span>
            <Select
              aria-label="Ticket priority"
              value={ticket.priority}
              onChange={(event) =>
                onChange({
                  priority: event.target.value,
                })
              }
            >
              {Object.entries(PRIORITY).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label>
            <span>Assignee</span>
            <Select
              aria-label="Ticket assignee"
              value={ticket.assigneeId ?? ""}
              onChange={(event) =>
                onChange({
                  assigneeId: event.target.value || null,
                })
              }
            >
              <option value="">Unassigned</option>
              {AGENTS.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </Select>
          </label>
          <label>
            <span>Category</span>
            <Select
              aria-label="Ticket category"
              value={ticket.category}
              onChange={(event) =>
                onChange({
                  category: event.target.value,
                })
              }
            >
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </Select>
          </label>
        </div>
        <section className="detail-description">
          <h3>Description</h3>
          <p>{ticket.description}</p>
        </section>
        <div className="detail-tabs">
          <button
            className={tab === "notes" ? "active" : ""}
            aria-pressed={tab === "notes"}
            onClick={() => setTab("notes")}
          >
            Internal notes<span>{ticket.notes.length}</span>
          </button>
          <button
            className={tab === "activity" ? "active" : ""}
            aria-pressed={tab === "activity"}
            onClick={() => setTab("activity")}
          >
            Activity<span>{ticket.history.length}</span>
          </button>
        </div>
        {tab === "notes" ? (
          <>
            <div className="notes-list">
              {ticket.notes.length ? (
                ticket.notes.map((note) => (
                  <article className="note-card" key={note.id}>
                    <div className="note-header">
                      <Avatar agentId={note.authorId} small />
                      <strong>{agentName(note.authorId)}</strong>
                      <time
                        dateTime={new Date(note.createdAt).toISOString()}
                        title={absoluteDate(note.createdAt)}
                      >
                        {relativeDate(note.createdAt)}
                      </time>
                    </div>
                    <p>{note.body}</p>
                  </article>
                ))
              ) : (
                <p className="no-notes">
                  A little context goes a long way. Add the first internal note.
                </p>
              )}
            </div>
            <form
              className="note-composer"
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
            >
              <label htmlFor="internal-note">Add an internal note</label>
              <textarea
                id="internal-note"
                rows={4}
                value={body}
                maxLength={3000}
                aria-invalid={!!noteError}
                aria-describedby={noteError ? "note-error" : "note-hint"}
                onChange={(event) => {
                  setBody(event.target.value);
                  setNoteError("");
                }}
                placeholder="Troubleshooting steps, context, or a helpful update…"
              />
              {noteError && (
                <p id="note-error" className="field-error" role="alert">
                  {noteError}
                </p>
              )}
              <div>
                <span id="note-hint">
                  <Icon name="note" size={14} />
                  Only visible in this workspace
                </span>
                <button
                  className="button button-primary button-small"
                  type="submit"
                >
                  Add note
                </button>
              </div>
            </form>
          </>
        ) : (
          <ol className="activity-list">
            {[...ticket.history]
              .sort((a, b) => b.createdAt - a.createdAt)
              .map((event) => (
                <li key={event.id}>
                  <span className="activity-bullet">
                    <Icon name="clock" size={14} />
                  </span>
                  <div>
                    <p>
                      <strong>
                        {event.actorId
                          ? agentName(event.actorId)
                          : ticket.requesterName}
                      </strong>{" "}
                      {event.action}.
                    </p>
                    <time dateTime={new Date(event.createdAt).toISOString()}>
                      {absoluteDate(event.createdAt)}
                    </time>
                  </div>
                </li>
              ))}
          </ol>
        )}
        <div className="detail-dates">
          <span>Created {absoluteDate(ticket.createdAt)}</span>
          <span>Updated {absoluteDate(ticket.updatedAt)}</span>
        </div>
      </div>
    </div>
  );
}
