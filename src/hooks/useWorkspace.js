import { useCallback, useEffect, useRef, useState } from "react";
import { createDemoWorkspace } from "../lib/seed.js";
import { openPersistence } from "../lib/storage.js";
let bootstrap = null;
function load() {
  bootstrap ??= (async () => {
    const persistence = await openPersistence();
    const stored = await persistence.read();
    const workspace = stored ?? createDemoWorkspace();
    if (!stored) await persistence.write(workspace);
    return { persistence, workspace };
  })();
  return bootstrap;
}
export function useWorkspace() {
  const [workspace, setWorkspace] = useState(null);
  const [error, setError] = useState("");
  const [storageKind, setStorageKind] = useState("IndexedDB");
  const [saveState, setSaveState] = useState("saved");
  const workspaceRef = useRef(null);
  const persistenceRef = useRef(null);
  const queue = useRef(Promise.resolve());
  const revision = useRef(0);
  useEffect(() => {
    let active = true;
    load()
      .then((result) => {
        if (!active) return;
        workspaceRef.current = result.workspace;
        persistenceRef.current = result.persistence;
        setStorageKind(result.persistence.kind);
        setWorkspace(result.workspace);
      })
      .catch((reason) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : "The saved workspace could not be opened.",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  const commit = useCallback((change) => {
    const current = workspaceRef.current;
    if (!current || !persistenceRef.current) return;
    const next = typeof change === "function" ? change(current) : change;
    if (next === current) return;
    workspaceRef.current = next;
    setWorkspace(next);
    setSaveState("saving");
    const currentRevision = ++revision.current;
    queue.current = queue.current
      .catch(() => {})
      .then(() => persistenceRef.current.write(next))
      .then(() => {
        if (currentRevision === revision.current) setSaveState("saved");
        // A remount in the same browser session must load the latest committed data.
        bootstrap = Promise.resolve({
          persistence: persistenceRef.current,
          workspace: next,
        });
      })
      .catch((reason) => {
        if (currentRevision === revision.current) {
          setSaveState("failed");
          setError(
            reason instanceof Error
              ? reason.message
              : "Changes could not be saved. Export a backup to keep your work.",
          );
        }
      });
  }, []);
  return {
    workspace,
    error,
    storageKind,
    saveState,
    commit,
    clearError: () => setError(""),
  };
}
