import { useEffect, useRef, useState } from "react";
import { AGENTS, EMPTY_FILTERS } from "./lib/constants.js";
import {
  addNote,
  createTicket,
  ticketLabel,
  updateTicket,
} from "./lib/tickets.js";
import { createDemoWorkspace } from "./lib/seed.js";
import { useWorkspace } from "./hooks/useWorkspace.js";
import Icon from "./components/Icon.jsx";
import { Avatar, CloseButton, Modal } from "./components/ui.jsx";
import TicketForm from "./components/TicketForm.jsx";
import TicketDetail from "./components/TicketDetail.jsx";
import Overview from "./pages/Overview.jsx";
import Tickets from "./pages/Tickets.jsx";
import Reports from "./pages/Reports.jsx";
import Settings, { exportBackup } from "./pages/Settings.jsx";
const PAGE_LABELS = {
  overview: "Overview",
  tickets: "Tickets",
  reports: "Reports",
  settings: "Workspace settings",
};
function hashPage() {
  const hash = window.location.hash.slice(1);
  return Object.hasOwn(PAGE_LABELS, hash) ? hash : "overview";
}
export default function App() {
  const { workspace, error, storageKind, saveState, commit, clearError } =
    useWorkspace();
  const [page, setPage] = useState(hashPage);
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS });
  const [days, setDays] = useState(7);
  const [now, setNow] = useState(Date.now());
  const [modal, setModal] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const searchRef = useRef(null);
  const mainRef = useRef(null);
  useEffect(() => {
    const onHash = () => {
      setPage(hashPage());
      setMobileNav(false);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    const onKey = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (workspace) {
      document.documentElement.dataset.theme = workspace.theme;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute(
          "content",
          workspace.theme === "dark" ? "#111422" : "#6554d9",
        );
    }
  }, [workspace?.theme]);
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );
  function notify(text) {
    setNow(Date.now());
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4500);
  }
  function navigate(next, nextFilters) {
    setPage(next);
    setMobileNav(false);
    if (next === "tickets") setFilters({ ...EMPTY_FILTERS, ...nextFilters });
    else setFilters({ ...EMPTY_FILTERS });
    if (window.location.hash !== `#${next}`) window.location.hash = next;
    window.requestAnimationFrame(() => {
      mainRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }
  function changeTickets(ids, patch) {
    try {
      commit((current) =>
        ids.reduce((next, id) => updateTicket(next, id, patch), current),
      );
      notify(
        ids.length === 1 ? "Ticket updated." : `${ids.length} tickets updated.`,
      );
    } catch (reason) {
      notify(
        reason instanceof Error
          ? reason.message
          : "The tickets could not be updated.",
      );
    }
  }
  function submitTicket(input) {
    try {
      if (modal?.kind === "edit") {
        const id = modal.id;
        commit((current) => updateTicket(current, id, input));
        setModal({ kind: "ticket", id });
        notify("Ticket details updated.");
      } else {
        let id = "";
        let label = "";
        commit((current) => {
          const created = createTicket(current, input);
          id = created.ticket.id;
          label = ticketLabel(created.ticket);
          return created.workspace;
        });
        setModal({ kind: "ticket", id });
        notify(`${label} created. Ready for a little progress.`);
      }
    } catch (reason) {
      notify(
        reason instanceof Error
          ? reason.message
          : "The ticket could not be saved.",
      );
    }
  }
  if (!workspace)
    return (
      <main className="boot-screen">
        <span className="boot-logo">
          <Icon name="headset" size={34} />
        </span>
        <h1>
          {error
            ? "The workspace couldn’t be opened"
            : "Welcome to SupportDesk"}
        </h1>
        <p>{error || "Getting your desk ready…"}</p>
        {error ? (
          <button
            className="button button-primary"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        ) : (
          <span className="loading-dots" aria-label="Loading">
            <i />
            <i />
            <i />
          </span>
        )}
      </main>
    );
  const currentAgent = AGENTS.find(
    (agent) => agent.id === workspace.currentAgentId,
  );
  const ticket =
    modal && (modal.kind === "ticket" || modal.kind === "edit")
      ? workspace.tickets.find((item) => item.id === modal.id)
      : undefined;
  const mine = workspace.tickets.filter(
    (item) => item.assigneeId === workspace.currentAgentId,
  ).length;
  const unassigned = workspace.tickets.filter(
    (item) => !item.assigneeId,
  ).length;
  const savedText =
    saveState === "failed"
      ? "Changes not saved"
      : saveState === "saving"
        ? "Saving…"
        : storageKind === "session only"
          ? "Session only"
          : "Saved in this browser";
  function sidebar(mobile = false) {
    const ticketActive = page === "tickets";
    const navButton = (label, icon, active, action, count, sub = false) => (
      <button
        className={`nav-item ${active ? "active" : ""} ${sub ? "nav-sub" : ""}`}
        aria-current={active ? "page" : undefined}
        onClick={action}
      >
        <Icon name={icon} size={19} />
        <span>{label}</span>
        {count !== undefined && <span className="nav-count">{count}</span>}
      </button>
    );
    return (
      <>
        <div className="brand-row">
          <button
            className="app-brand"
            onClick={() => navigate("overview")}
            aria-label="SupportDesk overview"
          >
            <span className="brand-icon">
              <Icon name="headset" size={23} />
            </span>
            <span>
              Support<span>Desk</span>
              <i>.</i>
            </span>
          </button>
          {mobile && (
            <CloseButton
              onClick={() => setMobileNav(false)}
              label="Close navigation"
            />
          )}
        </div>
        <button
          className="workspace-switch"
          onClick={() => navigate("settings")}
        >
          <span className="workspace-initial">
            {workspace.name[0]?.toUpperCase()}
          </span>
          <span>
            <strong>{workspace.name}</strong>
            <small>Service desk workspace</small>
          </span>
          <Icon name="chevron" size={16} />
        </button>
        <p className="nav-section-label">WORKSPACE</p>
        <nav aria-label={mobile ? "Mobile navigation" : "Workspace navigation"}>
          {navButton("Overview", "overview", page === "overview", () =>
            navigate("overview"),
          )}
          {navButton(
            "All tickets",
            "inbox",
            ticketActive &&
              filters.assigneeId !== workspace.currentAgentId &&
              filters.assigneeId !== "unassigned",
            () => navigate("tickets"),
            workspace.tickets.length,
          )}
          {navButton(
            "Assigned to me",
            "user",
            ticketActive && filters.assigneeId === workspace.currentAgentId,
            () => navigate("tickets", { assigneeId: workspace.currentAgentId }),
            mine,
            true,
          )}
          {navButton(
            "Unassigned",
            "users",
            ticketActive && filters.assigneeId === "unassigned",
            () => navigate("tickets", { assigneeId: "unassigned" }),
            unassigned,
            true,
          )}
          {navButton("Reports", "chart", page === "reports", () =>
            navigate("reports"),
          )}
          <p className="nav-section-label nav-manage-label">MANAGE</p>
          {navButton(
            "Workspace settings",
            "settings",
            page === "settings",
            () => navigate("settings"),
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-demo">
            <span>
              <Icon name="bolt" size={17} />A space to explore
            </span>
            <p>
              This demo is yours to try.
              <br />
              All sample requests are fictional.
            </p>
          </div>
          <button
            className="theme-button"
            onClick={() =>
              commit((current) => ({
                ...current,
                theme: current.theme === "light" ? "dark" : "light",
              }))
            }
          >
            <Icon
              name={workspace.theme === "light" ? "moon" : "sun"}
              size={18}
            />
            {workspace.theme === "light"
              ? "Switch to dark mode"
              : "Switch to light mode"}
          </button>
          <div className="agent-profile">
            <Avatar agentId={currentAgent.id} />
            <div>
              <strong>{currentAgent.name}</strong>
              <span>Service desk agent</span>
            </div>
            <span className="profile-online" title="Current demo agent" />
          </div>
        </div>
      </>
    );
  }
  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Skip to content
      </a>
      <div className="app-shell">
        <aside className="sidebar">{sidebar()}</aside>
        <div className="workspace-shell">
          <header className="topbar">
            <div className="topbar-left">
              <button
                className="icon-button mobile-menu-button"
                aria-label="Open navigation"
                onClick={() => setMobileNav(true)}
              >
                <Icon name="menu" />
              </button>
              <p className="breadcrumb">
                <span>Workspace</span>
                <span className="breadcrumb-slash">/</span>
                <strong>{PAGE_LABELS[page]}</strong>
              </p>
            </div>
            <div className="topbar-right">
              <label className="global-search">
                <Icon name="search" size={17} />
                <input
                  ref={searchRef}
                  aria-label="Search all tickets"
                  placeholder="Search tickets…"
                  value={filters.query}
                  onChange={(event) => {
                    setFilters((current) => ({
                      ...current,
                      query: event.target.value,
                    }));
                    if (page !== "tickets") {
                      setPage("tickets");
                      window.location.hash = "tickets";
                    }
                  }}
                />
                <kbd>⌘ K / Ctrl K</kbd>
              </label>
              <span
                className={`save-state ${saveState === "failed" || storageKind === "session only" ? "save-warning" : ""}`}
                title={savedText}
              >
                <Icon
                  name={
                    saveState === "failed"
                      ? "alert"
                      : saveState === "saving"
                        ? "clock"
                        : "check"
                  }
                  size={14}
                />
                <span>{savedText}</span>
              </span>
              <Avatar agentId={workspace.currentAgentId} />
            </div>
          </header>
          <main
            ref={mainRef}
            id="main-content"
            tabIndex={-1}
            className="main-content"
            aria-labelledby="page-title"
          >
            {error && (
              <div className="error-banner" role="alert">
                <Icon name="alert" size={18} />
                <span>{error} You can export a backup to keep a copy.</span>
                <button
                  className="link-button"
                  onClick={() => exportBackup(workspace)}
                >
                  Export backup
                </button>
                <button
                  className="small-icon"
                  aria-label="Dismiss storage message"
                  onClick={clearError}
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
            )}
            {storageKind === "session only" && (
              <div className="error-banner">
                <Icon name="alert" size={18} />
                Browser storage is unavailable. This session’s changes will not
                survive a reload. Export a backup before leaving.
              </div>
            )}
            {page === "overview" && (
              <Overview
                workspace={workspace}
                days={days}
                onDays={setDays}
                now={now}
                onOpen={(id) => setModal({ kind: "ticket", id })}
                onQueue={(next) => navigate("tickets", next)}
                onCreate={() => setModal({ kind: "create" })}
              />
            )}
            {page === "tickets" && (
              <Tickets
                workspace={workspace}
                filters={filters}
                onFilters={setFilters}
                onOpen={(id) => setModal({ kind: "ticket", id })}
                onCreate={() => setModal({ kind: "create" })}
                onBulkChange={changeTickets}
              />
            )}
            {page === "reports" && (
              <Reports
                workspace={workspace}
                days={days}
                onDays={setDays}
                now={now}
              />
            )}
            {page === "settings" && (
              <Settings
                key={`${workspace.name}-${workspace.currentAgentId}`}
                workspace={workspace}
                storageKind={storageKind}
                onPreferences={(name, currentAgentId) =>
                  commit((current) => ({ ...current, name, currentAgentId }))
                }
                onImport={(data) => setModal({ kind: "import", data })}
                onReset={() => setModal({ kind: "reset" })}
                onToast={notify}
              />
            )}
          </main>
          <footer className="app-footer">
            <span>
              SupportDesk <span className="footer-separator">/</span> A
              portfolio project by Tony Johnson
            </span>
            <span>Thoughtful support. One ticket at a time.</span>
          </footer>
        </div>
      </div>
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        titleId="modal-title"
        drawer={modal?.kind === "ticket"}
        focusKey={modal ? modal.kind + ("id" in modal ? modal.id : "") : ""}
      >
        {(modal?.kind === "create" || modal?.kind === "edit") && (
          <TicketForm
            key={modal.kind === "edit" ? modal.id : "new"}
            ticket={modal.kind === "edit" ? ticket : undefined}
            onSubmit={submitTicket}
            onCancel={() =>
              modal.kind === "edit"
                ? setModal({ kind: "ticket", id: modal.id })
                : setModal(null)
            }
          />
        )}
        {modal?.kind === "ticket" && ticket && (
          <TicketDetail
            key={ticket.id}
            ticket={ticket}
            onClose={() => setModal(null)}
            onEdit={() => setModal({ kind: "edit", id: ticket.id })}
            onChange={(patch) => changeTickets([ticket.id], patch)}
            onNote={(body) => {
              try {
                commit((current) => addNote(current, ticket.id, body));
                notify("Internal note added.");
              } catch (reason) {
                notify(
                  reason instanceof Error
                    ? reason.message
                    : "The note could not be added.",
                );
              }
            }}
          />
        )}
        {(modal?.kind === "import" || modal?.kind === "reset") && (
          <div className="confirm-dialog">
            <div className="modal-heading">
              <span className="confirm-icon">
                <Icon
                  name={modal.kind === "import" ? "upload" : "refresh"}
                  size={27}
                />
              </span>
              <CloseButton onClick={() => setModal(null)} />
            </div>
            <h2 id="modal-title">
              {modal.kind === "import"
                ? "Restore this workspace?"
                : "A fresh start for your desk?"}
            </h2>
            <p>
              {modal.kind === "import"
                ? `The backup “${modal.data.name}” contains ${modal.data.tickets.length} tickets. Restoring it replaces the tickets, notes, activity, and preferences in this browser.`
                : "This replaces your current tickets, notes, and preferences with the original fictional sample data. Your current changes will be removed."}
            </p>
            <div className="confirm-backup">
              <Icon name="download" size={18} />
              <div>
                <strong>Keep a copy of your current work.</strong>
                <button
                  className="link-button"
                  onClick={() => exportBackup(workspace)}
                >
                  Download a backup first
                </button>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="button button-secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button
                className="button button-primary"
                onClick={() => {
                  commit(
                    modal.kind === "import"
                      ? modal.data
                      : createDemoWorkspace(),
                  );
                  clearError();
                  setFilters({ ...EMPTY_FILTERS });
                  setModal(null);
                  notify(
                    modal.kind === "import"
                      ? "Workspace restored from backup."
                      : "Demo workspace reset. A fresh queue awaits.",
                  );
                }}
              >
                {modal.kind === "import"
                  ? "Restore workspace"
                  : "Reset demo workspace"}
              </button>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        open={mobileNav}
        onClose={() => setMobileNav(false)}
        titleId="mobile-nav-title"
        className="mobile-navigation-dialog"
      >
        <h2 id="mobile-nav-title" className="sr-only">
          Workspace navigation
        </h2>
        {sidebar(true)}
      </Modal>
      <div className="toast-region" aria-live="polite" aria-atomic="true">
        {toast && (
          <div className="toast">
            <span className="toast-check">
              <Icon name="check" size={17} />
            </span>
            <span>{toast}</span>
            <button
              className="small-icon"
              aria-label="Dismiss notification"
              onClick={() => setToast("")}
            >
              <Icon name="close" size={15} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
