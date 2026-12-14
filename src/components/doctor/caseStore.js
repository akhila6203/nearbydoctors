export const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
};
export const patchCase = (key, ref, patch) => {
  localStorage.setItem(key, JSON.stringify(read(key).map((x) => (x.ref === ref ? { ...x, ...patch } : x))));
  window.dispatchEvent(new Event("storage"));
};
export const addDays = (days) => new Date(Date.now() + days * 86400000).toLocaleDateString("en-CA");
