import { useEffect, useMemo, useState } from "react";
import {
  AGENTS,
  CATEGORIES,
  EMPTY_FILTERS,
  PRIORITY,
  STATUS,
} from "../lib/constants.js";
import {
  agentName,
  filterTickets,
  ticketLabel,
  ticketsCSV,
} from "../lib/tickets.js";
import { downloadFile } from "../lib/storage.js";
import Icon from "../components/Icon.jsx";
import {
  Avatar,
  EmptyState,
  PriorityBadge,
  SectionHeading,
  Select,
} from "../components/ui.jsx";
import { TicketTable } from "../components/TicketTable.jsx";
export default function Tickets({
  workspace,
  filters,
  onFilters,
  onOpen,
  onCreate,
  onBulkChange,
}) {
  const [view, setView] = useState("list");
  const [sortKey, setSortKey] = useState("updatedAt");
  const [direction, setDirection] = useState("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selection, setSelection] = useState(new Set());
  const [dragOver, setDragOver] = useState(null);
  const filtered = useMemo(
    () => filterTickets(workspace.tickets, filters, sortKey, direction),
    [workspace.tickets, filters, sortKey, direction],
  );
  const tabBase = filterTickets(workspace.tickets, {
    ...filters,
    status: "all",
  });
  const selected = new Set(
    [...selection].filter((id) =>
      workspace.tickets.some((ticket) => ticket.id === id),
    ),
  );
  const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, maxPage);
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const hasFilters = Object.keys(EMPTY_FILTERS).some(
    (key) => filters[key] !== EMPTY_FILTERS[key],
  );
  useEffect(() => {
    setPage(1);
  }, [filters, sortKey, direction, pageSize]);
  function sort(key) {
    if (key === sortKey) setDirection(direction === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setDirection(key === "title" || key === "status" ? "asc" : "desc");
    }
  }
  function toggle(id) {
    setSelection((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function togglePage() {
    setSelection((current) => {
      const next = new Set(current);
      const all = visible.every((ticket) => current.has(ticket.id));
      visible.forEach((ticket) =>
        all ? next.delete(ticket.id) : next.add(ticket.id),
      );
      return next;
    });
  }
  function bulk(patch) {
    onBulkChange([...selected], patch);
    setSelection(new Set());
  }
  function drop(event, status) {
    event.preventDefault();
    setDragOver(null);
    const id = event.dataTransfer.getData("text/supportdesk-ticket");
    if (filtered.some((ticket) => ticket.id === id))
      onBulkChange([id], { status });
  }
  function BoardCard({ ticket }) {
    return (
      <article
        className="board-card"
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData("text/supportdesk-ticket", ticket.id);
          event.dataTransfer.effectAllowed = "move";
        }}
        onDragEnd={() => setDragOver(null)}
      >
        <div className="board-card-meta">
          <span>{ticketLabel(ticket)}</span>
          <PriorityBadge priority={ticket.priority} />
        </div>
        <button className="board-title" onClick={() => onOpen(ticket.id)}>
          {ticket.title}
        </button>
        <p className="board-category">{ticket.category}</p>
        <div className="board-card-footer">
          <span className="board-requester" title={ticket.requesterName}>
            {ticket.requesterName}
          </span>
          <span title={agentName(ticket.assigneeId)}>
            <Avatar agentId={ticket.assigneeId} small />
          </span>
        </div>
        <label className="board-move">
          <span className="sr-only">Status for {ticketLabel(ticket)}</span>
          <Select
            aria-label={`Status for ${ticketLabel(ticket)}`}
            value={ticket.status}
            onChange={(event) =>
              onBulkChange([ticket.id], {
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
      </article>
    );
  }
  return (
    <>
      <SectionHeading
        title="Tickets"
        subtitle="A little organization. A better support experience."
      >
        <button
          className="button button-secondary"
          onClick={() =>
            downloadFile(
              "supportdesk-tickets.csv",
              ticketsCSV(filtered),
              "text/csv;charset=utf-8",
            )
          }
        >
          <Icon name="download" size={17} />
          Export CSV
        </button>
        <button className="button button-primary" onClick={onCreate}>
          <Icon name="plus" size={18} />
          New ticket
        </button>
      </SectionHeading>
      <section className="panel tickets-panel" aria-label="Ticket queue">
        <div className="ticket-tabs" aria-label="Filter by status">
          {["all", ...Object.keys(STATUS)].map((status) => {
            const count =
              status === "all"
                ? tabBase.length
                : tabBase.filter((ticket) => ticket.status === status).length;
            return (
              <button
                className={`ticket-tab ${filters.status === status ? "active" : ""}`}
                key={status}
                aria-pressed={filters.status === status}
                onClick={() => onFilters({ ...filters, status: status })}
              >
                {status === "all" ? "All tickets" : STATUS[status]}
                <span>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="queue-toolbar">
          <div className="queue-search">
            <Icon name="search" size={18} />
            <input
              aria-label="Search ticket queue"
              placeholder="Search by subject, ID, or requester…"
              value={filters.query}
              onChange={(event) =>
                onFilters({ ...filters, query: event.target.value })
              }
            />
            {filters.query && (
              <button
                className="small-icon"
                aria-label="Clear ticket search"
                onClick={() => onFilters({ ...filters, query: "" })}
              >
                <Icon name="close" size={15} />
              </button>
            )}
          </div>
          <div className="queue-filters">
            <Select
              aria-label="Filter by priority"
              value={filters.priority}
              onChange={(event) =>
                onFilters({
                  ...filters,
                  priority: event.target.value,
                })
              }
            >
              <option value="all">All priorities</option>
              {Object.entries(PRIORITY).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by assignee"
              value={filters.assigneeId}
              onChange={(event) =>
                onFilters({
                  ...filters,
                  assigneeId: event.target.value,
                })
              }
            >
              <option value="all">All agents</option>
              <option value="unassigned">Unassigned</option>
              {AGENTS.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by category"
              value={filters.category}
              onChange={(event) =>
                onFilters({
                  ...filters,
                  category: event.target.value,
                })
              }
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </Select>
          </div>
          <div className="view-toggle" aria-label="Ticket view">
            <button
              className={view === "list" ? "active" : ""}
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
            >
              <Icon name="list" size={18} />
            </button>
            <button
              className={view === "board" ? "active" : ""}
              aria-label="Board view"
              aria-pressed={view === "board"}
              onClick={() => setView("board")}
            >
              <Icon name="board" size={18} />
            </button>
          </div>
        </div>
        {hasFilters && (
          <div className="filter-summary">
            <Icon name="filter" size={16} />
            <span role="status">
              {filtered.length} matching ticket
              {filtered.length === 1 ? "" : "s"}
            </span>
            <button
              className="link-button"
              onClick={() => onFilters({ ...EMPTY_FILTERS })}
            >
              Clear filters
            </button>
          </div>
        )}
        {selected.size > 0 && view === "list" && (
          <div className="bulk-toolbar">
            <strong>{selected.size} selected</strong>
            <button
              className="button button-small button-secondary"
              onClick={() => bulk({ assigneeId: workspace.currentAgentId })}
            >
              Assign to me
            </button>
            <Select
              aria-label="Change selected tickets status"
              value=""
              onChange={(event) => {
                if (event.target.value) bulk({ status: event.target.value });
              }}
            >
              <option value="" disabled>
                Change status
              </option>
              {Object.entries(STATUS).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </Select>
            <button
              className="link-button"
              onClick={() => setSelection(new Set())}
            >
              Clear selection
            </button>
          </div>
        )}
        {!filtered.length ? (
          <EmptyState
            title="No matching tickets"
            description="Try a different search or clear your filters to see the full queue."
            action={
              <button
                className="button button-secondary"
                onClick={() => onFilters({ ...EMPTY_FILTERS })}
              >
                Clear filters
              </button>
            }
          />
        ) : view === "list" ? (
          <>
            <TicketTable
              tickets={visible}
              onOpen={onOpen}
              selected={selected}
              onToggle={toggle}
              onSelectPage={togglePage}
              sortKey={sortKey}
              direction={direction}
              onSort={sort}
            />
            <div className="table-pagination">
              <p>
                Showing{" "}
                <strong>
                  {(currentPage - 1) * pageSize + 1}–
                  {Math.min(currentPage * pageSize, filtered.length)}
                </strong>{" "}
                of <strong>{filtered.length}</strong> tickets
              </p>
              <div>
                <Select
                  aria-label="Tickets per page"
                  value={pageSize}
                  onChange={(event) => setPageSize(Number(event.target.value))}
                >
                  {[10, 20, 50].map((size) => (
                    <option key={size} value={size}>
                      {size} per page
                    </option>
                  ))}
                </Select>
                <button
                  className="button button-small button-secondary"
                  disabled={currentPage <= 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  Previous
                </button>
                <span className="page-number">
                  {currentPage} / {maxPage}
                </span>
                <button
                  className="button button-small button-secondary"
                  disabled={currentPage >= maxPage}
                  onClick={() => setPage(currentPage + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <p className="board-hint">
              Drag tickets between columns, or use the status menu on a card.
            </p>
            <div className="board-scroll">
              <div className="ticket-board">
                {Object.entries(STATUS).map(([status, label]) => {
                  const cards = filtered.filter(
                    (ticket) => ticket.status === status,
                  );
                  return (
                    <section
                      className={`board-column ${dragOver === status ? "drag-over" : ""}`}
                      key={status}
                      aria-label={`${label} tickets`}
                      onDragOver={(event) => {
                        event.preventDefault();
                        setDragOver(status);
                      }}
                      onDrop={(event) => drop(event, status)}
                    >
                      <div className="board-column-heading">
                        <span className={`status-dot status-dot-${status}`} />
                        <h2>{label}</h2>
                        <span>{cards.length}</span>
                      </div>
                      {cards.map((ticket) => (
                        <BoardCard key={ticket.id} ticket={ticket} />
                      ))}
                      {!cards.length && (
                        <p className="board-empty">No tickets here</p>
                      )}
                    </section>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </section>
    </>
  );
}
