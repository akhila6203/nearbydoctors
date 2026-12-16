/**
 * Our Trusted Partners (home page)
 *
 * - id    : used to find the logo file  ->  src/assets/partners/<id>.png  (.jpg .jpeg .webp .svg .avif also work)
 * - name  : partner name (shown under the logo)
 * - type  : small line under the name
 *
 * No logo file for a partner? A round badge with its initials is shown instead.
 * Add / remove partners here, nothing else needs to change.
 */
export const partners = [
  { id: "sunrise-diagnostics", name: "Sunrise Diagnostics", type: "Diagnostic Labs" },
  { id: "careplus-pharmacy", name: "CarePlus Pharmacy", type: "Pharmacy Partner" },
  { id: "lifeline-hospitals", name: "LifeLine Hospitals", type: "Multi-speciality Hospital" },
  { id: "healthfirst-insurance", name: "HealthFirst Insurance", type: "Insurance Partner" },
  { id: "quickmeds", name: "QuickMeds", type: "Medicine Delivery" },
  { id: "trustcare-ambulance", name: "TrustCare Ambulance", type: "Emergency Services" },
  { id: "wellness-clinics", name: "Wellness Clinics", type: "Clinic Network" },
  { id: "medscan-imaging", name: "MedScan Imaging", type: "Scan & Imaging" },
];