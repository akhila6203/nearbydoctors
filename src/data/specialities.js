
import {
  GeneralPhysicianIcon,
  CardiologyIcon,
  DermatologyIcon,
  OrthopaedicsIcon,
  NeurologyIcon,
  PaediatricsIcon,
  OphthalmologyIcon,
  GynaecologyIcon,
  ENTIcon,
  DentistIcon,
  UrologyIcon,
  PulmonologyIcon,
  EndocrinologyIcon,
  GastroenterologyIcon,
} from "../components/SpecialityIcons";

// Import images from src/assets/specialities
import generalPhysicianImage from "../assets/specialities/general-physician.jpg";
import cardiologyImage from "../assets/specialities/cardiology.jpg";
import dermatologyImage from "../assets/specialities/dermatology.jpg";
import orthopaedicsImage from "../assets/specialities/orthopaedics.jpg";
import neurologyImage from "../assets/specialities/neurology.jpg";
import paediatricsImage from "../assets/specialities/paediatrics.jpg";
import ophthalmologyImage from "../assets/specialities/ophthalmology.jpg";
import gynaecologyImage from "../assets/specialities/gynaecology.jpg";
import entImage from "../assets/specialities/ent.jpg";
import dentistImage from "../assets/specialities/dentist.jpg";
import urologyImage from "../assets/specialities/urology.jpg";
import pulmonologyImage from "../assets/specialities/pulmonology.jpg";
import endocrinologyImage from "../assets/specialities/endocrinology.jpg";
import gastroenterologyImage from "../assets/specialities/gastroenterology.jpg";

const list = [
  {
    slug: "general-physician",
    name: "General Physician",
    detail: "Everyday health",
    icon: GeneralPhysicianIcon,
    image: generalPhysicianImage,
  },
  {
    slug: "cardiology",
    name: "Cardiology",
    detail: "Heart care",
    icon: CardiologyIcon,
    image: cardiologyImage,
  },
  {
    slug: "dermatology",
    name: "Dermatology",
    detail: "Skin & hair",
    icon: DermatologyIcon,
    image: dermatologyImage,
  },
  {
    slug: "orthopaedics",
    name: "Orthopaedics",
    detail: "Bone & joints",
    icon: OrthopaedicsIcon,
    image: orthopaedicsImage,
  },
  {
    slug: "neurology",
    name: "Neurology",
    detail: "Brain & nerves",
    icon: NeurologyIcon,
    image: neurologyImage,
  },
  {
    slug: "paediatrics",
    name: "Paediatrics",
    detail: "Child healthcare",
    icon: PaediatricsIcon,
    image: paediatricsImage,
  },
  {
    slug: "ophthalmology",
    name: "Ophthalmology",
    detail: "Eye care",
    icon: OphthalmologyIcon,
    image: ophthalmologyImage,
  },
  {
    slug: "gynaecology",
    name: "Gynaecology",
    detail: "Women's health",
    icon: GynaecologyIcon,
    image: gynaecologyImage,
  },
  {
    slug: "ent",
    name: "ENT",
    detail: "Ear, nose & throat",
    icon: ENTIcon,
    image: entImage,
  },
  {
    slug: "dentist",
    name: "Dentist",
    detail: "Dental care",
    icon: DentistIcon,
    image: dentistImage,
  },
  {
    slug: "urology",
    name: "Urology",
    detail: "Kidney & urinary",
    icon: UrologyIcon,
    image: urologyImage,
  },
  {
    slug: "pulmonology",
    name: "Pulmonology",
    detail: "Lungs & breathing",
    icon: PulmonologyIcon,
    image: pulmonologyImage,
  },
  {
    slug: "endocrinology",
    name: "Endocrinology",
    detail: "Hormones & diabetes",
    icon: EndocrinologyIcon,
    image: endocrinologyImage,
  },
  {
    slug: "gastroenterology",
    name: "Gastroenterology",
    detail: "Digestive health",
    icon: GastroenterologyIcon,
    image: gastroenterologyImage,
  },
];

export const specialities = list;

export const getSpeciality = (slug) =>
  specialities.find((s) => s.slug === slug);












// import {
//   GeneralPhysicianIcon, CardiologyIcon, DermatologyIcon, OrthopaedicsIcon, NeurologyIcon,
//   PaediatricsIcon, OphthalmologyIcon, GynaecologyIcon, ENTIcon, DentistIcon,
//   UrologyIcon, PulmonologyIcon, EndocrinologyIcon, GastroenterologyIcon
// } from "../components/SpecialityIcons";

// export const specialities = [
//   { slug: "general-physician", name: "General Physician", detail: "Everyday health", icon: GeneralPhysicianIcon },
//   { slug: "cardiology", name: "Cardiology", detail: "Heart care", icon: CardiologyIcon },
//   { slug: "dermatology", name: "Dermatology", detail: "Skin & hair", icon: DermatologyIcon },
//   { slug: "orthopaedics", name: "Orthopaedics", detail: "Bone & joints", icon: OrthopaedicsIcon },
//   { slug: "neurology", name: "Neurology", detail: "Brain & nerves", icon: NeurologyIcon },
//   { slug: "paediatrics", name: "Paediatrics", detail: "Child healthcare", icon: PaediatricsIcon },
//   { slug: "ophthalmology", name: "Ophthalmology", detail: "Eye care", icon: OphthalmologyIcon },
//   { slug: "gynaecology", name: "Gynaecology", detail: "Women's health", icon: GynaecologyIcon },
//   { slug: "ent", name: "ENT", detail: "Ear, nose & throat", icon: ENTIcon },
//   { slug: "dentist", name: "Dentist", detail: "Dental care", icon: DentistIcon },
//   { slug: "urology", name: "Urology", detail: "Kidney & urinary", icon: UrologyIcon },
//   { slug: "pulmonology", name: "Pulmonology", detail: "Lungs & breathing", icon: PulmonologyIcon },
//   { slug: "endocrinology", name: "Endocrinology", detail: "Hormones & diabetes", icon: EndocrinologyIcon },
//   { slug: "gastroenterology", name: "Gastroenterology", detail: "Digestive health", icon: GastroenterologyIcon }
// ];

// export const getSpeciality = (slug) => specialities.find((s) => s.slug === slug);
