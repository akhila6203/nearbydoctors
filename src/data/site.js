export const site = {
  name: "NearBy Doctors",
  phone: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
  whatsapp: "919876543210", // country code + number, no + or spaces
  whatsappHref: "https://wa.me/919876543210?text=Hello%20NearBy%20Doctors%2C%20I%20need%20help%20with%20an%20appointment.",
  email: "support@nearbydoctors.com",
  address: "Plot No. 36, Badangpet, Hyderabad, Telangana 500058",
  hours: "Mon - Sat: 9:00 AM - 8:00 PM",

  // Platform fee shown on every registered doctor's card (Doctors page)
  platformFee: {
    price: 99,
    mrp: 299,
    note: "For Pre-Estimate of Treatment Cost",
  },
};

export const mainLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Specialities", to: "/specialities", dropdown: "specialities" },
  { label: "Find a Doctor", to: "/doctors" },
  { label: "Second Opinion", to: "/second-opinion" },
   { label: "Request a Quote", to: "/request-quote" },
  { label: "Resources", to: "/blogs", dropdown: "resources" },
  { label: "Contact", to: "/contact" }
];

export const resourceLinks = [
  { label: "Blogs", to: "/blogs" },
  // { label: "Careers", to: "/careers" }
];




// export const site = {
//   name: "NearBy Doctors",
//   phone: "+91 98765 43210",
//   phoneHref: "tel:+919876543210",
//   whatsapp: "919876543210", // country code + number, no + or spaces
//   whatsappHref: "https://wa.me/919876543210?text=Hello%20NearBy%20Doctors%2C%20I%20need%20help%20with%20an%20appointment.",
//   email: "support@nearbydoctors.com",
//   address: "Plot No. 36, Badangpet, Hyderabad, Telangana 500058",
//   hours: "Mon - Sat: 9:00 AM - 8:00 PM"
// };

// export const mainLinks = [
//   { label: "Home", to: "/" },
//   { label: "About", to: "/about" },
//   { label: "Specialities", to: "/specialities", dropdown: "specialities" },
//   { label: "Find a Doctor", to: "/doctors" },
//   { label: "Second Opinion", to: "/second-opinion" },
//   { label: "Resources", to: "/blogs", dropdown: "resources" },
//   { label: "Contact", to: "/contact" }
// ];

// export const resourceLinks = [
//   { label: "Blogs", to: "/blogs" },
//   // { label: "Careers", to: "/careers" }
// ];



