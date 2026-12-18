import { useRef, useState } from "react";
import { AGENTS } from "../lib/constants.js";
import { parseBackup } from "../lib/tickets.js";
import { downloadFile } from "../lib/storage.js";
import { SectionHeading, Select } from "../components/ui.jsx";
import Icon from "../components/Icon.jsx";
export function exportBackup(workspace) {
  downloadFile(
    `supportdesk-backup-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(workspace, null, 2),
    "application/json",
  );
}
export default function Settings({
  workspace,
  onPreferences,
  onImport,
  onReset,
  onToast,
  storageKind,
}) {
  const [name, setName] = useState(workspace.name);
  const [agent, setAgent] = useState(workspace.currentAgentId);
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  async function importFile(file) {
    if (!file) return;
    try {
      if (file.size > 5_000_000)
        throw new Error("Choose a backup smaller than 5 MB.");
      onImport(parseBackup(await file.text()));
      setError("");
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "This backup could not be read.",
      );
    }
  }
  return (
    <>
      <SectionHeading
        title="Workspace settings"
        subtitle="Make the desk yours. Keep your work close."
      />
      <div className="settings-grid">
        <section className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <h2>Workspace preferences</h2>
              <p>The details that make this your space.</p>
            </div>
            <span className="settings-section-icon">
              <Icon name="settings" />
            </span>
          </div>
          <form
            className="preferences-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (!name.trim()) {
                setError("Give your workspace a name.");
                return;
              }
              onPreferences(name.trim(), agent);
              onToast("Workspace preferences saved.");
            }}
          >
            <label className="form-field">
              <span>Workspace name</span>
              <input
                value={name}
                maxLength={60}
                required
                onChange={(event) => setName(event.target.value)}
              />
              <small>Shown in the sidebar and included in your backups.</small>
            </label>
            <label className="form-field">
              <span>Working as</span>
              <Select
                value={agent}
                onChange={(event) => setAgent(event.target.value)}
              >
                {AGENTS.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </Select>
              <small>New notes and activity use this agent’s name.</small>
            </label>
            <button className="button button-primary" type="submit">
              Save preferences
            </button>
          </form>
        </section>
        <section className="panel settings-panel demo-about">
          <span className="about-logo">
            <Icon name="headset" size={33} />
          </span>
          <h2>SupportDesk</h2>
          <p className="about-tagline">
            Good support starts with a little clarity.
          </p>
          <p>
            A portfolio project by Tony Johnson. Explore a fictional IT service
            desk with realistic requests, a shared workflow, and useful
            reporting.
          </p>
          <div className="demo-facts">
            <span>
              <Icon name="check" size={16} />
              Fictional sample tickets
            </span>
            <span>
              <Icon name="check" size={16} />
              No emails or messages are sent
            </span>
            <span>
              <Icon name="check" size={16} />
              Your own browser-local workspace
            </span>
          </div>
          <span className="version-label">VERSION 1.0 · PORTFOLIO DEMO</span>
        </section>
      </div>
      <section className="panel settings-panel data-panel">
        <div className="panel-heading">
          <div>
            <h2>Your workspace data</h2>
            <p>
              {workspace.tickets.length} tickets · Saved using {storageKind}
            </p>
          </div>
          <Icon name="file" />
        </div>
        <div className="data-actions">
          <div>
            <span className="data-action-icon">
              <Icon name="download" />
            </span>
            <div>
              <h3>Export a backup</h3>
              <p>
                Download your tickets, notes, activity, and preferences as a
                JSON file.
              </p>
            </div>
            <button
              className="button button-secondary"
              onClick={() => exportBackup(workspace)}
            >
              Export backup
            </button>
          </div>
          <div>
            <span className="data-action-icon">
              <Icon name="upload" />
            </span>
            <div>
              <h3>Import a backup</h3>
              <p>
                Restore a SupportDesk backup. You’ll review it before replacing
                this workspace.
              </p>
            </div>
            <button
              className="button button-secondary"
              onClick={() => fileRef.current?.click()}
            >
              Choose backup
            </button>
            <input
              className="sr-only"
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              aria-label="Select SupportDesk backup"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void importFile(file);
              }}
            />
          </div>
          <div>
            <span className="data-action-icon">
              <Icon name="refresh" />
            </span>
            <div>
              <h3>Start fresh with sample data</h3>
              <p>
                Restore the original fictional tickets and workspace
                preferences.
              </p>
            </div>
            <button className="button button-secondary" onClick={onReset}>
              Reset demo
            </button>
          </div>
        </div>
        {error && (
          <p className="settings-error" role="alert">
            {error}
          </p>
        )}
        <p className="local-data-note">
          <Icon name="note" size={17} />
          This workspace is saved in this browser and does not sync between
          devices. Export a backup to move your work or keep a copy.
        </p>
      </section>
    </>
  );
}
