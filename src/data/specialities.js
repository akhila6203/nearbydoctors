import {
  GeneralPhysicianIcon, CardiologyIcon, DermatologyIcon, OrthopaedicsIcon, NeurologyIcon,
  PaediatricsIcon, OphthalmologyIcon, GynaecologyIcon, ENTIcon, DentistIcon,
  UrologyIcon, PulmonologyIcon, EndocrinologyIcon, GastroenterologyIcon
} from "../components/SpecialityIcons";

export const specialities = [
  { slug: "general-physician", name: "General Physician", detail: "Everyday health", icon: GeneralPhysicianIcon },
  { slug: "cardiology", name: "Cardiology", detail: "Heart care", icon: CardiologyIcon },
  { slug: "dermatology", name: "Dermatology", detail: "Skin & hair", icon: DermatologyIcon },
  { slug: "orthopaedics", name: "Orthopaedics", detail: "Bone & joints", icon: OrthopaedicsIcon },
  { slug: "neurology", name: "Neurology", detail: "Brain & nerves", icon: NeurologyIcon },
  { slug: "paediatrics", name: "Paediatrics", detail: "Child healthcare", icon: PaediatricsIcon },
  { slug: "ophthalmology", name: "Ophthalmology", detail: "Eye care", icon: OphthalmologyIcon },
  { slug: "gynaecology", name: "Gynaecology", detail: "Women's health", icon: GynaecologyIcon },
  { slug: "ent", name: "ENT", detail: "Ear, nose & throat", icon: ENTIcon },
  { slug: "dentist", name: "Dentist", detail: "Dental care", icon: DentistIcon },
  { slug: "urology", name: "Urology", detail: "Kidney & urinary", icon: UrologyIcon },
  { slug: "pulmonology", name: "Pulmonology", detail: "Lungs & breathing", icon: PulmonologyIcon },
  { slug: "endocrinology", name: "Endocrinology", detail: "Hormones & diabetes", icon: EndocrinologyIcon },
  { slug: "gastroenterology", name: "Gastroenterology", detail: "Digestive health", icon: GastroenterologyIcon }
];

export const getSpeciality = (slug) => specialities.find((s) => s.slug === slug);
