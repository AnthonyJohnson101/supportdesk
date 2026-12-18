import { shortDate } from "./ui.jsx";
export function ActivityChart({ trend }) {
  const maximum = Math.max(
    4,
    ...trend.map((day) => Math.max(day.received, day.resolved)),
  );
  const scaleMax = Math.ceil(maximum / 4) * 4;
  const width = 640;
  const height = 222;
  const left = 30;
  const top = 16;
  const bottom = 30;
  const plotHeight = height - top - bottom;
  const step = (width - left - 12) / trend.length;
  const barWidth = Math.min(22, step * 0.28);
  return (
    <div className="activity-chart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Tickets received and resolved over ${trend.length} days`}
      >
        <title>Daily ticket activity</title>
        {[0, 1, 2, 3, 4].map((index) => {
          const y = top + (plotHeight * index) / 4;
          return (
            <g key={index}>
              <line
                x1={left}
                x2={width - 8}
                y1={y}
                y2={y}
                className="chart-gridline"
              />
              <text
                x={left - 12}
                y={y + 4}
                className="chart-label"
                textAnchor="end"
              >
                {Math.round((scaleMax * (4 - index)) / 4)}
              </text>
            </g>
          );
        })}
        {trend.map((day, index) => {
          const x = left + step * (index + 0.5);
          const receivedHeight = (plotHeight * day.received) / scaleMax;
          const resolvedHeight = (plotHeight * day.resolved) / scaleMax;
          return (
            <g key={day.date}>
              <title>
                {shortDate(day.date)}: {day.received} received, {day.resolved}{" "}
                resolved
              </title>
              <rect
                className="chart-received"
                x={x - barWidth - 2}
                y={top + plotHeight - receivedHeight}
                width={barWidth}
                height={receivedHeight}
                rx={4}
              />
              <rect
                className="chart-resolved"
                x={x + 2}
                y={top + plotHeight - resolvedHeight}
                width={barWidth}
                height={resolvedHeight}
                rx={4}
              />
              {(trend.length <= 7 ||
                index % Math.ceil(trend.length / 7) === 0) && (
                <text
                  x={x}
                  y={height - 7}
                  className="chart-label"
                  textAnchor="middle"
                >
                  {new Intl.DateTimeFormat(
                    undefined,
                    trend.length <= 7
                      ? { weekday: "short" }
                      : { month: "short", day: "numeric" },
                  ).format(day.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="chart-legend">
        <span>
          <i className="legend-received" />
          Received
        </span>
        <span>
          <i className="legend-resolved" />
          Resolved
        </span>
      </div>
      <details className="chart-data">
        <summary>View chart data</summary>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Received</th>
              <th>Resolved</th>
            </tr>
          </thead>
          <tbody>
            {trend.map((day) => (
              <tr key={day.date}>
                <td>{shortDate(day.date)}</td>
                <td>{day.received}</td>
                <td>{day.resolved}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
