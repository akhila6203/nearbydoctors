/**
 * Second Opinion services (structure inspired by secondopinions.com/our-services).
 * - Add / remove / edit any service below. Each one automatically gets a card, a details page
 *   (/second-opinion/<slug>) and shows up in the "view all" page and in the request form.
 * - `price` is only a "from" price shown on the card. Replace with your real prices (or set price: 0 to hide it).
 *
 * item(slug, name, icon, shortText, "cover 1|cover 2|cover 3|cover 4")
 * icon = heart | brain | bone | eye | baby | scan | microscope | syringe | scissors | activity | droplets | pill | ear | smile | stethoscope
 */
const PRICE = { medical: 999, surgical: 1499, tests: 499 };

const make = (group) => (slug, name, icon, text, covers, price) => ({
  slug,
  name,
  icon,
  text,
  covers: covers.split("|"),
  price: price ?? PRICE[group],
  group,
});

const m = make("medical");
const s = make("surgical");
const t = make("tests");

export const medicalSpecialities = [
  m("cardiology", "Cardiology", "heart", "Heart and circulation conditions, ECG, echo reports and treatment advice.", "Chest pain & blood pressure|Heart failure & rhythm problems|Angiogram / stent advice|Cholesterol & prevention", 1299),
  m("neurology", "Neurology", "brain", "Opinion on brain, spine and nerve conditions, migraine, epilepsy and stroke recovery.", "Migraine & headaches|Epilepsy & seizures|Stroke follow-up|Nerve & spine disorders", 1299),
  m("oncology", "Oncology", "microscope", "Independent review of your cancer diagnosis, reports and treatment plan.", "Diagnosis confirmation|Chemotherapy / radiation plan|Targeted & immunotherapy options|Follow-up and surveillance", 1499),
  m("orthopaedics", "Orthopaedics", "bone", "Bone, joint and spine problems, including whether surgery is really needed.", "Knee & hip pain|Back & neck pain|Fractures & ligament injuries|Arthritis management", 1299),
  m("allergy-immunology", "Allergy & Immunology", "shield", "Allergies, asthma triggers and immune related conditions.", "Food & drug allergies|Allergic rhinitis|Skin allergies & hives|Immune disorders"),
  m("dermatology", "Dermatology", "smile", "Skin, hair and nail conditions with a second look at your treatment plan.", "Acne & pigmentation|Eczema & psoriasis|Hair fall|Fungal & skin infections"),
  m("endocrinology", "Endocrinology", "droplets", "Thyroid, hormone and metabolic disorders.", "Thyroid disorders|PCOS & hormones|Growth problems|Adrenal & pituitary issues"),
  m("diabetology", "Diabetology", "droplets", "Diabetes control, insulin plans and complication screening.", "Type 1 & type 2 diabetes|Insulin & medicine review|Diabetic foot & eye care|Blood sugar reports"),
  m("gastroenterology", "Gastroenterology", "activity", "Digestive system, stomach, intestine and liver conditions.", "Acidity, ulcers & GERD|IBS & colitis|Liver & gallbladder|Endoscopy reports"),
  m("hepatology", "Hepatology", "activity", "Liver disease, fatty liver and hepatitis management.", "Fatty liver|Hepatitis B / C|Cirrhosis|Liver function reports"),
  m("nephrology", "Nephrology", "droplets", "Kidney related conditions, dialysis and kidney stone advice.", "Kidney function decline|Dialysis planning|Kidney stones|Blood pressure & kidneys"),
  m("pulmonology", "Pulmonology", "activity", "Lung and breathing conditions, asthma, COPD and chest reports.", "Asthma & COPD|Persistent cough|Chest X-ray & CT review|Sleep apnoea"),
  m("paediatrics", "Paediatrics", "baby", "Thorough review of your child's health concerns.", "Growth & development|Recurrent infections|Child allergies|Vaccination questions", 799),
  m("neonatology", "Neonatology", "baby", "Newborn and premature baby care questions.", "Premature babies|Newborn jaundice|Feeding problems|NICU reports", 799),
  m("psychiatry", "Psychiatry", "brain", "Mental health evaluation and treatment review.", "Anxiety & depression|Sleep problems|Bipolar & other disorders|Medicine review"),
  m("rheumatology", "Rheumatology", "bone", "Joint, muscle and autoimmune conditions.", "Rheumatoid arthritis|Lupus|Gout|Chronic joint pain"),
  m("haematology", "Haematology", "droplets", "Blood disorders and blood report review.", "Anaemia|Clotting disorders|Thalassaemia|Abnormal blood counts"),
  m("infectious-disease", "Infectious Disease", "microscope", "Infections caused by bacteria, viruses, fungi and parasites.", "Fever of unknown cause|TB & typhoid|HIV & hepatitis|Antibiotic advice", 899),
  m("general-physician", "Internal Medicine", "stethoscope", "Adult health and chronic illnesses that need a fresh perspective.", "Diabetes & BP together|Unexplained symptoms|Chronic illness review|Report interpretation", 699),
  m("geriatrics", "Geriatrics", "stethoscope", "Health problems of older adults, many medicines and falls.", "Memory problems|Falls & weakness|Many-medicine review|Chronic conditions in elders", 799),
  m("podiatry", "Podiatry", "bone", "Foot, ankle and related disorders.", "Heel pain|Diabetic foot|Flat feet|Ankle problems", 799),
  m("sleep-medicine", "Sleep Medicine", "brain", "Insomnia, snoring and sleep apnoea.", "Insomnia|Sleep apnoea|Snoring|Sleep study reports"),
  m("pain-management", "Pain Management", "pill", "Long lasting pain and non-surgical treatment options.", "Back pain|Nerve pain|Migraine pain|Injection / procedure advice"),
  m("dentistry", "Dentistry", "smile", "Dental and oral health treatment plans.", "Root canal|Implants & dentures|Braces|Gum disease", 599),
  m("nutrition-dietetics", "Nutrition & Dietetics", "pill", "Diet planning for weight, diabetes and other conditions.", "Weight management|Diabetes diet|Kidney / heart diet|Child nutrition", 499),
  m("physiotherapy", "Physiotherapy & Rehab", "bone", "Rehabilitation plans after injury, surgery or stroke.", "Post-surgery rehab|Sports injuries|Neck & back pain|Stroke rehab", 499),
  m("sports-medicine", "Sports Medicine", "bone", "Sports injuries and return-to-play planning.", "Ligament injuries|Muscle & tendon injuries|Return to sport|Injury prevention"),
  m("genetics", "Medical Genetics", "microscope", "Genetic test reports and inherited conditions.", "Genetic test reports|Family history risk|Carrier screening|Rare disorders", 1499),
  m("palliative-care", "Palliative Care", "heart", "Comfort-focused care for serious or long-term illness.", "Symptom control|Pain relief|Care planning|Family guidance"),
  m("fertility-ivf", "Fertility & IVF", "baby", "Fertility evaluation and treatment options.", "Infertility work-up|IVF / IUI planning|Recurrent miscarriage|Hormone reports", 1299),
];

export const surgicalSpecialities = [
  s("orthopaedic-surgery", "Orthopaedic Surgery", "bone", "Surgical options for bone, joint and ligament conditions.", "Knee & hip surgery|Fracture fixation|Ligament repair|Is surgery really needed?", 1799),
  s("cardio-thoracic-surgery", "Cardio-Thoracic Surgery", "heart", "Surgery within the chest, including heart and lungs.", "Bypass (CABG)|Valve surgery|Lung surgery|Aortic conditions", 1999),
  s("neurosurgery", "Neurosurgery", "brain", "Brain, spine and nerve surgery.", "Brain tumour|Spine disc surgery|Head injury|Aneurysm", 1999),
  s("spine-surgery", "Spine Surgery", "bone", "Back and neck surgery recommendations.", "Slip disc|Spinal stenosis|Scoliosis|Fusion surgery", 1799),
  s("general-surgery", "General Surgery", "scissors", "Abdominal and soft tissue surgical conditions.", "Hernia|Appendix & gallbladder|Piles, fissure & fistula|Thyroid & breast lumps"),
  s("laparoscopic-surgery", "Laparoscopic Surgery", "scissors", "Keyhole surgery options and suitability.", "Gallbladder removal|Hernia repair|Appendectomy|Gynae keyhole surgery"),
  s("ent-surgery", "ENT Surgery", "ear", "Ear, nose, throat, head and neck procedures.", "Tonsils & adenoids|Sinus & septum|Ear surgery|Thyroid & neck lumps"),
  s("gynaecology-surgery", "Obstetrics & Gynaecology", "baby", "Women's health, pregnancy and gynaecological surgery.", "Fibroids & hysterectomy|Ovarian cysts|C-section advice|Endometriosis"),
  s("ophthalmic-surgery", "Ophthalmic Surgery", "eye", "Eye surgery and vision correction options.", "Cataract|Glaucoma|Retina problems|LASIK / vision correction"),
  s("plastic-surgery", "Plastic Surgery", "scissors", "Reconstructive and cosmetic surgery.", "Burn & scar reconstruction|Breast surgery|Cosmetic procedures|Hand & facial reconstruction"),
  s("urological-surgery", "Urology Surgery", "droplets", "Urinary tract and male reproductive surgery.", "Kidney & ureter stones|Prostate enlargement|Urinary incontinence|Varicocele & hernia"),
  s("vascular-surgery", "Vascular Surgery", "heart", "Blood vessel and circulation surgery.", "Varicose veins|Blocked leg arteries|Aneurysm|Diabetic foot circulation", 1699),
  s("joint-replacement", "Joint Replacement", "bone", "Knee, hip and shoulder replacement advice.", "Knee replacement|Hip replacement|Shoulder replacement|Revision surgery", 1799),
  s("paediatric-surgery", "Paediatric Surgery", "baby", "Surgery for infants and children.", "Hernia in children|Undescended testis|Birth defects|Appendix in children", 1299),
  s("surgical-oncology", "Surgical Oncology", "microscope", "Cancer surgery planning and alternatives.", "Breast cancer surgery|Gut cancer surgery|Head & neck cancer|Reconstruction options", 1999),
  s("bariatric-surgery", "Bariatric Surgery", "scissors", "Weight-loss surgery suitability and options.", "Sleeve gastrectomy|Gastric bypass|Revision surgery|Pre-surgery work-up", 1699),
  s("maxillofacial-surgery", "Dental & Maxillofacial Surgery", "smile", "Jaw, face and complex dental surgery.", "Jaw fractures|Impacted teeth|Facial deformities|Oral tumours"),
  s("transplant-surgery", "Transplant Surgery", "heart", "Kidney, liver and other transplant evaluation.", "Kidney transplant|Liver transplant|Donor evaluation|Post-transplant care", 1999),
  s("hand-surgery", "Hand & Microsurgery", "bone", "Hand, wrist and nerve repair surgery.", "Carpal tunnel|Tendon repair|Trigger finger|Nerve repair"),
];

export const testSpecialities = [
  t("radiology", "Radiology (X-ray, CT, MRI)", "scan", "Expert review of your X-ray, CT and MRI images for an independent opinion.", "X-ray|CT scan|MRI scan|Reports and images", 599),
  t("ultrasound", "Ultrasound & Doppler", "scan", "Review of ultrasound and Doppler scan reports.", "Abdomen & pelvis|Pregnancy scans|Thyroid & breast|Vascular Doppler"),
  t("cardiac-tests", "Cardiac Tests (ECG, Echo, TMT)", "heart", "Second look at your heart test reports.", "ECG|2D Echo|TMT / stress test|Holter monitoring"),
  t("lab-reports", "Lab & Blood Reports", "droplets", "Plain-language explanation of blood and urine reports.", "Complete blood count|Liver & kidney tests|Thyroid & hormones|Sugar & cholesterol", 399),
  t("pathology-biopsy", "Pathology & Biopsy", "microscope", "Review of biopsy and histopathology slides and reports.", "Biopsy reports|Cytology|Cancer staging|Slide review", 1299),
  t("mammography", "Mammography & Breast Imaging", "scan", "Breast imaging and report review.", "Mammogram|Breast ultrasound|Breast MRI|Biopsy follow-up"),
  t("endoscopy", "Endoscopy & Colonoscopy", "activity", "Review of endoscopy findings and reports.", "Upper GI endoscopy|Colonoscopy|Capsule endoscopy|Biopsy findings"),
  t("pet-nuclear", "PET-CT & Nuclear Medicine", "scan", "Advanced imaging report review.", "PET-CT|Bone scan|Thyroid scan|Cardiac nuclear tests", 1299),
  t("bone-density", "Bone Density (DEXA)", "bone", "Osteoporosis risk and DEXA report review.", "DEXA scan|T-score meaning|Treatment options|Follow-up plan"),
  t("genetic-tests", "Genetic & Molecular Tests", "microscope", "Meaning and next steps for genetic test results.", "Cancer gene panels|Carrier screening|Prenatal tests|Rare disease tests", 1499),
  t("health-checkup", "Full Health Check-up Reports", "stethoscope", "Overall review of your annual health check-up.", "Blood & urine tests|ECG & chest X-ray|Ultrasound abdomen|Lifestyle advice", 499),
  t("allergy-tests", "Allergy & Sleep Study Tests", "shield", "Review of allergy panels and sleep study reports.", "Allergy panel|Skin prick test|Polysomnography|Spirometry"),
];

/** Sections shown on /second-opinion.  `limit` = how many cards show before "View more". */
const bySlug = (slug) => [...medicalSpecialities, ...surgicalSpecialities, ...testSpecialities].find((x) => x.slug === slug);

export const secondOpinionGroups = [
  { id: "popular", title: "Most Popular Services", limit: 4, items: ["radiology", "neurology", "oncology", "orthopaedics"].map(bySlug) },
  { id: "medical", title: "Medical Specialities", limit: 8, items: medicalSpecialities },
  { id: "surgical", title: "Surgical Specialities", limit: 8, items: surgicalSpecialities },
  { id: "tests", title: "Tests & Diagnostics", limit: 4, items: testSpecialities },
];

export const allSecondOpinionServices = [...medicalSpecialities, ...surgicalSpecialities, ...testSpecialities];
export const getSecondOpinionService = (slug) => allSecondOpinionServices.find((x) => x.slug === slug);

export const groupLabels = { medical: "Medical", surgical: "Surgical", tests: "Tests & Diagnostics" };

export const howItWorks = [
  { title: "Choose a service", text: "Pick the speciality, surgery or test that matches your case." },
  { title: "Login & share details", text: "Describe your problem and upload reports, scans or prescriptions." },
  { title: "Specialist reviews", text: "A qualified specialist studies your case and records." },
  { title: "Get your opinion", text: "Receive a clear written opinion or a video discussion." },
];

export const whatToUpload = {
  medical: ["Doctor's prescriptions and discharge summaries", "Blood / urine and other lab reports", "Scans or images (X-ray, CT, MRI, ultrasound)", "A short note on symptoms and medicines you take"],
  surgical: ["The surgeon's advice or surgery estimate", "All scans and images related to the problem", "Recent blood tests and ECG", "Previous surgery or anaesthesia details"],
  tests: ["The full report (PDF or photo)", "Scan images or DICOM files if you have them", "Earlier reports for comparison", "The referring doctor's note"],
};

export const faqs = [
  { q: "Is a second opinion a replacement for my own doctor?", a: "No. It is an independent review to help you decide. Always discuss the opinion with your treating doctor before changing treatment." },
  { q: "What can I upload?", a: "Photos, scans, PDFs and documents. You can upload as many files as you need." },
  { q: "How long does it take to get the opinion?", a: "Most requests are answered within a few working days. Complex cases may take longer." },
];







// // Service groups for the Second Opinion page (structure inspired by secondopinions.com/our-services).
// // Edit names / descriptions freely.
// export const secondOpinionGroups = [
//   {
//     title: "Most Popular Services",
//     items: [
//       { slug: "radiology", name: "Radiology", text: "Expert review of your X-ray, CT and MRI images for a clear, independent second opinion." },
//       { slug: "neurology", name: "Neurology", text: "Opinion on brain, spine and nerve conditions, migraines, epilepsy and stroke recovery." },
//       { slug: "oncology", name: "Oncology", text: "Review of your diagnosis and treatment plan by cancer specialists." },
//       { slug: "orthopaedics", name: "Orthopaedics", text: "Opinion on joint, bone and spine problems, including whether surgery is really needed." },
//     ],
//   },
//   {
//     title: "Medical Specialities",
//     items: [
//       { slug: "cardiology", name: "Cardiology", text: "Heart and circulation conditions, reports, ECG, echo and treatment advice." },
//       { slug: "dermatology", name: "Dermatology", text: "Skin, hair and nail conditions with a second look at your treatment plan." },
//       { slug: "endocrinology", name: "Endocrinology", text: "Diabetes, thyroid and other hormone related disorders." },
//       { slug: "gastroenterology", name: "Gastroenterology", text: "Digestive system, liver and stomach conditions." },
//       { slug: "general-physician", name: "Internal Medicine", text: "Adult health and chronic illnesses that need a fresh perspective." },
//       { slug: "paediatrics", name: "Paediatrics", text: "Thorough review of your child's health concerns." },
//       { slug: "pulmonology", name: "Pulmonology", text: "Lung and breathing conditions, asthma, COPD and chest reports." },
//       { slug: "urology", name: "Urology & Nephrology", text: "Kidney, urinary tract and prostate conditions." },
//     ],
//   },
//   {
//     title: "Surgical Specialities",
//     items: [
//       { slug: "ent", name: "ENT Surgery", text: "Ear, nose, throat, head and neck procedures." },
//       { slug: "general-surgery", name: "General Surgery", text: "Abdominal and soft tissue surgical conditions." },
//       { slug: "gynaecology", name: "Obstetrics & Gynaecology", text: "Women's health, pregnancy and gynaecological surgery." },
//       { slug: "ophthalmology", name: "Ophthalmology", text: "Eye conditions, cataract and vision related surgery." },
//       { slug: "plastic-surgery", name: "Plastic Surgery", text: "Reconstructive and cosmetic surgical procedures." },
//       { slug: "vascular-surgery", name: "Vascular Surgery", text: "Blood vessel and circulation related conditions." },
//     ],
//   },
// ];

// export const allSecondOpinionServices = secondOpinionGroups.flatMap((g) => g.items);

// export const howItWorks = [
//   { title: "Choose a service", text: "Pick the speciality that matches your condition." },
//   { title: "Login & share details", text: "Login, describe your problem and upload your reports." },
//   { title: "Specialist reviews", text: "A qualified specialist reviews your case and records." },
//   { title: "Get your opinion", text: "Receive a clear written opinion or a video discussion." },
// ];
