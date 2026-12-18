import { useState } from "react";
import { AGENTS, CATEGORIES, PRIORITY, STATUS } from "../lib/constants.js";
import { inputErrors } from "../lib/tickets.js";
import { CloseButton, Select } from "./ui.jsx";
import Icon from "./Icon.jsx";
export default function TicketForm({ ticket, onSubmit, onCancel }) {
  const [values, setValues] = useState(
    ticket
      ? {
          title: ticket.title,
          description: ticket.description,
          requesterName: ticket.requesterName,
          requesterEmail: ticket.requesterEmail,
          category: ticket.category,
          status: ticket.status,
          priority: ticket.priority,
          assigneeId: ticket.assigneeId,
        }
      : {
          title: "",
          description: "",
          requesterName: "",
          requesterEmail: "",
          category: "Software",
          status: "open",
          priority: "medium",
          assigneeId: null,
        },
  );
  const [errors, setErrors] = useState({});
  function field(key, value) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: "" }));
  }
  const errorFor = (key) =>
    errors[key] ? (
      <span id={`error-${key}`} className="field-error">
        {errors[key]}
      </span>
    ) : null;
  return (
    <form
      className="ticket-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const next = inputErrors(values);
        setErrors(next);
        if (!Object.keys(next).length) onSubmit(values);
      }}
    >
      <div className="modal-heading">
        <div>
          <span className="eyebrow">KEEP SUPPORT MOVING</span>
          <h2 id="modal-title">{ticket ? "Edit ticket" : "Create a ticket"}</h2>
          <p>
            {ticket
              ? "Update the details so everyone has the right context."
              : "A few details now. A smoother resolution later."}
          </p>
        </div>
        <CloseButton onClick={onCancel} />
      </div>
      <div className="form-body">
        {Object.values(errors).some(Boolean) && (
          <p className="form-error-summary" role="alert">
            Check the highlighted fields before continuing.
          </p>
        )}
        <label className="form-field">
          <span>
            Subject <span className="required">*</span>
          </span>
          <input
            autoFocus
            data-autofocus="primary"
            value={values.title}
            maxLength={140}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "error-title" : undefined}
            onChange={(event) => field("title", event.target.value)}
            placeholder="What can we help with?"
            required
          />
          {errorFor("title")}
        </label>
        <div className="form-grid">
          <label className="form-field">
            <span>
              Requester name <span className="required">*</span>
            </span>
            <input
              value={values.requesterName}
              maxLength={80}
              aria-invalid={!!errors.requesterName}
              aria-describedby={
                errors.requesterName ? "error-requesterName" : undefined
              }
              onChange={(event) => field("requesterName", event.target.value)}
              placeholder="e.g. Jamie Taylor"
              required
            />
            {errorFor("requesterName")}
          </label>
          <label className="form-field">
            <span>
              Requester email <span className="required">*</span>
            </span>
            <input
              type="email"
              value={values.requesterEmail}
              maxLength={140}
              aria-invalid={!!errors.requesterEmail}
              aria-describedby={
                errors.requesterEmail ? "error-requesterEmail" : undefined
              }
              onChange={(event) => field("requesterEmail", event.target.value)}
              placeholder="jamie@example.com"
              required
            />
            {errorFor("requesterEmail")}
          </label>
        </div>
        <label className="form-field">
          <span>
            Description <span className="required">*</span>
          </span>
          <textarea
            rows={5}
            value={values.description}
            maxLength={5000}
            aria-invalid={!!errors.description}
            aria-describedby={
              errors.description ? "error-description" : undefined
            }
            onChange={(event) => field("description", event.target.value)}
            placeholder="Describe the issue, its impact, and any steps already tried…"
            required
          />
          {errorFor("description")}
        </label>
        <div className="form-grid">
          <label className="form-field">
            <span>Category</span>
            <Select
              value={values.category}
              onChange={(event) => field("category", event.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </Select>
          </label>
          <label className="form-field">
            <span>Priority</span>
            <Select
              value={values.priority}
              onChange={(event) => field("priority", event.target.value)}
            >
              {Object.entries(PRIORITY).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <div className="form-grid">
          <label className="form-field">
            <span>Assignee</span>
            <Select
              value={values.assigneeId ?? ""}
              onChange={(event) =>
                field("assigneeId", event.target.value || null)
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
          <label className="form-field">
            <span>Status</span>
            <Select
              value={values.status}
              onChange={(event) => field("status", event.target.value)}
            >
              {Object.entries(STATUS).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <p className="form-context">
          <Icon name="note" size={16} />
          This demo keeps tickets in your browser. It does not send email.
        </p>
      </div>
      <div className="modal-footer">
        <button
          type="button"
          className="button button-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button type="submit" className="button button-primary">
          <Icon name={ticket ? "check" : "plus"} size={18} />
          {ticket ? "Save changes" : "Create ticket"}
        </button>
      </div>
    </form>
  );
}
