// Scans and reports are too big for localStorage, so they are kept in IndexedDB.
const open = () => new Promise((resolve, reject) => {
  const request = indexedDB.open("nd_files", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("files");
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

export const saveFiles = async (ref, files) => {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").put(files, ref);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
};

export const getFiles = async (ref) => {
  const db = await open();
  return new Promise((resolve) => {
    const request = db.transaction("files").objectStore("files").get(ref);
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => resolve([]);
  });
};
