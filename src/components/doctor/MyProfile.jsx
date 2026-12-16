import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { specialities } from "../../data/specialities";
import { REQUIRED, TABS } from "./profileConfig";
import PhotoPicker from "../profile/PhotoPicker";
import { youtubeId } from "./youtube";

const PLAIN = ["languages", "services"]; // saved as string arrays, as the website expects

const PUBLIC = ["modes", "website", "landmark", "state", "altPhone"];

// a list row is complete only when every column is filled (and a video link is a valid YouTube link)
const complete = ({ key, cols }, row) =>
  cols.every(([c]) => String(row[c] || "").trim()) && (key !== "videos" || youtubeId(row.url));

const blank = (row) => Object.values(row || {}).every((v) => !String(v || "").trim());

const readField = (user, { key, type }) => {
  if (type === "modes") return user.modes ?? (user.teleconsult ? ["online", "clinic"] : ["clinic"]);
  if (type !== "list") return user[key] ?? "";
  if (PLAIN.includes(key)) return (user[key] || []).filter((text) => String(text || "").trim()).map((text) => ({ text }));
  if (key === "qualifications" && !user.extra?.[key]) return user.qualification ? [{ text: user.qualification }] : [];
  return (user.extra?.[key] || []).filter((row) => !blank(row)); // never show empty rows on open
};

export default function MyProfile() {
  const { user, updateProfile } = useAuth();
  const [tabId, setTabId] = useState("basic");
  const [draft, setDraft] = useState({}); // unsaved changes only: { fieldKey: value }
  const [message, setMessage] = useState("");
  const tab = TABS.find((t) => t.id === tabId);
  const values = Object.fromEntries(tab.fields.map((f) => [f.key, f.key in draft ? draft[f.key] : readField(user, f)]));
  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const norm = (f, v) => (f.type === "list" ? JSON.stringify(v) : String(v ?? ""));
  const dirty = tab.fields.some((f) => f.key in draft && norm(f, draft[f.key]) !== norm(f, readField(user, f)));
  const dropDraft = (fields) => setDraft((current) => { const next = { ...current }; fields.forEach((f) => delete next[f.key]); return next; });
  const reset = () => { dropDraft(tab.fields); setMessage(""); };

  const persist = (fields, data, done) => {
    const patch = {};
    const extra = { ...user.extra };
    fields.forEach(({ key, type, cols }) => {
      if (type !== "list") {
        patch[key] = (key === "lat" || key === "lng") && data[key] !== "" ? Number(data[key]) : data[key];
        if (PUBLIC.includes(key)) extra[key] = data[key];
        if (type === "modes") patch.teleconsult = data[key].includes("online");
        return;
      }
      const rows = data[key].filter((row) => complete({ key, cols }, row));
      if (PLAIN.includes(key)) patch[key] = rows.map((r) => r.text.trim());
      else extra[key] = rows;
      if (key === "qualifications") patch.qualification = rows.map((r) => r.text.trim()).join(", ");
    });
    const lat = patch.lat ?? user.lat, lng = patch.lng ?? user.lng;
    if (lat && lng) extra.mapLink = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    const result = updateProfile({ ...patch, extra });
    if (!result.ok) { setMessage(result.error); return false; }
    setMessage(done);
    return true;
  };

  const save = (event) => {
    event.preventDefault();
    if (tab.fields.some(({ key }) => REQUIRED.includes(key) && !String(values[key]).trim())) return setMessage("Fill all required fields (*).");
    if ("phone" in values && !/^[6-9]\d{9}$/.test(values.phone)) return setMessage("Enter a valid 10 digit mobile number.");
    if (values.modes && !values.modes.length) return setMessage("Choose Online, Clinic or both.");
    if (values.email !== undefined && !/^\S+@\S+\.\S+$/.test(values.email)) return setMessage("Enter a valid email.");
    if (Math.abs(values.lat || 0) > 90 || Math.abs(values.lng || 0) > 180) return setMessage("Check the latitude and longitude.");
    if (values.videos?.some((v) => v.url && !youtubeId(v.url))) return setMessage("Enter a valid YouTube video link.");
    if (tab.fields.some((f) => f.type === "list" && values[f.key].some((row) => f.cols.some(([c]) => !String(row[c] || "").trim())))) return setMessage("Fill or remove the empty rows.");
    if (persist(tab.fields, values, "Saved. Your website profile is updated.")) dropDraft(tab.fields);
  };

  // delete ONE item of a list (a single video, qualification, award...) and save right away
  const removeRow = (f, i) => {
    if (!window.confirm(`Delete this ${f.label.toLowerCase()}?`)) return;
    const rows = values[f.key].filter((_, n) => n !== i);
    if (!persist([f], { [f.key]: rows }, "Deleted.")) return;
    if (rows.every((row) => complete(f, row))) dropDraft([f]); // nothing unsaved left in this list
    else set(f.key, rows); // keep the half-filled rows visible
  };

  const locate = () => {
    if (!navigator.geolocation) return setMessage("This browser cannot find your location.");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setDraft((c) => ({ ...c, lat: coords.latitude, lng: coords.longitude })); setMessage("Location added. Press Save."); },
      () => setMessage("Allow location access, or type latitude and longitude.")
    );
  };

  const modes = (value, onChange) => (
    <div className="flex flex-wrap gap-2">
      {[["online", "Online"], ["clinic", "Clinic"]].map(([id, label]) => (
        <label key={id} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 font-semibold text-navy">
          <input type="checkbox" checked={value.includes(id)} onChange={() => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id])} /> {label}
        </label>
      ))}
    </div>
  );

  const control = "field w-full py-2.5 disabled:bg-slate-50";
  const input = (type, value, onChange, label) => {
    const props = { value, onChange: (e) => onChange(e.target.value), className: control, "aria-label": label };
    if (type === "textarea") return <textarea rows={4} {...props} />;
    if (type === "gender") return <select {...props}><option value="">Select</option><option>Female</option><option>Male</option><option>Other</option></select>;
    if (type === "speciality") return <select {...props}>{!specialities.some((s) => s.slug === value) && <option value={value}>{value || "Select"}</option>}{specialities.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select>;
    return <input type={type || "text"} placeholder={label} {...props} />;
  };

  return (
    <div className="grid w-full gap-4">
      <div role="tablist" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={t.id === tabId} onClick={() => { setDraft({}); setMessage(""); setTabId(t.id); }}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${t.id === tabId ? "bg-brand-700 text-white" : "bg-white text-navy hover:bg-brand-50"}`}>{t.label}</button>
        ))}
      </div>

      <form onSubmit={save} noValidate className="card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-navy">{tab.label}</h2>
          <div className="ml-auto flex gap-2">
            {dirty && (
              <>
                <button type="submit" className="btn-primary px-4 py-2 text-sm">Save</button>
                <button type="button" onClick={reset} className="btn-outline px-4 py-2 text-sm">Cancel</button>
              </>
            )}
          </div>
        </div>
        {message && <p role="status" className="mb-3 text-sm font-semibold text-brand-800">{message}</p>}
        {tab.id === "testimonials" && <p className="mb-3 text-sm text-slate-500">Add only real feedback, with the patient’s permission.</p>}

        {tab.id === "basic" && <div className="mb-5"><PhotoPicker /></div>}

        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          {tab.fields.map((f) => f.type === "modes" ? (
            <div key={f.key} className="sm:col-span-2">
              <span className="mb-1 block text-sm font-semibold text-slate-600">{f.label}</span>
              {modes(values[f.key], (v) => set(f.key, v))}
            </div>
          ) : f.type !== "list" ? (
            <label key={f.key} className={`block min-w-0 ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
              <span className="mb-1 block text-sm font-semibold text-slate-600">{f.label}{REQUIRED.includes(f.key) && " *"}</span>
              {input(f.type, values[f.key], (v) => set(f.key, v), f.label)}
            </label>
          ) : (
            <div key={f.key} className="min-w-0 space-y-2 sm:col-span-2">
              <span className="block text-sm font-semibold text-slate-600">{f.label}</span>
              {!values[f.key].length && <p className="text-sm text-slate-500">Not added yet</p>}
              {values[f.key].map((row, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className={`grid min-w-0 flex-1 gap-2 ${f.cols.length > 1 ? "sm:grid-cols-2" : ""}`}>
                    {f.cols.map(([c, label]) => <div key={c}>{input("text", row[c] || "", (v) => set(f.key, values[f.key].map((r, n) => (n === i ? { ...r, [c]: v } : r))), label)}</div>)}
                  </div>
                  <button type="button" aria-label="Delete" title="Delete" onClick={() => removeRow(f, i)} className="shrink-0 p-2.5 text-red-600"><Trash2 size={17} /></button>
                </div>
              ))}
              <button type="button" onClick={() => set(f.key, [...values[f.key], {}])} className="btn-outline px-4 py-2 text-sm"><Plus size={15} /> Add new {f.label.toLowerCase()}</button>
            </div>
          ))}
        </div>
        {tab.id === "clinic" && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={locate} className="btn-outline px-4 py-2 text-sm">Use my current location</button>
            {values.lat && values.lng && <a href={`https://www.google.com/maps?q=${values.lat},${values.lng}`} target="_blank" rel="noreferrer" className="font-semibold text-brand-700 hover:underline">Check on map</a>}
          </div>
        )}
      </form>
      <Link to={`/doctors/${user.id}`} className="justify-self-end font-semibold text-brand-700 hover:underline">View website profile</Link>
    </div>
  );
}
















// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { Pencil, Plus, Trash2 } from "lucide-react";
// import { useAuth } from "../../context/AuthContext";
// import { specialities } from "../../data/specialities";
// import { REQUIRED, TABS } from "./profileConfig";
// import PhotoPicker from "../profile/PhotoPicker";
// import { youtubeId } from "./youtube";

// const PLAIN = ["languages", "services"]; // saved as string arrays, as the website expects

// const PUBLIC = ["modes", "website", "landmark", "state", "altPhone"];

// const readField = (user, { key, type }) => {
//   if (type === "modes") return user.modes ?? (user.teleconsult ? ["online", "clinic"] : ["clinic"]);
//   if (type !== "list") return user[key] ?? "";
//   if (PLAIN.includes(key)) return (user[key] || []).map((text) => ({ text }));
//   if (key === "qualifications" && !user.extra?.[key]) return user.qualification ? [{ text: user.qualification }] : [];
//   return user.extra?.[key] || [];
// };

// export default function MyProfile() {
//   const { user, updateProfile } = useAuth();
//   const [tabId, setTabId] = useState("basic");
//   const [form, setForm] = useState(null); // null = viewing
//   const [confirm, setConfirm] = useState(false);
//   const [message, setMessage] = useState("");
//   const tab = TABS.find((t) => t.id === tabId);
//   const values = form || Object.fromEntries(tab.fields.map((f) => [f.key, readField(user, f)]));
//   const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
//   const reset = () => { setForm(null); setConfirm(false); setMessage(""); };

//   const persist = (data, done) => {
//     const patch = {};
//     const extra = { ...user.extra };
//     tab.fields.forEach(({ key, type, cols }) => {
//       if (type !== "list") {
//         patch[key] = (key === "lat" || key === "lng") && data[key] !== "" ? Number(data[key]) : data[key];
//         if (PUBLIC.includes(key)) extra[key] = data[key];
//         if (type === "modes") patch.teleconsult = data[key].includes("online");
//         return;
//       }
//       const rows = data[key].filter((row) => cols.every(([c]) => String(row[c] || "").trim()));
//       if (PLAIN.includes(key)) patch[key] = rows.map((r) => r.text.trim());
//       else extra[key] = rows;
//       if (key === "qualifications") patch.qualification = rows.map((r) => r.text.trim()).join(", ");
//     });
//     const lat = patch.lat ?? user.lat, lng = patch.lng ?? user.lng;
//     if (lat && lng) extra.mapLink = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
//     const result = updateProfile({ ...patch, extra });
//     if (!result.ok) return setMessage(result.error);
//     reset(); setMessage(done);
//   };

//   const save = (event) => {
//     event.preventDefault();
//     if (tab.fields.some(({ key }) => REQUIRED.includes(key) && !String(values[key]).trim())) return setMessage("Fill all required fields (*).");
//     if ("phone" in values && !/^[6-9]\d{9}$/.test(values.phone)) return setMessage("Enter a valid 10 digit mobile number.");
//     if (values.modes && !values.modes.length) return setMessage("Choose Online, Clinic or both.");
//     if (values.email !== undefined && !/^\S+@\S+\.\S+$/.test(values.email)) return setMessage("Enter a valid email.");
//     if (Math.abs(values.lat || 0) > 90 || Math.abs(values.lng || 0) > 180) return setMessage("Check the latitude and longitude.");
//     if (values.videos?.some((v) => v.url && !youtubeId(v.url))) return setMessage("Enter a valid YouTube video link.");
//     if (tab.fields.some((f) => f.type === "list" && values[f.key].some((row) => f.cols.some(([c]) => !String(row[c] || "").trim())))) return setMessage("Fill or remove the empty rows.");
//     persist(values, "Saved. Your website profile is updated.");
//   };

//   const clear = () => {
//     if (!confirm) return setConfirm(true);
//     persist(Object.fromEntries(tab.fields.map((f) => [f.key, f.type === "list" || f.type === "modes" ? [] : [...REQUIRED, "lat", "lng"].includes(f.key) ? values[f.key] : ""])), "Deleted.");
//   };

//   const locate = () => {
//     if (!navigator.geolocation) return setMessage("This browser cannot find your location.");
//     navigator.geolocation.getCurrentPosition(
//       ({ coords }) => { setForm((c) => c && { ...c, lat: coords.latitude, lng: coords.longitude }); setMessage("Location added. Press Save."); },
//       () => setMessage("Allow location access, or type latitude and longitude.")
//     );
//   };

//   const modes = (value, onChange) => (
//     <div className="flex flex-wrap gap-2">
//       {[["online", "Online"], ["clinic", "Clinic"]].map(([id, label]) => (
//         <label key={id} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 font-semibold text-navy">
//           <input type="checkbox" checked={value.includes(id)} onChange={() => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id])} /> {label}
//         </label>
//       ))}
//     </div>
//   );

//   const control = "field w-full py-2.5 disabled:bg-slate-50";
//   const input = (type, value, onChange, label) => {
//     const props = { value, onChange: (e) => onChange(e.target.value), className: control, "aria-label": label };
//     if (type === "textarea") return <textarea rows={4} {...props} />;
//     if (type === "gender") return <select {...props}><option value="">Select</option><option>Female</option><option>Male</option><option>Other</option></select>;
//     if (type === "speciality") return <select {...props}>{!specialities.some((s) => s.slug === value) && <option value={value}>{value || "Select"}</option>}{specialities.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select>;
//     return <input type={type || "text"} placeholder={label} {...props} />;
//   };

//   return (
//     <div className="grid w-full gap-4">
//       <div role="tablist" className="flex flex-wrap gap-2">
//         {TABS.map((t) => (
//           <button key={t.id} role="tab" aria-selected={t.id === tabId} onClick={() => { reset(); setTabId(t.id); }}
//             className={`rounded-full px-4 py-2 text-sm font-semibold ${t.id === tabId ? "bg-brand-700 text-white" : "bg-white text-navy hover:bg-brand-50"}`}>{t.label}</button>
//         ))}
//       </div>

//       <form onSubmit={save} noValidate className="card p-5 sm:p-6">
//         <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//           <h2 className="text-lg font-bold text-navy">{tab.label}</h2>
//           <div className="ml-auto flex gap-2">
//             {form ? (
//               <>
//                 <button key="save" type="submit" className="btn-primary px-4 py-2 text-sm">Save</button>
//                 <button key="cancel" type="button" onClick={reset} className="btn-outline px-4 py-2 text-sm">Cancel</button>
//               </>
//             ) : (
//               <>
//                 <button key="edit" type="button" onClick={() => { setForm(values); setMessage(""); }} className="btn-outline px-4 py-2 text-sm"><Pencil size={15} /> Edit</button>
//                 <button key="delete" type="button" onClick={clear} className="btn-outline px-4 py-2 text-sm text-red-600"><Trash2 size={15} /> {confirm ? "Confirm delete" : "Delete"}</button>
//               </>
//             )}
//           </div>
//         </div>
//         {message && <p role="status" className="mb-3 text-sm font-semibold text-brand-800">{message}</p>}
//         {tab.id === "testimonials" && <p className="mb-3 text-sm text-slate-500">Add only real feedback, with the patient’s permission.</p>}

//         {tab.id === "basic" && <div className="mb-5"><PhotoPicker /></div>}

//         <fieldset disabled={!form} className="grid min-w-0 gap-4 sm:grid-cols-2">
//           {tab.fields.map((f) => f.type === "modes" ? (
//             <div key={f.key} className="sm:col-span-2">
//               <span className="mb-1 block text-sm font-semibold text-slate-600">{f.label}</span>
//               {modes(values[f.key], (v) => set(f.key, v))}
//             </div>
//           ) : f.type !== "list" ? (
//             <label key={f.key} className={`block min-w-0 ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
//               <span className="mb-1 block text-sm font-semibold text-slate-600">{f.label}{REQUIRED.includes(f.key) && " *"}</span>
//               {input(f.type, values[f.key], (v) => set(f.key, v), f.label)}
//             </label>
//           ) : (
//             <div key={f.key} className="min-w-0 space-y-2 sm:col-span-2">
//               <span className="block text-sm font-semibold text-slate-600">{f.label}</span>
//               {!values[f.key].length && !form && <p className="text-sm text-slate-500">Not added</p>}
//               {values[f.key].map((row, i) => (
//                 <div key={i} className="flex items-start gap-2">
//                   <div className={`grid min-w-0 flex-1 gap-2 ${f.cols.length > 1 ? "sm:grid-cols-2" : ""}`}>
//                     {f.cols.map(([c, label]) => <div key={c}>{input("text", row[c] || "", (v) => set(f.key, values[f.key].map((r, n) => (n === i ? { ...r, [c]: v } : r))), label)}</div>)}
//                   </div>
//                   {form && <button type="button" aria-label="Remove" onClick={() => set(f.key, values[f.key].filter((_, n) => n !== i))} className="p-2.5 text-red-600"><Trash2 size={17} /></button>}
//                 </div>
//               ))}
//               {form && <button type="button" onClick={() => set(f.key, [...values[f.key], {}])} className="btn-outline px-4 py-2 text-sm"><Plus size={15} /> Add {f.label.toLowerCase()}</button>}
//             </div>
//           ))}
//         </fieldset>
//         {tab.id === "clinic" && (
//           <div className="mt-4 flex flex-wrap items-center gap-3">
//             {form && <button type="button" onClick={locate} className="btn-outline px-4 py-2 text-sm">Use my current location</button>}
//             {values.lat && values.lng && <a href={`https://www.google.com/maps?q=${values.lat},${values.lng}`} target="_blank" rel="noreferrer" className="font-semibold text-brand-700 hover:underline">Check on map</a>}
//           </div>
//         )}
//       </form>
//       <Link to={`/doctors/${user.id}`} className="justify-self-end font-semibold text-brand-700 hover:underline">View website profile</Link>
//     </div>
//   );
// }
