const QUOTES_KEY = "nd_quote_requests"; // same key as before, so old requests still show
const DRAFTS_KEY = "nd_quote_drafts";
const APPOINTMENTS_KEY = "nd_appointments";
const SECOND_OPINIONS_KEY = "nd_second_opinions";

const read = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const write = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch {
    return false; // storage full / blocked
  }
};

/* ---------------- quote requests ---------------- */
export const loadQuoteRequests = (userId) => read(QUOTES_KEY).filter((request) => request.userId === userId);

export const addQuoteRequest = (request) => write(QUOTES_KEY, [request, ...read(QUOTES_KEY)]);

export const updateQuoteRequest = (ref, change) =>
  write(QUOTES_KEY, read(QUOTES_KEY).map((request) => (request.ref === ref ? change(request) : request)));

/** awaiting | quoted | accepted | cancelled */
export const requestStatus = (request) => {
  if (request.cancelled) return "cancelled";
  const quotes = Object.values(request.quotes || {});
  if (quotes.some((quote) => quote.status === "accepted")) return "accepted";
  if (quotes.some((quote) => quote.status === "quoted")) return "quoted";
  return "awaiting";
};

export const quotedCount = (request) =>
  Object.values(request.quotes || {}).filter((quote) => quote.status !== "awaiting").length;

/* ---------------- drafts ---------------- */
export const newDraftId = () => `DRAFT-${Date.now().toString().slice(-8)}`;

export const loadDrafts = (userId) =>
  read(DRAFTS_KEY)
    .filter((draft) => draft.userId === userId)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

export const getDraft = (id) => read(DRAFTS_KEY).find((draft) => draft.id === id) || null;

export const saveDraft = (draft) => {
  const all = read(DRAFTS_KEY);
  const next = { ...draft, updatedAt: new Date().toISOString() };
  const exists = all.some((item) => item.id === draft.id);
  return write(DRAFTS_KEY, exists ? all.map((item) => (item.id === draft.id ? next : item)) : [next, ...all]);
};

export const deleteDraft = (id) => write(DRAFTS_KEY, read(DRAFTS_KEY).filter((draft) => draft.id !== id));

/* ---------------- appointments + second opinions ---------------- */
export const loadAppointments = (userId) => read(APPOINTMENTS_KEY).filter((item) => item.userId === userId);

export const updateAppointment = (ref, patch) =>
  write(APPOINTMENTS_KEY, read(APPOINTMENTS_KEY).map((item) => (item.ref === ref ? { ...item, ...patch } : item)));

export const loadSecondOpinions = (userId) => read(SECOND_OPINIONS_KEY).filter((item) => item.userId === userId);

/* ---------------- small helpers shared by the UI ---------------- */
export const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

export const formatDay = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";