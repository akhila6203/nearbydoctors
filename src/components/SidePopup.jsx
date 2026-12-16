import { useEffect, useRef, useState } from "react";
import { FileText, FileUp, Trash2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

/**
 * Shared building blocks (used by Second Opinion and Request Quote):
 *  - SidePopup       : right-side popup (change max-w-[600px] to change the width)
 *  - FileUploader    : unlimited images / PDFs / documents
 *  - useRequireLogin : run an action after login
 */

/**
 * Right-side popup used by every "Get a second opinion" / "Request a quote" button.
 * WIDTH: change max-w-[600px] below to make all these popups wider / narrower.
 */
export function SidePopup({ open, onClose, title, subtitle, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80]">
      <button
        aria-label="Close popup"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-navy/50"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="popup-right absolute right-0 top-0 flex h-full w-full max-w-[750px] flex-col bg-white shadow-soft"
        // className="popup-right absolute right-0 top-0 flex h-full w-full max-w-[600px] flex-col bg-white shadow-soft"
      >
        <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-navy to-sky-600 px-5 py-4 text-white sm:px-7">
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold text-white sm:text-2xl">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-white/85">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white hover:bg-white/15"
          >
            <X size={24} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">{children}</div>
      </aside>
    </div>
  );
}

/**
 * Unlimited uploader: any number of files, any size, images / PDFs / documents.
 * Parent keeps the list:  const [files, setFiles] = useState([]);  <FileUploader files={files} setFiles={setFiles} />
 * Every item is { id, file, url }  (url = preview for images).
 * NOTE: browsers cannot keep real files in localStorage, so the demo saves only file names + sizes.
 * With a backend, send item.file in a FormData.
 */
const ACCEPT = "image/*,application/pdf,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.rtf,.csv,.dcm,.zip";

export const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

export function FileUploader({ files, setFiles, label = "Upload reports, scans, images or documents" }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  // free preview memory when the popup closes
  useEffect(
    () => () => files.forEach((item) => item.url && URL.revokeObjectURL(item.url)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const add = (list) => {
    const added = Array.from(list || []).map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      url: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
    }));
    if (added.length) setFiles((current) => [...current, ...added]);
  };

  const remove = (id) =>
    setFiles((current) => {
      const gone = current.find((item) => item.id === id);
      if (gone?.url) URL.revokeObjectURL(gone.url);
      return current.filter((item) => item.id !== id);
    });

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          add(event.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
          dragging ? "border-brand-600 bg-brand-100" : "border-sky-400 bg-sky-50 hover:bg-sky-100"
        }`}
      >
        <FileUp size={28} className="text-sky-700" />
        <span className="font-semibold text-navy">{label}</span>
        <span className="text-sm text-slate-600">Tap to choose, or drag & drop. No limit on number of files.</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          className="sr-only"
          onChange={(event) => {
            add(event.target.files);
            event.target.value = ""; // allows choosing the same file again
          }}
        />
      </div>

      {files.length > 0 && (
        <>
          <p className="mt-3 text-sm font-semibold text-navy">{files.length} file(s) added</p>
          <ul className="mt-2 grid gap-2">
            {files.map((item) => (
              <li key={item.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2">
                {item.url ? (
                  <img src={item.url} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                    <FileText size={22} />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-navy">{item.file.name}</span>
                  <span className="block text-xs text-slate-500">{formatSize(item.file.size)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  aria-label={`Remove ${item.file.name}`}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/**
 * requireLogin(action, notice): runs `action` right away when logged in.
 * If not logged in, opens the login popup and runs `action` automatically after a successful login.
 */
export function useRequireLogin() {
  const { user, openAuth, auth } = useAuth();
  const [pending, setPending] = useState(null);

  useEffect(() => {
    if (user && pending) {
      pending.run();
      setPending(null);
    }
  }, [user, pending]);

  // popup closed without logging in -> forget the waiting action
  useEffect(() => {
    if (!auth.open && !user && pending) setPending(null);
  }, [auth.open, user, pending]);

  return (action, notice = "Please login to continue.") => {
    if (user) {
      action();
      return;
    }
    setPending({ run: action });
    openAuth({ tab: "login", role: "patient", notice });
  };
}
