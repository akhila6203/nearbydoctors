import { useState } from "react";
import { Pencil } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import PhotoPicker from "./PhotoPicker";

// basic + address details in one list: [key, label, type, required, full width]
const FIELDS = [["name", "Full name", "text", true], ["phone", "Phone number", "tel", true], ["email", "Email", "email", true], ["gender", "Gender", "gender"], ["dob", "Date of birth", "date"], ["city", "City"], ["state", "State"], ["pincode", "Pincode"], ["address", "Full address", "text", false, true]];
const toForm = (user) => Object.fromEntries(FIELDS.map(([key]) => [key, user[key] || ""]));

export default function PatientDetails() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState(null); // null = view mode
  const [message, setMessage] = useState({ text: "", error: false });
  const values = form || toForm(user);
  const cancel = () => { setForm(null); setMessage({ text: "", error: false }); };
  const fail = (text) => setMessage({ text, error: true });

  const save = (event) => {
    event.preventDefault();
    if (!form) return;
    if (!form.name.trim()) return fail("Enter your full name.");
    if (!/^[6-9]\d{9}$/.test(form.phone)) return fail("Enter a valid 10 digit mobile number.");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return fail("Enter a valid email.");
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) return fail("Pincode must have 6 digits.");
    const age = form.dob ? Math.floor((Date.now() - new Date(form.dob)) / 31557600000) : user.age;
    const result = updateProfile({ ...form, age });
    if (!result.ok) return fail(result.error);
    setForm(null);
    setMessage({ text: "Profile saved.", error: false });
  };

  return (
    <form onSubmit={save} noValidate className="card w-full p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-navy">Profile details</h2>
        {form ? (
          <div className="flex gap-2">
            <button key="save" type="submit" className="btn-primary px-4 py-2 text-sm">Save</button>
            <button key="cancel" type="button" onClick={cancel} className="btn-outline px-4 py-2 text-sm">Cancel</button>
          </div>
        ) : (
          <button key="edit" type="button" onClick={() => { setForm(toForm(user)); setMessage({ text: "" }); }} className="btn-outline px-4 py-2 text-sm"><Pencil size={15} /> Edit</button>
        )}
      </div>
      <PhotoPicker />
      {message.text && <p role="status" className={`mt-4 text-sm font-semibold ${message.error ? "text-red-600" : "text-brand-800"}`}>{message.text}</p>}
      {/* <fieldset disabled={!form} className="mt-5 grid min-w-0 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2"> */}
      <fieldset
        disabled={!form}
        className="mt-5 grid min-w-0 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3"
      >
          {FIELDS.map(([key, label, type = "text", required, wide]) => {
            const props = {
              value: values[key], className: "field w-full py-2.5 disabled:bg-slate-50",
              onChange: (e) => { setForm({ ...form, [key]: e.target.value }); setMessage({ text: "" }); },
            };
            return (
              <label key={key} className={`block min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
                <span className="mb-1 block text-sm font-semibold text-slate-600">{label}{required && <b className="text-red-600"> *</b>}</span>
                {type === "gender" ? <select {...props}><option value="">Select</option><option>Female</option><option>Male</option><option>Other</option></select> : <input type={type} {...props} />}
              </label>
            );
          })}
      </fieldset>
    </form>
  );
}
