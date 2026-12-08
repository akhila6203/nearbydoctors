import { specialities } from "../data/specialities";

/**
 * Speciality helpers.
 * - Registered doctors store an exact speciality slug (e.g. "cardiology").
 * - Google Places gives only a generic type ("Doctor"), so for Google listings we
 *   detect the speciality from keywords in the listing text. No keyword found -> General Physician.
 */
const KEYWORDS = {
  cardiology: ["cardio", "heart"],
  dermatology: ["derma", "skin", "hair", "cosmetolog"],
  orthopaedics: ["ortho", "bone", "joint", "spine", "fracture"],
  neurology: ["neuro", "brain"],
  paediatrics: ["paediatric", "pediatric", "child", "neonat"],
  ophthalmology: ["ophthal", "eye", "retina"],
  gynaecology: ["gynae", "gynec", "obstet", "women", "maternity", "fertility"],
  ent: ["ent", "otolaryng", "ear nose", "ear, nose"],
  dentist: ["dent", "tooth", "teeth", "oral", "orthodont"],
  urology: ["urolog", "kidney", "nephro"],
  pulmonology: ["pulmon", "chest", "lung", "respiratory"],
  endocrinology: ["endocrin", "diabet", "thyroid", "hormone"],
  gastroenterology: ["gastro", "liver", "digestive", "hepat"],
};

// word-start match, so "ent" matches "ENT clinic" but not "dentist" or "treatment"
const REGEXES = Object.entries(KEYWORDS).map(([slug, words]) => [
  slug,
  new RegExp(`\\b(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "i"),
]);

const slugs = new Set(specialities.map((s) => s.slug));

export function getSpecialitySlug(doctor) {
  if (!doctor) return "general-physician";
  if (slugs.has(doctor.speciality)) return doctor.speciality;

  const text = [doctor.speciality, doctor.name, doctor.clinic].filter(Boolean).join(" ");
  for (const [slug, regex] of REGEXES) {
    if (regex.test(text)) return slug;
  }
  return "general-physician";
}

export const matchesSpeciality = (doctor, slug) => !slug || getSpecialitySlug(doctor) === slug;
