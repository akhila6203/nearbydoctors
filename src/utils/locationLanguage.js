/**
 * Location -> website language.
 * Works from the location label (it already contains city / state names), so no extra API is needed.
 * Add more cities / states here whenever you want.
 * Only languages listed in LanguageSelector.jsx are used. If nothing matches, English is used.
 */
const RULES = [
  {
    code: "te",
    words: [
      "telangana", "hyderabad", "secunderabad", "warangal", "karimnagar", "nizamabad", "khammam",
      "andhra pradesh", "andhra", "vijayawada", "visakhapatnam", "guntur", "tirupati", "nellore",
      "kurnool", "rajahmundry", "amaravati",
    ],
  },
  { code: "kn", words: ["karnataka", "bengaluru", "bangalore", "mysuru", "mysore", "mangaluru", "hubballi", "belagavi"] },
  { code: "ta", words: ["tamil nadu", "chennai", "coimbatore", "madurai", "tiruchirappalli", "salem", "tirunelveli"] },
  { code: "ml", words: ["kerala", "kochi", "thiruvananthapuram", "kozhikode", "thrissur"] },
  { code: "mr", words: ["maharashtra", "mumbai", "pune", "nagpur", "nashik", "thane"] },
  { code: "bn", words: ["west bengal", "kolkata", "howrah", "siliguri"] },
  {
    code: "hi",
    words: [
      "delhi", "uttar pradesh", "lucknow", "noida", "rajasthan", "jaipur", "madhya pradesh", "bhopal",
      "indore", "bihar", "patna", "haryana", "gurugram", "gurgaon", "chandigarh", "uttarakhand",
      "dehradun", "jharkhand", "ranchi", "chhattisgarh", "raipur", "himachal",
    ],
  },
];

const escape = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const COMPILED = RULES.map((rule) => ({
  code: rule.code,
  tests: rule.words.map((word) => new RegExp(`\\b${escape(word)}\\b`)),
}));

// places outside India (e.g. Hyderabad, Pakistan) must stay English
const FOREIGN = /\b(pakistan|sindh|bangladesh|nepal|sri lanka|united states|usa|united kingdom|canada|australia|uae|emirates)\b/;

export function languageForLocation(label = "") {
  const text = String(label).toLowerCase();
  if (FOREIGN.test(text)) return "en";
  const rule = COMPILED.find((item) => item.tests.some((test) => test.test(text)));
  return rule ? rule.code : "en";
}