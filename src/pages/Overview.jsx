import { AGENTS, PRIORITY } from "../lib/constants.js";
import { PRIORITY_WEIGHT, report } from "../lib/tickets.js";
import Icon from "../components/Icon.jsx";
import { ActivityChart } from "../components/Charts.jsx";
import {
  Avatar,
  duration,
  EmptyState,
  SectionHeading,
  Select,
} from "../components/ui.jsx";
import { TicketTable } from "../components/TicketTable.jsx";
export default function Overview({
  workspace,
  days,
  onDays,
  onOpen,
  onQueue,
  onCreate,
  now,
}) {
  const data = report(workspace.tickets, days, now);
  const open = workspace.tickets.filter(
    (ticket) => ticket.status === "open",
  ).length;
  const inProgress = workspace.tickets.filter(
    (ticket) => ticket.status === "in_progress",
  ).length;
  const waiting = workspace.tickets.filter(
    (ticket) => ticket.status === "waiting",
  ).length;
  const attention = data.active
    .filter(
      (ticket) =>
        ["critical", "high"].includes(ticket.priority) || !ticket.assigneeId,
    )
    .sort(
      (a, b) =>
        PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] ||
        a.createdAt - b.createdAt,
    )
    .slice(0, 5);
  const largestPriority = Math.max(
    1,
    ...Object.keys(PRIORITY).map(
      (priority) =>
        data.active.filter((ticket) => ticket.priority === priority).length,
    ),
  );
  return (
    <>
      <SectionHeading
        title="Overview"
        subtitle="A clear view of your queue. A good place to start."
      >
        <Select
          aria-label="Overview date range"
          value={days}
          onChange={(event) => onDays(Number(event.target.value))}
        >
          {[7, 14, 30].map((value) => (
            <option key={value} value={value}>
              Last {value} days
            </option>
          ))}
        </Select>
        <button className="button button-primary" onClick={onCreate}>
          <Icon name="plus" size={18} />
          New ticket
        </button>
      </SectionHeading>
      <div className="welcome-strip">
        <span className="welcome-symbol">
          <Icon name="bolt" size={19} />
        </span>
        <p>
          <strong>A little clarity goes a long way.</strong> You have{" "}
          {data.active.length} active ticket
          {data.active.length === 1 ? "" : "s"} and {data.unassigned.length}{" "}
          waiting for an owner.
        </p>
        <span className="demo-pill">DEMO WORKSPACE</span>
      </div>
      <div className="stats-grid">
        <button
          className="stat-card"
          onClick={() => onQueue({ status: "open" })}
        >
          <span className="stat-top">
            <span>Open tickets</span>
            <i className="stat-icon stat-purple">
              <Icon name="inbox" size={19} />
            </i>
          </span>
          <strong>{open}</strong>
          <span className="stat-bottom">
            <i className="tiny-dot purple" />
            Awaiting a first response
          </span>
        </button>
        <button
          className="stat-card"
          onClick={() => onQueue({ status: "in_progress" })}
        >
          <span className="stat-top">
            <span>In progress</span>
            <i className="stat-icon stat-blue">
              <Icon name="clock" size={19} />
            </i>
          </span>
          <strong>{inProgress}</strong>
          <span className="stat-bottom">
            <i className="tiny-dot blue" />
            Being worked on by your team
          </span>
        </button>
        <div className="stat-card">
          <span className="stat-top">
            <span>Resolved</span>
            <i className="stat-icon stat-green">
              <Icon name="check" size={19} />
            </i>
          </span>
          <strong>{data.resolved.length}</strong>
          <span className="stat-bottom">
            <span className="stat-highlight">{days} days</span>Requests brought
            to a close
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-top">
            <span>Avg. resolution</span>
            <i className="stat-icon stat-orange">
              <Icon name="bolt" size={19} />
            </i>
          </span>
          <strong className="duration-stat">
            {duration(data.resolutionHours)}
          </strong>
          <span className="stat-bottom">
            For tickets resolved in this period
          </span>
        </div>
      </div>
      <div className="dashboard-charts">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Ticket activity</h2>
              <p>Every request. Every resolution.</p>
            </div>
            <span className="subtle-label">Last {days} days</span>
          </div>
          <ActivityChart trend={data.trend} />
        </section>
        <section className="panel priority-panel">
          <div className="panel-heading">
            <div>
              <h2>Queue by priority</h2>
              <p>Where your attention is needed.</p>
            </div>
            <span className="count-pill">{data.active.length} active</span>
          </div>
          <div className="priority-distribution">
            {Object.entries(PRIORITY).map(([priority, label]) => {
              const count = data.active.filter(
                (ticket) => ticket.priority === priority,
              ).length;
              return (
                <div key={priority}>
                  <div>
                    <span>
                      <i
                        className={`priority-square priority-fill-${priority}`}
                      />
                      {label}
                    </span>
                    <strong>{count}</strong>
                  </div>
                  <span className="distribution-track">
                    <i
                      className={`priority-fill-${priority}`}
                      style={{ width: `${(count / largestPriority) * 100}%` }}
                    />
                  </span>
                </div>
              );
            })}
          </div>
          <div className="queue-summary">
            <Icon name="clock" size={16} />
            <span>
              <strong>{waiting}</strong> ticket{waiting === 1 ? "" : "s"}{" "}
              waiting on more information
            </span>
          </div>
        </section>
      </div>
      <div className="dashboard-bottom">
        <section className="panel attention-panel">
          <div className="panel-heading">
            <div>
              <h2>Needs attention</h2>
              <p>High priority requests and tickets without an owner.</p>
            </div>
            <button className="link-button" onClick={() => onQueue()}>
              View all tickets
            </button>
          </div>
          {attention.length ? (
            <TicketTable tickets={attention} onOpen={onOpen} compact />
          ) : (
            <EmptyState
              title="Nothing needs extra attention"
              description="Your priority requests all have a resolution or an owner."
            />
          )}
        </section>
        <section className="panel team-panel">
          <div className="panel-heading">
            <div>
              <h2>Team workload</h2>
              <p>Active tickets by agent.</p>
            </div>
            <Icon name="users" size={20} />
          </div>
          <div className="team-list">
            {AGENTS.map((agent) => {
              const count = data.active.filter(
                (ticket) => ticket.assigneeId === agent.id,
              ).length;
              return (
                <div className="team-row" key={agent.id}>
                  <Avatar agentId={agent.id} />
                  <div>
                    <strong>{agent.name}</strong>
                    <span>
                      {agent.id === workspace.currentAgentId
                        ? "You · Service desk agent"
                        : "Service desk agent"}
                    </span>
                  </div>
                  <span className="team-count">{count}</span>
                </div>
              );
            })}
          </div>
          <div className="team-footer">
            <span>
              <Icon name="user" size={16} />
              {data.unassigned.length} unassigned
            </span>
            <button
              className="link-button"
              onClick={() => onQueue({ assigneeId: workspace.currentAgentId })}
            >
              My tickets
            </button>
          </div>
        </section>
      </div>
      <p className="workspace-footnote">
        A thoughtful workspace for the people who keep things running.
      </p>
    </>
  );
}
