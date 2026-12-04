import { getDoctorProfileContent } from "./doctors";
import { getSpeciality } from "./specialities";

const imageBySpeciality = {
  "general-physician": "photo-1576091160550-2173dba999ef",
  cardiology: "photo-1505751172876-fa1923c5c528",
  dermatology: "photo-1616394584738-fc6e612e71b9",
  orthopaedics: "photo-1584595220892-7e4f8a9f6a8a",
  gynaecology: "photo-1579684385127-1ef15d508118",
  neurology: "photo-1559757175-0eb30cd8c063",
  paediatrics: "photo-1516627145497-ae6968895b74",
  ent: "photo-1580281658628-9c7e5b2b7b3f",
  ophthalmology: "photo-1576091160399-112ba8d25d1d",
  dentist: "photo-1606811971618-4486d14f3f99",
};

const image = (id) => `https://images.unsplash.com/${id || "photo-1576091160550-2173dba999ef"}?w=900&auto=format&fit=crop&q=80`;
const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Doctor-specific article records. The profile topics provide each doctor's
// own subjects; each article body is then built from that doctor's profile,
// services and speciality rather than using a shared generic blog list.
export function getDoctorBlogPosts(doctors = []) {
  return doctors.flatMap((doctor) => {
    const profile = getDoctorProfileContent(doctor);
    const supplied = Array.isArray(doctor.blogs) ? doctor.blogs : profile.blogs;
    const topics = supplied.slice(0, 2);
    const speciality = getSpeciality(doctor.speciality);
    const specialityLabel = speciality?.name || doctor.speciality.replaceAll("-", " ");
    const services = (doctor.services || []).slice(0, 3);
    const doctorAbout = doctor.about || `${doctor.name} provides consultation and care in ${specialityLabel}.`;
    const doctorImage = doctor.image || image(imageBySpeciality[doctor.speciality]);

    return topics.map((entry, index) => {
      const item = typeof entry === "string" ? { title: entry } : entry;
      const title = item.title || item.name || `${specialityLabel} health guidance`;
      const slug = item.slug || `doctor-${doctor.id}-${slugify(title)}`;
      const serviceText = services.length ? services.join(", ") : `${specialityLabel} consultation`;

      const content = item.content || [
        `${title} is an important part of ${specialityLabel.toLowerCase()} care. ${doctor.name} explains this topic in the context of the clinical services offered at ${doctor.clinic || "the clinic"}. ${doctorAbout}`,
        `During a consultation, the doctor may consider a person's symptoms, medical history, current medicines and relevant examination findings. Depending on the concern, care may include ${serviceText.toLowerCase()}. The right approach is individual and should be discussed directly with a qualified clinician.`,
        `If you notice a new, persistent or worsening concern related to ${title.toLowerCase()}, arrange a medical assessment rather than relying on self-diagnosis. Use this article to prepare questions for your appointment with ${doctor.name}; it is educational information and not a personal diagnosis or treatment plan.`,
      ];

      return {
        ...item,
        slug,
        title,
        doctorId: doctor.id,
        doctorName: doctor.name,
        speciality: doctor.speciality,
        specialityName: specialityLabel,
        category: specialityLabel,
        date: item.date || "04 Dec 2026",
        image: item.image || doctorImage,
        summary: item.summary || `${doctor.name} shares speciality-focused guidance about ${title.toLowerCase()}, based on their clinical services and experience.`,
        content,
      };
    });
  });
}
