import { parseWorkspace } from "./tickets.js";
const KEY = "supportdesk:workspace:v1";
export async function openPersistence() {
  try {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("supportdesk-v1", 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains("workspace"))
          request.result.createObjectStore("workspace");
      };
      request.onsuccess = () => {
        request.result.onversionchange = () => request.result.close();
        resolve(request.result);
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () =>
        reject(new Error("Storage is busy in another window."));
    });
    return {
      kind: "IndexedDB",
      read: () =>
        new Promise((resolve, reject) => {
          const request = db
            .transaction("workspace", "readonly")
            .objectStore("workspace")
            .get(KEY);
          request.onsuccess = () => {
            try {
              resolve(request.result ? parseWorkspace(request.result) : null);
            } catch (error) {
              reject(error);
            }
          };
          request.onerror = () => reject(request.error);
        }),
      write: (workspace) =>
        new Promise((resolve, reject) => {
          const transaction = db.transaction("workspace", "readwrite");
          transaction.objectStore("workspace").put(workspace, KEY);
          transaction.oncomplete = () => resolve();
          transaction.onerror = () => reject(transaction.error);
          transaction.onabort = () =>
            reject(transaction.error ?? new Error("The save was interrupted."));
        }),
    };
  } catch {
    try {
      localStorage.setItem(`${KEY}:probe`, "1");
      localStorage.removeItem(`${KEY}:probe`);
      return {
        kind: "browser storage",
        read: async () => {
          const value = localStorage.getItem(KEY);
          return value ? parseWorkspace(JSON.parse(value)) : null;
        },
        write: async (workspace) => {
          localStorage.setItem(KEY, JSON.stringify(workspace));
        },
      };
    } catch {
      return {
        kind: "session only",
        read: async () => null,
        write: async () => {},
      };
    }
  }
}
export function downloadFile(name, contents, type) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
