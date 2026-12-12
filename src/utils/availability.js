const KEY = "nd_availability"; // { doctorId: { "YYYY-MM-DD": ["09:00 AM"] } }

export const loadAll = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};

/** slots = undefined removes the custom day; [] marks the day off */
export const saveDay = (doctorId, date, slots) => {
  const all = loadAll();
  const days = { ...all[doctorId] };
  if (slots) days[date] = slots;
  else delete days[date];
  try { localStorage.setItem(KEY, JSON.stringify({ ...all, [doctorId]: days })); return true; } catch { return false; }
};

export const slotsFor = (doctorId, date, fallback) => loadAll()[doctorId]?.[date] ?? fallback;
