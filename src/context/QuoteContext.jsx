import { createContext, useCallback, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Global "Request a Quote" opener.
 * The form lives on the /request-quote page (info on the left, form on the right).
 * Call  openQuote()  from ANY button and the person is taken to that page:
 *   openQuote()                                  -> new quotation
 *   openQuote({ doctorIds: ["12"] })             -> one or more doctors already selected
 *   openQuote({ treatment: "MRI Brain" })        -> treatment already added
 *   openQuote({ draftId: "DRAFT-123" })          -> resume a saved draft
 * Login is asked on that page (the left side stays visible so people can read what is needed first).
 */
const QuoteContext = createContext(null);

export function QuoteProvider({ children }) {
  const navigate = useNavigate();

  const openQuote = useCallback(
    (options = {}) => {
      const params = new URLSearchParams();
      if (options.doctorIds?.length) params.set("doctor", options.doctorIds.join(","));
      if (options.treatment) params.set("treatment", options.treatment);
      if (options.draftId) params.set("draft", options.draftId);
      const query = params.toString();
      navigate(`/request-quote${query ? `?${query}` : ""}`);
    },
    [navigate]
  );

  // `open` is kept (always false) so older code that reads it keeps working
  const value = useMemo(() => ({ open: false, openQuote, closeQuote: () => {} }), [openQuote]);
  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export const useQuote = () => {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error("useQuote must be used inside QuoteProvider");
  return ctx;
};









// import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
// import { useAuth } from "./AuthContext";

// /**
//  * Global "Request a Quote" opener.
//  * Call  openQuote()  from ANY button (header menu, home page, doctor card, profile...).
//  *   openQuote()                              -> new quotation, starts at "Choose doctor"
//  *   openQuote({ doctorIds: ["12"] })         -> doctor already selected
//  *   openQuote({ treatment: "MRI Brain" })    -> treatment already added
//  *   openQuote({ draftId: "DRAFT-123" })      -> resume a saved draft
//  * If the person is not logged in the login popup opens first, and the form opens right after login.
//  */
// const QuoteContext = createContext(null);

// export function QuoteProvider({ children }) {
//   const { user, openAuth, auth } = useAuth();
//   const [state, setState] = useState({ open: false, options: {}, nonce: 0 });
//   const pending = useRef(null);

//   const show = useCallback((options) => {
//     setState((current) => ({ open: true, options, nonce: current.nonce + 1 }));
//   }, []);

//   const openQuote = useCallback(
//     (options = {}) => {
//       if (user) {
//         show(options);
//         return;
//       }
//       pending.current = options;
//       openAuth({ tab: "login", role: "patient", notice: "Please login to request a quote." });
//     },
//     [user, show, openAuth]
//   );

//   const closeQuote = useCallback(() => setState((current) => ({ ...current, open: false })), []);

//   // logged in after the login popup -> open the form the person asked for
//   useEffect(() => {
//     if (user && pending.current) {
//       const options = pending.current;
//       pending.current = null;
//       show(options);
//     }
//   }, [user, show]);

//   // login popup closed without logging in -> forget the waiting request
//   useEffect(() => {
//     if (!auth.open && !user) pending.current = null;
//   }, [auth.open, user]);

//   const value = useMemo(() => ({ ...state, openQuote, closeQuote }), [state, openQuote, closeQuote]);
//   return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
// }

// export const useQuote = () => {
//   const ctx = useContext(QuoteContext);
//   if (!ctx) throw new Error("useQuote must be used inside QuoteProvider");
//   return ctx;
// };
