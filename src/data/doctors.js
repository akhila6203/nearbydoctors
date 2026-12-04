// Sample records for UI testing. Replace by your API (see services/locationService.js).
const img = (id) => `https://images.unsplash.com/${id}?w=500&auto=format&fit=crop&q=85`;

export const sampleDoctors = [
  { id: 1, name: "Dr. Ananya Rao", speciality: "general-physician", gender: "Female", qualification: "MBBS, MD (General Medicine)", experience: 12, languages: ["English", "Telugu", "Hindi"], clinic: "Carewell Family Clinic", area: "Banjara Hills", city: "Hyderabad", address: "Road No. 12, Banjara Hills, Hyderabad 500034", lat: 17.4156, lng: 78.4347, fee: 500, rating: 4.9, reviews: 182, timings: "Mon - Sat, 9:00 AM - 6:00 PM", image: img("photo-1559839734-2b71ea197ec2"), about: "Dr. Ananya Rao treats fever, infections, diabetes, blood pressure and other everyday conditions. She focuses on preventive care and long-term wellness for the whole family.", services: ["General health check-up", "Diabetes & BP management", "Fever & infection care", "Preventive screening"] },
  { id: 2, name: "Dr. Arjun Reddy", speciality: "cardiology", gender: "Male", qualification: "MBBS, MD, DM (Cardiology)", experience: 15, languages: ["English", "Telugu", "Hindi"], clinic: "HeartFirst Clinic", area: "Jubilee Hills", city: "Hyderabad", address: "Road No. 36, Jubilee Hills, Hyderabad 500033", lat: 17.4312, lng: 78.4071, fee: 800, rating: 4.8, reviews: 146, timings: "Mon - Sat, 10:00 AM - 7:00 PM", image: img("photo-1612349317150-e413f6a5b16d"), about: "Dr. Arjun Reddy is a cardiologist with experience in preventive cardiology, hypertension, heart failure and cardiac rehabilitation.", services: ["ECG & Echo", "Hypertension care", "Cholesterol management", "Cardiac rehabilitation"] },
  { id: 3, name: "Dr. Meera Sharma", speciality: "dermatology", gender: "Female", qualification: "MBBS, MD (Dermatology)", experience: 9, languages: ["English", "Hindi", "Telugu"], clinic: "Glow Skin & Hair", area: "Madhapur", city: "Hyderabad", address: "Madhapur Main Road, Hyderabad 500081", lat: 17.4483, lng: 78.3915, fee: 600, rating: 4.7, reviews: 98, timings: "Mon - Sat, 11:00 AM - 8:00 PM", image: img("photo-1594824476967-48c8b964273f"), about: "Dr. Meera Sharma treats acne, pigmentation, hair fall, eczema and other skin conditions with evidence-based care.", services: ["Acne treatment", "Hair fall treatment", "Pigmentation care", "Allergy & eczema"] },
  { id: 4, name: "Dr. Kiran Kumar", speciality: "orthopaedics", gender: "Male", qualification: "MBBS, MS (Orthopaedics)", experience: 11, languages: ["English", "Telugu"], clinic: "OrthoCare Centre", area: "Gachibowli", city: "Hyderabad", address: "Gachibowli Main Road, Hyderabad 500032", lat: 17.4401, lng: 78.3489, fee: 700, rating: 4.8, reviews: 121, timings: "Mon - Sat, 10:00 AM - 8:00 PM", image: img("photo-1622253692010-333f2da6031d"), about: "Dr. Kiran Kumar specialises in joint pain, sports injuries, fractures and arthritis care.", services: ["Joint pain treatment", "Sports injury care", "Fracture management", "Arthritis care"] },
  { id: 5, name: "Dr. Sravani Chowdary", speciality: "gynaecology", gender: "Female", qualification: "MBBS, MS (Obstetrics & Gynaecology)", experience: 13, languages: ["English", "Telugu", "Hindi"], clinic: "Mother & Care Clinic", area: "Kukatpally", city: "Hyderabad", address: "KPHB Colony, Kukatpally, Hyderabad 500072", lat: 17.4948, lng: 78.3996, fee: 600, rating: 4.9, reviews: 210, timings: "Mon - Sat, 9:30 AM - 7:30 PM", image: null, about: "Dr. Sravani Chowdary provides antenatal care, fertility guidance and women's wellness services.", services: ["Antenatal care", "PCOS treatment", "Fertility guidance", "Women's health check-up"] },
  { id: 6, name: "Dr. Rahul Verma", speciality: "neurology", gender: "Male", qualification: "MBBS, MD, DM (Neurology)", experience: 14, languages: ["English", "Hindi", "Telugu"], clinic: "NeuroLife Clinic", area: "Secunderabad", city: "Hyderabad", address: "SD Road, Secunderabad 500003", lat: 17.4399, lng: 78.4983, fee: 900, rating: 4.7, reviews: 87, timings: "Mon - Fri, 10:00 AM - 6:00 PM", image: null, about: "Dr. Rahul Verma treats migraine, epilepsy, stroke recovery and nerve-related disorders.", services: ["Migraine treatment", "Epilepsy care", "Stroke recovery", "Nerve conduction studies"] },
  { id: 7, name: "Dr. Lakshmi Prasanna", speciality: "paediatrics", gender: "Female", qualification: "MBBS, MD (Paediatrics)", experience: 10, languages: ["English", "Telugu"], clinic: "Little Steps Child Care", area: "Ameerpet", city: "Hyderabad", address: "Ameerpet Main Road, Hyderabad 500016", lat: 17.4375, lng: 78.4483, fee: 500, rating: 4.9, reviews: 164, timings: "Mon - Sat, 9:00 AM - 8:00 PM", image: null, about: "Dr. Lakshmi Prasanna cares for infants, children and teenagers, including vaccinations and growth monitoring.", services: ["Child vaccination", "Growth monitoring", "Newborn care", "Child nutrition"] },
  { id: 8, name: "Dr. Suresh Babu", speciality: "ent", gender: "Male", qualification: "MBBS, MS (ENT)", experience: 16, languages: ["English", "Telugu", "Hindi"], clinic: "ClearSound ENT Clinic", area: "Dilsukhnagar", city: "Hyderabad", address: "Dilsukhnagar Main Road, Hyderabad 500060", lat: 17.3688, lng: 78.5247, fee: 500, rating: 4.6, reviews: 75, timings: "Mon - Sat, 10:00 AM - 7:00 PM", image: null, about: "Dr. Suresh Babu treats sinus problems, hearing issues, throat infections and tonsil conditions.", services: ["Sinus treatment", "Hearing assessment", "Throat infection care", "Tonsil care"] },
  { id: 9, name: "Dr. Farah Khan", speciality: "ophthalmology", gender: "Female", qualification: "MBBS, MS (Ophthalmology)", experience: 8, languages: ["English", "Hindi", "Urdu", "Telugu"], clinic: "Vision Plus Eye Clinic", area: "Mehdipatnam", city: "Hyderabad", address: "Mehdipatnam, Hyderabad 500028", lat: 17.395, lng: 78.44, fee: 450, rating: 4.7, reviews: 110, timings: "Mon - Sat, 10:00 AM - 7:00 PM", image: null, about: "Dr. Farah Khan offers comprehensive eye examinations, vision correction advice and treatment for common eye conditions.", services: ["Eye examination", "Dry eye treatment", "Cataract screening", "Vision correction advice"] },
  { id: 10, name: "Dr. Vamsi Krishna", speciality: "dentist", gender: "Male", qualification: "BDS, MDS (Oral Surgery)", experience: 9, languages: ["English", "Telugu"], clinic: "Smile Dental Studio", area: "Badangpet", city: "Hyderabad", address: "Badangpet Main Road, Hyderabad 500058", lat: 17.2987, lng: 78.5008, fee: 400, rating: 4.8, reviews: 132, timings: "Mon - Sat, 10:00 AM - 8:00 PM", image: null, about: "Dr. Vamsi Krishna provides general and cosmetic dentistry, root canal treatment and oral surgery.", services: ["Dental check-up", "Root canal treatment", "Teeth cleaning", "Oral surgery"] },
  { id: 11, name: "Dr. Haritha Reddy", speciality: "gynaecology", gender: "Female", qualification: "MBBS, DGO, DNB (Obstetrics & Gynaecology)", experience: 12, languages: ["English", "Telugu", "Hindi"], clinic: "Aashray Women's Clinic", area: "LB Nagar", city: "Hyderabad", address: "LB Nagar Circle, Hyderabad 500074", lat: 17.3457, lng: 78.5522, fee: 550, rating: 4.8, reviews: 140, timings: "Mon - Sat, 10:00 AM - 7:00 PM", image: null, about: "Dr. Haritha Reddy supports women through pregnancy, menstrual health concerns and menopause.", services: ["Pregnancy care", "Menstrual disorders", "Menopause care", "Ultrasound guidance"] },
  { id: 12, name: "Dr. Naveen Goud", speciality: "general-physician", gender: "Male", qualification: "MBBS, MD (General Medicine)", experience: 10, languages: ["English", "Telugu"], clinic: "Sanjeevani Clinic", area: "Uppal", city: "Hyderabad", address: "Uppal Main Road, Hyderabad 500039", lat: 17.4058, lng: 78.5591, fee: 400, rating: 4.6, reviews: 91, timings: "Mon - Sat, 9:00 AM - 8:00 PM", image: null, about: "Dr. Naveen Goud treats common illnesses and lifestyle disorders with a practical, patient-friendly approach.", services: ["Fever & cold care", "Thyroid management", "Lifestyle disease care", "Health check-ups"] },
  { id: 13, name: "Dr. Mangala Gowri", speciality: "gynaecology", gender: "Female", qualification: "MBBS, MS (Obstetrics & Gynaecology), Fellowship in Reproductive Medicine", experience: 14, languages: ["Kannada", "English", "Hindi"], clinic: "Kanakapura Road Clinic", area: "Jayanagar", city: "Bengaluru", address: "Aurobindo Marg, Jayanagar, Bengaluru 560041", lat: 12.925, lng: 77.5938, fee: 700, rating: 4.9, reviews: 176, timings: "Mon - Sat, 10:00 AM - 7:00 PM", image: null, about: "Dr. Mangala Gowri focuses on fertility care and reproductive medicine.", services: ["Fertility consultation", "IUI guidance", "PCOS care", "Antenatal care"] },
  { id: 14, name: "Dr. Prashant Joshi", speciality: "general-physician", gender: "Male", qualification: "MBBS, MD (General Medicine)", experience: 13, languages: ["English", "Kannada", "Hindi"], clinic: "CityCare Clinic", area: "Indiranagar", city: "Bengaluru", address: "100 Feet Road, Indiranagar, Bengaluru 560038", lat: 12.9784, lng: 77.6408, fee: 600, rating: 4.7, reviews: 102, timings: "Mon - Sat, 9:00 AM - 7:00 PM", image: null, about: "Dr. Prashant Joshi provides primary care for adults, including chronic disease management.", services: ["General consultation", "Diabetes care", "BP management", "Health check-ups"] },
  { id: 15, name: "Dr. Divya Nair", speciality: "dermatology", gender: "Female", qualification: "MBBS, MD (Dermatology)", experience: 8, languages: ["English", "Malayalam", "Kannada"], clinic: "SkinFirst Clinic", area: "Whitefield", city: "Bengaluru", address: "ITPL Main Road, Whitefield, Bengaluru 560066", lat: 12.9698, lng: 77.75, fee: 650, rating: 4.6, reviews: 69, timings: "Mon - Sat, 11:00 AM - 8:00 PM", image: null, about: "Dr. Divya Nair offers medical and cosmetic dermatology services.", services: ["Acne care", "Hair treatment", "Skin allergy care", "Laser consultation"] },
  { id: 16, name: "Dr. Srinivas Rao", speciality: "cardiology", gender: "Male", qualification: "MBBS, MD, DM (Cardiology)", experience: 17, languages: ["English", "Telugu"], clinic: "Heartline Clinic", area: "Benz Circle", city: "Vijayawada", address: "Benz Circle, Vijayawada 520010", lat: 16.5062, lng: 80.648, fee: 700, rating: 4.8, reviews: 118, timings: "Mon - Sat, 10:00 AM - 6:00 PM", image: null, about: "Dr. Srinivas Rao provides heart care including angina, arrhythmia and preventive cardiology.", services: ["ECG & Echo", "Heart check-up", "BP management", "Cardiac risk assessment"] }
];


const youtubeSearch = (doctorName, topic) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${doctorName} ${topic}`
  )}`;

const profileTopics = {
  1: {
    expertise: ["General health and preventive care", "Diabetes and blood pressure management", "Fever and infection care", "Lifestyle and wellness guidance"],
    blogs: ["Everyday preventive health checks", "Understanding blood pressure", "Managing diabetes through healthy habits"],
  },
  2: {
    expertise: ["Preventive cardiology", "Hypertension and cholesterol management", "Heart failure care", "Cardiac rehabilitation"],
    blogs: ["Heart health and prevention", "Understanding blood pressure and cholesterol", "When should you get a heart check-up?"],
  },
  3: {
    expertise: ["Acne and pigmentation care", "Hair and scalp conditions", "Eczema and skin allergies", "Medical dermatology"],
    blogs: ["Daily skincare basics", "Understanding acne and pigmentation", "Hair and scalp care"],
  },
  4: {
    expertise: ["Joint pain and arthritis", "Sports injury care", "Fracture management", "Orthopaedic rehabilitation"],
    blogs: ["Joint health and mobility", "Preventing common sports injuries", "When to seek care for joint pain"],
  },
  5: {
    expertise: ["Antenatal and pregnancy care", "PCOS management", "Fertility guidance", "Women's wellness"],
    blogs: ["Pregnancy care essentials", "Understanding PCOS", "Women's preventive health"],
  },
  6: {
    expertise: ["Migraine and headache care", "Epilepsy management", "Stroke recovery", "Nerve-related disorders"],
    blogs: ["Understanding migraine triggers", "Epilepsy awareness", "Recognising stroke warning signs"],
  },
  7: {
    expertise: ["Newborn and infant care", "Child vaccination", "Growth and development monitoring", "Child nutrition"],
    blogs: ["Childhood vaccination basics", "Healthy growth in children", "Nutrition for growing children"],
  },
  8: {
    expertise: ["Sinus and nasal conditions", "Hearing assessment", "Throat infections", "Tonsil conditions"],
    blogs: ["Understanding sinus problems", "Hearing health basics", "Common throat conditions"],
  },
  9: {
    expertise: ["Comprehensive eye examinations", "Dry eye care", "Cataract screening", "Vision care"],
    blogs: ["Protecting your eyesight", "Understanding dry eye", "Routine eye examination guide"],
  },
  10: {
    expertise: ["General and cosmetic dentistry", "Root canal treatment", "Oral surgery", "Preventive dental care"],
    blogs: ["Daily oral hygiene habits", "Understanding root canal treatment", "Preventive dental check-ups"],
  },
  11: {
    expertise: ["Pregnancy and antenatal care", "Menstrual health", "Menopause care", "Women's wellness"],
    blogs: ["Pregnancy health guidance", "Understanding menstrual disorders", "Health during menopause"],
  },
  12: {
    expertise: ["Fever and common illness care", "Thyroid management", "Lifestyle disease care", "Preventive health check-ups"],
    blogs: ["Managing common seasonal illnesses", "Understanding thyroid health", "Building healthy lifestyle habits"],
  },
  13: {
    expertise: ["Fertility consultation", "Reproductive medicine", "PCOS care", "Antenatal care"],
    blogs: ["Understanding fertility health", "PCOS and reproductive wellness", "Preparing for pregnancy"],
  },
  14: {
    expertise: ["Primary care for adults", "Diabetes management", "Blood pressure management", "Preventive health check-ups"],
    blogs: ["Managing chronic health conditions", "Diabetes care essentials", "The importance of regular check-ups"],
  },
  15: {
    expertise: ["Medical dermatology", "Acne and hair care", "Skin allergy management", "Cosmetic dermatology consultation"],
    blogs: ["Everyday skin health", "Hair fall: common causes", "Understanding skin allergies"],
  },
  16: {
    expertise: ["Preventive cardiology", "Angina and heart care", "Arrhythmia care", "Cardiac risk assessment"],
    blogs: ["Understanding heart health", "Common heart rhythm concerns", "Reducing cardiac risk factors"],
  },
};

export function getDoctorProfileContent(doctor) {
  const content = profileTopics[doctor.id] || {
    expertise: doctor.services || [],
    blogs: [
      `Understanding ${doctor.speciality} care`,
      `When to consult a ${doctor.speciality} specialist`,
      `Preventive health guidance`,
    ],
  };

  const doctorName = doctor.name;
  const speciality = doctor.speciality.replaceAll("-", " ");

  return {
    expertise: content.expertise,
    blogs: content.blogs,

    research: [
      "Research publications and academic contributions can be added here after verification.",
      "Conference presentations and clinical research details can be added here.",
    ],

    certifications: [
      doctor.qualification,
      "Additional certifications and professional memberships: update with verified details.",
    ],

    videos: [
      {
        id: "doctor-video-1",
        title: `${doctorName} – ${speciality} health guidance`,
        description: "Explore educational videos and health guidance related to this speciality.",
        url: youtubeSearch(doctorName, `${speciality} health guidance`),
        type: "Doctor video",
      },
      {
        id: "doctor-video-2",
        title: `${doctorName} – Common health questions`,
        description: "Search for doctor-led explanations of common patient questions.",
        url: youtubeSearch(doctorName, "patient education common questions"),
        type: "Doctor video",
      },
      {
        id: "doctor-video-3",
        title: `${doctorName} – Preventive care`,
        description: "Explore preventive care and wellness topics.",
        url: youtubeSearch(doctorName, "preventive care"),
        type: "Doctor video",
      },
    ],

    blogVideos: content.blogs.map((topic, index) => ({
      id: `doctor-blog-${index + 1}`,
      title: topic,
      description: `Health information and educational content related to ${topic.toLowerCase()}.`,
      url: youtubeSearch(doctorName, topic),
      type: "Doctor blog",
    })),

    testimonials: [
      {
        id: "patient-story-1",
        title: `Patient experiences – ${doctorName}`,
        description: "Find patient experience videos associated with this doctor.",
        url: youtubeSearch(doctorName, "patient experience testimonial"),
        type: "Patient story",
      },
      {
        id: "patient-story-2",
        title: `${speciality} patient experiences`,
        description: "Explore patient stories related to this speciality.",
        url: youtubeSearch(doctorName, `${speciality} patient review`),
        type: "Patient story",
      },
      {
        id: "patient-story-3",
        title: `Patient feedback for ${doctorName}`,
        description: "Search for patient feedback and testimonials.",
        url: youtubeSearch(doctorName, "patient feedback"),
        type: "Patient story",
      },
    ],
  };
}