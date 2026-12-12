import { useAuth } from "../../context/AuthContext";

/** Profile photo: saved as soon as it is chosen; shrunk to fit browser storage */
export default function PhotoPicker() {
  const { user, updateProfile } = useAuth();
  const pick = (file) => {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 480 / Math.max(img.width, img.height));
      const canvas = Object.assign(document.createElement("canvas"), { width: img.width * scale, height: img.height * scale });
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      updateProfile({ photo: canvas.toDataURL("image/jpeg", 0.8) });
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  };
  return (
    <div className="flex flex-wrap items-center gap-4">
      {user.photo ? <img src={user.photo} alt="Your profile" className="h-16 w-16 rounded-full object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-slate-100 text-xs text-slate-500">No photo</span>}
      <input type="file" accept="image/*" aria-label="Upload photo" onChange={(e) => pick(e.target.files[0])} className="max-w-full text-sm" />
      {user.photo && <button onClick={() => updateProfile({ photo: "" })} className="ml-auto text-sm font-semibold text-red-600">Remove photo</button>}
    </div>
  );
}
