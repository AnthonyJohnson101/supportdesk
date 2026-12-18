import { CATEGORIES, STATUS } from "../lib/constants.js";
import { csvCell, report } from "../lib/tickets.js";
import { downloadFile } from "../lib/storage.js";
import { ActivityChart } from "../components/Charts.jsx";
import { duration, SectionHeading, Select } from "../components/ui.jsx";
import Icon from "../components/Icon.jsx";
export default function Reports({ workspace, days, onDays, now }) {
  const data = report(workspace.tickets, days, now);
  const categories = CATEGORIES.map((category) => ({
    category,
    total: workspace.tickets.filter((ticket) => ticket.category === category)
      .length,
    active: data.active.filter((ticket) => ticket.category === category).length,
    resolved: data.resolved.filter((ticket) => ticket.category === category)
      .length,
  }));
  function exportReport() {
    const rows = [
      ["SupportDesk report", workspace.name],
      ["Period", `Last ${days} days`],
      ["Generated", new Date(now).toISOString()],
      [],
      ["Metric", "Value"],
      ["Received in period", data.received.length],
      ["Resolved in period", data.resolved.length],
      ["Average resolution hours", data.resolutionHours.toFixed(2)],
      ["Current active backlog", data.active.length],
      [],
      ["Category", "Total tickets", "Current active", "Resolved in period"],
      ...categories.map((item) => [
        item.category,
        item.total,
        item.active,
        item.resolved,
      ]),
      [],
      ["Date", "Received", "Resolved"],
      ...data.trend.map((day) => [
        new Intl.DateTimeFormat("en-CA").format(day.date),
        day.received,
        day.resolved,
      ]),
    ];
    downloadFile(
      "supportdesk-report.csv",
      rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
      "text/csv;charset=utf-8",
    );
  }
  return (
    <>
      <SectionHeading
        title="Reports"
        subtitle="See the patterns behind the requests."
      >
        <Select
          aria-label="Reports date range"
          value={days}
          onChange={(event) => onDays(Number(event.target.value))}
        >
          {[7, 14, 30].map((value) => (
            <option key={value} value={value}>
              Last {value} days
            </option>
          ))}
        </Select>
        <button className="button button-primary" onClick={exportReport}>
          <Icon name="download" size={17} />
          Export report
        </button>
      </SectionHeading>
      <div className="stats-grid report-stats">
        {[
          {
            title: "Tickets received",
            value: data.received.length,
            icon: "inbox",
            detail: `Created in the last ${days} days`,
          },
          {
            title: "Tickets resolved",
            value: data.resolved.length,
            icon: "check",
            detail: `Resolved in the last ${days} days`,
          },
          {
            title: "Avg. resolution",
            value: duration(data.resolutionHours),
            icon: "clock",
            detail: "From creation to latest resolution",
          },
          {
            title: "Current backlog",
            value: data.active.length,
            icon: "list",
            detail: "All unresolved tickets, across all dates",
          },
        ].map((item) => (
          <div className="stat-card" key={item.title}>
            <span className="stat-top">
              <span>{item.title}</span>
              <i className="stat-icon stat-purple">
                <Icon name={item.icon} size={19} />
              </i>
            </span>
            <strong
              className={typeof item.value === "string" ? "duration-stat" : ""}
            >
              {item.value}
            </strong>
            <span className="stat-bottom">{item.detail}</span>
          </div>
        ))}
      </div>
      <section className="panel reports-chart">
        <div className="panel-heading">
          <div>
            <h2>Incoming requests & resolutions</h2>
            <p>Daily totals for the selected period.</p>
          </div>
          <span className="count-pill">{days} days</span>
        </div>
        <ActivityChart trend={data.trend} />
      </section>
      <div className="reports-bottom">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Requests by category</h2>
              <p>A breakdown of the work coming through your desk.</p>
            </div>
          </div>
          <div className="table-scroll">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Total</th>
                  <th>Active now</th>
                  <th>Resolved in period</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((item) => (
                  <tr key={item.category}>
                    <td>{item.category}</td>
                    <td>{item.total}</td>
                    <td>{item.active}</td>
                    <td>
                      <span className="report-resolved">{item.resolved}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel status-report">
          <div className="panel-heading">
            <div>
              <h2>Current ticket status</h2>
              <p>Your entire workspace, right now.</p>
            </div>
          </div>
          <div className="status-report-list">
            {Object.entries(STATUS).map(([status, label]) => {
              const count = workspace.tickets.filter(
                (ticket) => ticket.status === status,
              ).length;
              return (
                <div key={status}>
                  <span>
                    <i className={`status-dot status-dot-${status}`} />
                    {label}
                  </span>
                  <strong>{count}</strong>
                  <span className="status-percentage">
                    {workspace.tickets.length
                      ? Math.round((count / workspace.tickets.length) * 100)
                      : 0}
                    %
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
