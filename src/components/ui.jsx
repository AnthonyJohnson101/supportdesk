import { useEffect, useRef } from "react";
import { AGENTS, PRIORITY, STATUS } from "../lib/constants.js";
import Icon from "./Icon.jsx";
export function Avatar({ agentId, name, small = false }) {
  const agent = AGENTS.find((entry) => entry.id === agentId);
  const initials =
    agent?.initials ??
    (name
      ? name
          .split(" ")
          .map((word) => word[0])
          .slice(0, 2)
          .join("")
      : "");
  return (
    <span
      className={`avatar avatar-${agent?.color ?? "gray"} ${small ? "avatar-small" : ""}`}
      aria-hidden="true"
    >
      {initials || <Icon name="user" size={small ? 13 : 17} />}
    </span>
  );
}
export function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status}`}>
      <i aria-hidden="true" />
      {STATUS[status]}
    </span>
  );
}
export function PriorityBadge({ priority }) {
  const count = { low: 1, medium: 2, high: 3, critical: 4 }[priority];
  return (
    <span className={`priority-badge priority-${priority}`}>
      <span className="priority-bars" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <i
            key={index}
            style={{
              height: `${5 + index * 3}px`,
              opacity: index < count ? 1 : 0.18,
            }}
          />
        ))}
      </span>
      {PRIORITY[priority]}
    </span>
  );
}
export function Select({ children, className = "", ...props }) {
  return (
    <span className={`select-wrap ${className}`}>
      <select {...props}>{children}</select>
      <Icon name="chevron" size={15} />
    </span>
  );
}
export function Modal({
  open,
  onClose,
  children,
  titleId,
  drawer = false,
  className = "",
  focusKey = "",
}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previous;
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    const target =
      dialog.querySelector('[data-autofocus="primary"]') ??
      dialog.querySelector("[data-autofocus]") ??
      dialog.querySelector("button, input, textarea, select");
    target?.focus();
  }, [open, focusKey]);
  return (
    <dialog
      ref={ref}
      className={`modal ${drawer ? "modal-drawer" : ""} ${className}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name="inbox" size={30} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function SectionHeading({ title, subtitle, children }) {
  return (
    <div className="page-heading">
      <div>
        <h1 id="page-title">{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  );
}
export function CloseButton({ onClick, label = "Close dialog" }) {
  return (
    <button
      type="button"
      className="icon-button"
      data-autofocus="secondary"
      aria-label={label}
      onClick={onClick}
    >
      <Icon name="close" />
    </button>
  );
}
export function absoluteDate(time) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(time);
}
export function shortDate(time) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(time);
}
export function relativeDate(time, now = Date.now()) {
  const minutes = Math.max(0, Math.floor((now - time) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days < 7 ? `${days}d ago` : shortDate(time);
}
export function duration(hours) {
  if (!hours) return "—";
  const minutes = Math.max(1, Math.round(hours * 60));
  return minutes < 60
    ? `${minutes}m`
    : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}
