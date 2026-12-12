const image = (id) =>
  `https://images.unsplash.com/${id}?w=900&auto=format&fit=crop&q=80`;



const blogData = [
  // GENERAL PHYSICIAN
  {
    speciality: "general-physician",
    category: "General Physician",
    images: [
  "photo-1576091160550-2173dba999ef",
  "photo-1559757175-0eb30cd8c063",
  "photo-1579684385127-1ef15d508118",
],

    blogs: [
      {
        title: "Everyday Preventive Health Checks",
        summary: "Regular health checks can help identify common health concerns early and support better long-term health.",
        content: [
          "Preventive health checks are an important part of maintaining overall wellness. They help monitor important health indicators such as blood pressure, blood sugar, cholesterol levels and body weight. The tests recommended may vary depending on age, family history and existing health conditions.",
          "A general physician can help decide which screenings are appropriate. Keeping a record of previous reports, current medicines and family medical history can make these consultations more useful.",
          "Do not wait until symptoms become severe before seeking medical advice. Regular consultations can help you understand your health status and take timely steps when needed."
        ],
      },
      {
        title: "Understanding Blood Pressure and Its Effects",
        summary: "Learn about blood pressure readings, common risk factors and practical ways to support healthy blood pressure.",
        content: [
          "Blood pressure measures the force of blood against the walls of the arteries. Readings are recorded using two numbers: systolic pressure and diastolic pressure. Consistently high readings may increase the risk of heart, kidney and blood vessel problems.",
          "Factors such as high salt intake, inactivity, smoking, stress, family history and certain medical conditions can influence blood pressure. A healthcare professional may recommend regular monitoring and lifestyle changes based on individual readings.",
          "A single reading may not provide a complete picture. Follow the measurement instructions given by your healthcare professional and attend follow-up appointments as advised."
        ],
      },
      {
        title: "Managing Diabetes Through Healthy Habits",
        summary: "Daily food choices, physical activity, medication adherence and monitoring all contribute to diabetes management.",
        content: [
          "Diabetes affects how the body regulates blood glucose. Managing it involves understanding personal glucose targets and following a care plan developed with a healthcare professional.",
          "Balanced meals, suitable physical activity, adequate sleep and regular monitoring can support diabetes care. Medication should be taken as prescribed, and changes should not be made without discussing them with the treating clinician.",
          "Routine reviews help assess glucose control and monitor eye, kidney, nerve and cardiovascular health. Seek medical advice if glucose readings remain outside your recommended range."
        ],
      },
    ],
  },

  // CARDIOLOGY
  {
    speciality: "cardiology",
    category: "Cardiology",
    images: [
  "photo-1505751172876-fa1923c5c528",
  "photo-1576091160399-112ba8d25d1d",
  "",
],
    blogs: [
      {
        title: "Heart Health and Prevention",
        summary: "Understand everyday habits that can help reduce cardiovascular risk and support a healthier heart.",
        content: [
          "Heart health is influenced by several factors, including blood pressure, cholesterol, blood glucose, smoking, physical activity and family history. Understanding these factors can help people make informed decisions about cardiovascular prevention.",
          "A heart-friendly routine may include balanced meals, regular activity suited to individual ability, avoiding tobacco, maintaining a healthy weight and attending recommended health checks. A cardiologist can assess personal risk and suggest appropriate tests when needed.",
          "Chest discomfort, breathlessness, fainting or unusual sweating should not be ignored. Sudden or severe symptoms require urgent medical attention."
        ],
      },
      {
        title: "Understanding Cholesterol and Heart Risk",
        summary: "Learn what cholesterol readings mean and why monitoring them matters for cardiovascular health.",
        content: [
          "Cholesterol is a fatty substance that the body needs, but an unhealthy balance of blood lipids can contribute to plaque formation in arteries. A lipid profile commonly measures total cholesterol, LDL cholesterol, HDL cholesterol and triglycerides.",
          "The significance of a result depends on a person's overall cardiovascular risk, including age, blood pressure, diabetes, smoking and medical history. A healthcare professional can explain the results and whether lifestyle measures or medication may be appropriate.",
          "Avoid interpreting cholesterol values in isolation. Follow-up testing and an individual care plan help track progress over time."
        ],
      },
      {
        title: "When Should You Get a Heart Check-up?",
        summary: "Know when a heart assessment may be useful and what information to discuss during a consultation.",
        content: [
          "A heart check-up may be recommended based on symptoms, age, family history or risk factors such as diabetes, high blood pressure and high cholesterol. It can also be useful when a person has concerns about exercise tolerance or recurring chest discomfort.",
          "Depending on the clinical assessment, a cardiologist may recommend tests such as an ECG, echocardiogram or other investigations. Not every person needs every test; the choice depends on the symptoms and examination findings.",
          "Seek urgent help for sudden chest pain, severe breathing difficulty, collapse or symptoms that may indicate a heart attack. Do not delay emergency assessment."
        ],
      },
    ],
  },

  // DERMATOLOGY
  {
    speciality: "dermatology",
    category: "Dermatology",
   images: [
  "photo-1616394584738-fc6e612e71b9",
  "photo-1579684385127-1ef15d508118",
  "photo-1576091160550-2173dba999ef",
],
    blogs: [
      {
        title: "Daily Skincare Basics for Healthy Skin",
        summary: "A simple skincare routine can support the skin barrier and help manage everyday skin concerns.",
        content: [
          "A basic skincare routine usually focuses on gentle cleansing, moisturising and sun protection. The right products depend on skin type, sensitivity, age and any existing skin condition.",
          "Avoid introducing several new products at once, as this can make it difficult to identify the cause of irritation. Fragrance-free products may be helpful for people with sensitive skin, but individual needs differ.",
          "Persistent itching, redness, rashes or changes in the skin should be assessed by a dermatologist rather than treated repeatedly with unverified products."
        ],
      },
      {
        title: "Understanding Acne and Pigmentation",
        summary: "Explore common causes of acne and dark spots, and learn why treatment should match the underlying condition.",
        content: [
          "Acne develops when hair follicles become blocked with oil and dead skin cells. Hormonal changes, genetics and certain products may contribute. Picking or squeezing spots can increase inflammation and the risk of scarring.",
          "Pigmentation can develop after inflammation, sun exposure or hormonal changes. Acne marks and other forms of pigmentation may look similar but can require different approaches. A dermatologist can identify the likely cause and discuss suitable treatment.",
          "Use sun protection as advised and avoid harsh home remedies. If acne is painful, persistent or leaving scars, seek professional assessment."
        ],
      },
      {
        title: "Hair Fall: Common Causes and Care",
        summary: "Hair shedding may have several causes, including genetics, illness, nutritional factors and hormonal changes.",
        content: [
          "Some daily hair shedding is normal. Noticeable or persistent hair loss can be associated with hereditary patterns, recent illness, stress, nutritional deficiencies, thyroid conditions or certain medicines.",
          "A dermatologist may ask about the duration of hair fall, family history, diet, recent health changes and scalp symptoms. Examination and selected tests may help identify the cause.",
          "Avoid starting supplements or strong hair treatments without understanding the reason for hair loss. Early assessment can help identify conditions that may benefit from treatment."
        ],
      },
    ],
  },

  // ORTHOPAEDICS
  {
    speciality: "orthopaedics",
    category: "Orthopaedics",
   images: [
  // "photo-1584595220892-7e4f8a9f6a8a",
  "photo-1559757175-0eb30cd8c063",
  "photo-1505751172876-fa1923c5c528",
],
    blogs: [
      {
        title: "Joint Health and Everyday Mobility",
        summary: "Learn how movement, strength and appropriate medical care can support joint function.",
        content: [
          "Joints allow the body to move and perform everyday activities. Age, previous injuries, repetitive strain and certain medical conditions can affect joint comfort and mobility.",
          "Low-impact activity, muscle-strengthening exercises and maintaining a suitable body weight may support joint function. The right exercise plan depends on the joint involved and the person's health status.",
          "Persistent swelling, stiffness, pain or reduced movement should be assessed. An orthopaedic specialist can help determine whether imaging, physiotherapy or other treatment is appropriate."
        ],
      },
      {
        title: "Preventing Common Sports Injuries",
        summary: "Preparation, suitable equipment and gradual training can help reduce the risk of sports-related injuries.",
        content: [
          "Sports injuries may affect muscles, ligaments, tendons, bones and joints. Sudden increases in training intensity, poor technique, fatigue and inadequate recovery can contribute to injury.",
          "A gradual warm-up, appropriate footwear, sport-specific conditioning and rest between demanding sessions can help reduce avoidable strain. Training should be increased progressively rather than suddenly.",
          "Severe pain, major swelling, visible deformity or inability to bear weight needs prompt medical assessment. Returning to sport should be guided by recovery and professional advice."
        ],
      },
      {
        title: "When to Seek Medical Care for Joint Pain",
        summary: "Understand which joint symptoms need assessment and what details can help during an orthopaedic consultation.",
        content: [
          "Joint pain can result from overuse, injury, inflammation or degenerative changes. The location, duration, severity and pattern of pain can provide useful clues about its cause.",
          "Before a consultation, note when the pain began, whether it follows activity, whether swelling is present and how it affects daily movement. A clinician may recommend an examination and selected investigations.",
          "A hot, red and severely painful joint, especially with fever, requires urgent medical attention. Do not ignore sudden loss of movement or pain after a significant injury."
        ],
      },
    ],
  },

  // GYNAECOLOGY
  {
    speciality: "gynaecology",
    category: "Gynaecology",
    images: [
  "photo-1579684385127-1ef15d508118",
  "photo-1516627145497-ae6968895b74",
  "photo-1576091160550-2173dba999ef",
],
    blogs: [
      {
        title: "Pregnancy Care Essentials",
        summary: "Antenatal visits help monitor the health of the pregnant person and the developing baby.",
        content: [
          "Antenatal care includes regular consultations, recommended screening, nutrition guidance and monitoring throughout pregnancy. The schedule may vary according to the stage of pregnancy and individual health needs.",
          "During visits, discuss medicines, supplements, existing conditions and any new symptoms. Your clinician can explain which tests and vaccinations are recommended and when they should be completed.",
          "Bleeding, severe abdominal pain, severe headache, vision changes or reduced fetal movement at a stage when movements are normally felt should be discussed urgently with a healthcare professional."
        ],
      },
      {
        title: "Understanding PCOS and Its Symptoms",
        summary: "PCOS can affect menstrual cycles, skin, hair growth and metabolic health, with symptoms varying between individuals.",
        content: [
          "Polycystic ovary syndrome is a hormonal condition that may be associated with irregular periods, acne, increased facial or body hair and difficulties with ovulation. Not everyone experiences the same symptoms.",
          "Assessment may include a discussion of menstrual history, symptoms, examination and selected blood tests or ultrasound where appropriate. Treatment depends on the person's concerns and reproductive plans.",
          "Healthy lifestyle measures may support metabolic health, while medication may be considered for specific symptoms. A gynaecologist can help develop an individual management plan."
        ],
      },
      {
        title: "Women's Preventive Health and Screening",
        summary: "Routine preventive care can help women understand screening recommendations and address health concerns early.",
        content: [
          "Preventive women's healthcare may include discussions about menstrual health, contraception, reproductive planning, cervical screening and breast health. Recommendations depend on age, personal history and local clinical guidance.",
          "Keep track of changes in menstrual patterns, unusual bleeding, persistent pelvic discomfort or other symptoms. Sharing these details helps a clinician decide whether further assessment is needed.",
          "Screening schedules are not identical for everyone. Discuss the benefits, timing and suitability of recommended tests with a qualified healthcare professional."
        ],
      },
    ],
  },

  // NEUROLOGY
  {
    speciality: "neurology",
    category: "Neurology",
    images: [
  "photo-1559757175-0eb30cd8c063",
  // "photo-1580281658628-9c7e5b2b7b3f",
  "photo-1576091160399-112ba8d25d1d",
],
    blogs: [
      {
        title: "Understanding Migraine Triggers",
        summary: "Migraine patterns differ between people, and identifying possible triggers can support better symptom management.",
        content: [
          "Migraine is a neurological condition that can cause recurring headache episodes, sometimes accompanied by nausea and sensitivity to light or sound. Some people experience warning symptoms before the headache begins.",
          "Possible triggers include disrupted sleep, skipped meals, dehydration, stress and hormonal changes, although triggers vary. Keeping a headache diary may help identify patterns and provide useful information during a consultation.",
          "Frequent, changing or disabling headaches deserve medical assessment. A clinician can discuss acute treatment, preventive options and whether further investigation is needed."
        ],
      },
      {
        title: "Epilepsy Awareness and Seizure Care",
        summary: "Understanding seizures and knowing how to respond can help improve safety for people living with epilepsy.",
        content: [
          "Epilepsy is a neurological condition involving a tendency to experience recurrent seizures. Seizures can look different: some involve body movements, while others may cause brief changes in awareness or behaviour.",
          "During a seizure, protect the person from nearby hazards, cushion their head if possible and time the event. Do not restrain their movements or place anything in their mouth. When movements stop, place them on their side if possible and stay with them.",
          "Seek emergency help if a seizure lasts five minutes or longer, another seizure begins before recovery, breathing is difficult or the person is injured. Follow the seizure plan provided by their healthcare team."
        ],
      },
      {
        title: "Recognising Stroke Warning Signs",
        summary: "Knowing common stroke warning signs and acting quickly can make an important difference.",
        content: [
          "A stroke occurs when blood flow to part of the brain is interrupted or bleeding occurs in the brain. Warning signs can include sudden facial drooping, weakness in an arm or leg, speech difficulty, vision changes, loss of balance or a sudden severe headache.",
          "The FAST approach can help identify common signs: Face drooping, Arm weakness and Speech difficulty mean it is Time to seek emergency help. Note when the symptoms were first noticed if possible.",
          "Do not wait for symptoms to improve or attempt to drive the person yourself if emergency services are available. Immediate medical assessment is essential."
        ],
      },
    ],
  },

  // PAEDIATRICS
  {
    speciality: "paediatrics",
    category: "Paediatrics",
    images: [
  "photo-1516627145497-ae6968895b74",
  "photo-1579684385127-1ef15d508118",
  "photo-1616394584738-fc6e612e71b9",
],
    blogs: [
      {
        title: "Childhood Vaccination Basics",
        summary: "Vaccination helps protect children from several serious infectious diseases at different stages of growth.",
        content: [
          "Vaccines train the immune system to recognise and respond to specific infections. Childhood immunisation schedules are designed to provide protection at recommended ages.",
          "Parents can keep an updated vaccination record and discuss missed doses, travel-related vaccines or concerns about side effects with their paediatrician. The recommended schedule may vary by country and individual circumstances.",
          "Mild reactions such as temporary soreness or fever can occur after some vaccines. Ask a healthcare professional about symptoms that need medical attention."
        ],
      },
      {
        title: "Healthy Growth and Development in Children",
        summary: "Monitoring growth, development and everyday behaviour helps identify when a child may need additional support.",
        content: [
          "Children grow and develop at different rates. Paediatric visits may include measuring height and weight, reviewing nutrition and sleep, and discussing language, movement, learning and social development.",
          "Parents can share observations about milestones, school participation, hearing, vision and behaviour. A clinician can help determine whether development is progressing as expected or whether further evaluation may be useful.",
          "If a child loses a skill they previously had or there are persistent developmental concerns, arrange a professional assessment rather than waiting for the next routine visit."
        ],
      },
      {
        title: "Nutrition for Growing Children",
        summary: "Balanced meals and healthy eating routines support children's growth, learning and everyday activity.",
        content: [
          "Children need a variety of foods to support growth and development. Meals can include vegetables, fruits, grains, protein-rich foods and suitable sources of calcium and iron.",
          "Appetite changes are common as children grow. Regular meal routines, age-appropriate portions and offering a variety of foods can help build healthy eating habits. Avoid pressuring children to finish every portion.",
          "If a child has poor growth, persistent feeding difficulties, food restrictions or signs of nutritional deficiency, discuss these concerns with a paediatrician or qualified dietitian."
        ],
      },
    ],
  },

  // ENT
  {
    speciality: "ent",
    category: "ENT",
    images: [
  // "photo-1580281658628-9c7e5b2b7b3f",
  "photo-1505751172876-fa1923c5c528",
  "photo-1576091160550-2173dba999ef",
],
    blogs: [
      {
        title: "Understanding Sinus Problems",
        summary: "Sinus symptoms may be caused by infections, allergies or other conditions affecting the nose and sinuses.",
        content: [
          "Sinus-related symptoms can include nasal blockage, facial pressure, reduced sense of smell and nasal discharge. The duration and pattern of symptoms help clinicians understand whether an infection, allergy or another issue may be involved.",
          "Treatment depends on the cause. An ENT specialist may assess the nose and sinuses and recommend suitable medical treatment or further evaluation when symptoms persist.",
          "Seek medical advice for recurring symptoms, significant facial pain, persistent fever or symptoms that are not improving. Severe swelling around the eyes or changes in vision require urgent assessment."
        ],
      },
      {
        title: "Hearing Health and Early Assessment",
        summary: "Changes in hearing can develop gradually or suddenly, and early evaluation can help identify the cause.",
        content: [
          "Hearing difficulties may be related to earwax, infections, noise exposure, age-related changes or inner-ear conditions. Some people notice difficulty following conversations, frequently increasing device volume or ringing in the ears.",
          "A hearing assessment may include an ear examination and hearing tests. The recommended approach depends on the type and degree of hearing change.",
          "Sudden hearing loss in one or both ears should be assessed urgently. Avoid inserting objects into the ear canal or using unprescribed ear drops."
        ],
      },
      {
        title: "Common Throat Conditions and Their Care",
        summary: "Sore throat, tonsil problems and voice changes can have different causes and may need different treatment.",
        content: [
          "Throat discomfort can be caused by viral infections, bacterial infections, allergies, reflux or irritation. Symptoms such as fever, difficulty swallowing, hoarseness and swollen glands can help guide assessment.",
          "Most sore throats improve with supportive care, but some conditions require specific treatment. An ENT specialist can assess recurring tonsil problems, persistent voice changes or ongoing throat discomfort.",
          "Seek urgent medical help for difficulty breathing, inability to swallow fluids, drooling or rapidly worsening throat swelling."
        ],
      },
    ],
  },

  // OPHTHALMOLOGY
  {
    speciality: "ophthalmology",
    category: "Ophthalmology",
    images: [
  "photo-1576091160399-112ba8d25d1d",
  "photo-1616394584738-fc6e612e71b9",
  // "photo-1580281658628-9c7e5b2b7b3f",
],
    blogs: [
      {
        title: "Simple Habits for Protecting Your Eyesight",
        summary: "Everyday eye care and appropriate examinations can help maintain vision and identify problems early.",
        content: [
          "Eye health can be affected by age, family history, diabetes, prolonged screen use and certain medical conditions. Regular eye examinations can help detect vision changes and some eye diseases before symptoms become obvious.",
          "Take regular breaks during prolonged screen use, use suitable lighting and wear protective eyewear when required. People with diabetes or known eye conditions may need more frequent examinations.",
          "Sudden vision loss, severe eye pain, flashes with a sudden increase in floaters or an eye injury requires urgent assessment."
        ],
      },
      {
        title: "Understanding Dry Eye Symptoms",
        summary: "Dry eye can cause irritation, burning, blurred vision and a gritty sensation, especially during screen use.",
        content: [
          "Dry eye occurs when the eyes do not produce enough tears or when tears evaporate too quickly. Symptoms may include burning, redness, watering, light sensitivity and fluctuating vision.",
          "Screen use, air conditioning, certain medicines, contact lenses and some health conditions can contribute. An ophthalmologist can assess the cause and recommend suitable treatment.",
          "Avoid using medicated eye drops without advice. Persistent pain, marked redness or changes in vision should be checked by an eye specialist."
        ],
      },
      {
        title: "Why Routine Eye Examinations Matter",
        summary: "Eye examinations can assess vision and help detect eye conditions that may not cause early symptoms.",
        content: [
          "A comprehensive eye examination may assess visual clarity, eye pressure and the health of internal and external eye structures. The tests performed depend on age, symptoms and risk factors.",
          "People with diabetes, a family history of certain eye diseases or existing vision problems may need a personalised examination schedule. Children may also need checks to identify vision problems that affect learning.",
          "Do not wait for noticeable vision loss before seeking an examination. Discuss the appropriate frequency of eye checks with an ophthalmologist."
        ],
      },
    ],
  },

  // DENTISTRY
  {
    speciality: "dentist",
    category: "Dentistry",
    images: [
  "photo-1606811971618-4486d14f3f99",
  "photo-1576091160399-112ba8d25d1d",
  // "photo-1580281658628-9c7e5b2b7b3f",
],
    blogs: [
      {
        title: "Daily Oral Hygiene Habits",
        summary: "Brushing, cleaning between teeth and regular dental visits help support healthy teeth and gums.",
        content: [
          "Good oral hygiene helps remove plaque, reduce the risk of tooth decay and support gum health. Brush twice daily with fluoride toothpaste and use a suitable technique recommended by your dentist.",
          "Cleaning between teeth helps remove food particles and plaque from areas a toothbrush may not reach. Limiting frequent sugary snacks and drinks can also reduce the risk of cavities.",
          "Bleeding gums, persistent bad breath, tooth sensitivity or dental pain should be discussed with a dentist. Regular dental reviews help identify problems early."
        ],
      },
      {
        title: "Understanding Root Canal Treatment",
        summary: "Root canal treatment may help preserve a tooth when the inner pulp becomes infected or inflamed.",
        content: [
          "The pulp is the soft tissue inside a tooth containing nerves and blood vessels. Deep decay, cracks or injury can cause inflammation or infection in this area, sometimes leading to pain or swelling.",
          "During root canal treatment, the affected pulp is removed, the internal space is cleaned and sealed, and the tooth is restored. The exact procedure depends on the tooth and the extent of damage.",
          "Persistent toothache, swelling or sensitivity should be assessed by a dentist. Early evaluation can help determine whether the tooth can be preserved and which treatment is suitable."
        ],
      },
      {
        title: "The Importance of Preventive Dental Check-ups",
        summary: "Dental visits can help identify cavities, gum disease and other oral health problems before they become more serious.",
        content: [
          "A dental check-up may include an examination of the teeth, gums, tongue and other oral tissues. Professional cleaning may be recommended depending on plaque build-up and gum health.",
          "The frequency of visits depends on individual risk factors, oral hygiene, previous dental problems and medical history. Your dentist can suggest a suitable follow-up schedule.",
          "Do not ignore mouth ulcers that do not heal, unusual lumps, persistent bleeding or unexplained changes in the mouth. These should be examined by a dental professional."
        ],
      },
    ],
  },
];

// Convert the speciality-based data into the format used by the pages.
// Convert speciality-based data into individual blog records.
export const allBlogs = blogData.flatMap((speciality) =>
  speciality.blogs.map((blog, index) => ({
    ...blog,

    slug: blog.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),

    speciality: speciality.speciality,
    specialityName: speciality.category,
    category: speciality.category,

    // Each blog gets its own image.
    image: image(
      speciality.images?.[index] || speciality.images?.[0]
    ),

    date: "12 Dec 2026",
  }))
);

export const getBlogBySlug = (slug) =>
  allBlogs.find((blog) => blog.slug === slug);

export const getRelatedBlogs = (slug, speciality, limit = 4) =>
  allBlogs
    .filter(
      (blog) =>
        blog.slug !== slug &&
        blog.speciality === speciality
    )
    .slice(0, limit);


// Get speciality-based blogs and assign matching doctors.
export const getDoctorBlogPosts = (doctors = [], limit = 4) => {
  const doctorList = Array.isArray(doctors) ? doctors : [];

  const normalize = (value = "") =>
    String(value)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, "");

  const result = allBlogs.map((blog) => {
    const matchingDoctor = doctorList.find((doctor) => {
      const doctorSpeciality = normalize(
        doctor.specialitySlug || doctor.speciality
      );

      const blogSpeciality = normalize(blog.speciality);
      const blogSpecialityName = normalize(blog.specialityName);

      return (
        doctorSpeciality === blogSpeciality ||
        doctorSpeciality === blogSpecialityName
      );
    });

    return {
      ...blog,
      doctorName: matchingDoctor?.name || "Nearby Doctors Medical Team",
      doctorId: matchingDoctor?.id || null,
    };
  });

  return result.slice(0, limit);
};


// import { getDoctorProfileContent } from "./doctors";
// import { getSpeciality } from "./specialities";

// const imageBySpeciality = {
//   "general-physician": "photo-1576091160550-2173dba999ef",
//   cardiology: "photo-1505751172876-fa1923c5c528",
//   dermatology: "photo-1616394584738-fc6e612e71b9",
//   orthopaedics: "photo-1584595220892-7e4f8a9f6a8a",
//   gynaecology: "photo-1579684385127-1ef15d508118",
//   neurology: "photo-1559757175-0eb30cd8c063",
//   paediatrics: "photo-1516627145497-ae6968895b74",
//   ent: "photo-1580281658628-9c7e5b2b7b3f",
//   ophthalmology: "photo-1576091160399-112ba8d25d1d",
//   dentist: "photo-1606811971618-4486d14f3f99",
// };

// const image = (id) => `https://images.unsplash.com/${id || "photo-1576091160550-2173dba999ef"}?w=900&auto=format&fit=crop&q=80`;
// const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// // Doctor-specific article records. The profile topics provide each doctor's
// // own subjects; each article body is then built from that doctor's profile,
// // services and speciality rather than using a shared generic blog list.
// export function getDoctorBlogPosts(doctors = []) {
//   return doctors.flatMap((doctor) => {
//     const profile = getDoctorProfileContent(doctor);
//     const supplied = Array.isArray(doctor.blogs) ? doctor.blogs : profile.blogs;
//     const topics = supplied.slice(0, 2);
//     const speciality = getSpeciality(doctor.speciality);
//     const specialityLabel = speciality?.name || doctor.speciality.replaceAll("-", " ");
//     const services = (doctor.services || []).slice(0, 3);
//     const doctorAbout = doctor.about || `${doctor.name} provides consultation and care in ${specialityLabel}.`;
//     const doctorImage = doctor.image || image(imageBySpeciality[doctor.speciality]);

//     return topics.map((entry, index) => {
//       const item = typeof entry === "string" ? { title: entry } : entry;
//       const title = item.title || item.name || `${specialityLabel} health guidance`;
//       const slug = item.slug || `doctor-${doctor.id}-${slugify(title)}`;
//       const serviceText = services.length ? services.join(", ") : `${specialityLabel} consultation`;

//       const content = item.content || [
//         `${title} is an important part of ${specialityLabel.toLowerCase()} care. ${doctor.name} explains this topic in the context of the clinical services offered at ${doctor.clinic || "the clinic"}. ${doctorAbout}`,
//         `During a consultation, the doctor may consider a person's symptoms, medical history, current medicines and relevant examination findings. Depending on the concern, care may include ${serviceText.toLowerCase()}. The right approach is individual and should be discussed directly with a qualified clinician.`,
//         `If you notice a new, persistent or worsening concern related to ${title.toLowerCase()}, arrange a medical assessment rather than relying on self-diagnosis. Use this article to prepare questions for your appointment with ${doctor.name}; it is educational information and not a personal diagnosis or treatment plan.`,
//       ];

//       return {
//         ...item,
//         slug,
//         title,
//         doctorId: doctor.id,
//         doctorName: doctor.name,
//         speciality: doctor.speciality,
//         specialityName: specialityLabel,
//         category: specialityLabel,
//         date: item.date || "04 Dec 2026",
//         image: item.image || doctorImage,
//         summary: item.summary || `${doctor.name} shares speciality-focused guidance about ${title.toLowerCase()}, based on their clinical services and experience.`,
//         content,
//       };
//     });
//   });
// }
