import { Route, Routes } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import StickyActions from "./components/StickyActions";
import Home from "./pages/Home";
import About from "./pages/About";
import Specialities from "./pages/Specialities";
import Doctors from "./pages/Doctors";
import DoctorDetails from "./pages/DoctorDetails";
import Appointment from "./pages/Appointment";
import SecondOpinion, { SecondOpinionAll, SecondOpinionDetails } from "./pages/SecondOpinion";
import { Terms, Privacy } from "./pages/Legal";
import RequestQuote from "./pages/RequestQuote";
import Profile from "./pages/Profile";
import Blogs from "./pages/Blogs";
import BlogDetails from "./pages/BlogDetails";
import Careers from "./pages/Careers";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

import { AuthProvider } from "./context/AuthContext";
import { LocationProvider } from "./context/LocationContext";
import { QuoteProvider } from "./context/QuoteContext";
import LocationPopup from "./components/LocationPopup";
import AuthPopup from "./components/AuthPopup";

import DoctorPortal from "./pages/DoctorPortal";
import { useLocation } from "react-router-dom";

/** Website header/footer are hidden inside the doctor dashboard */
function SiteOnly({ children }) {
  const { pathname } = useLocation();
  return pathname === "/doctor" || pathname.startsWith("/doctor/") ? null : children;
}

export default function App() {
  return (
    <AuthProvider>
      <LocationProvider>
       <QuoteProvider>
        {/* pb-[64px] keeps the footer clear of the mobile bottom bar */}
        <div className="flex min-h-screen flex-col bg-white pb-[64px] md:pb-0">
          <ScrollToTop />

          <SiteOnly><Header /></SiteOnly>

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/specialities" element={<Specialities />} />
              <Route path="/doctors" element={<Doctors />} />
              <Route path="/doctors/:id" element={<DoctorDetails />} />
              <Route path="/appointment" element={<Appointment />} />
              <Route path="/second-opinion" element={<SecondOpinion />} />
              <Route path="/second-opinion/all" element={<SecondOpinionAll />} />
              <Route path="/second-opinion/:slug" element={<SecondOpinionDetails />} />
              <Route path="/request-quote" element={<RequestQuote />} />
              <Route path="/doctor/*" element={<DoctorPortal />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blogs/:slug" element={<BlogDetails />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          <SiteOnly><Footer /></SiteOnly>

          {/* Sticky Call / Appointment / Request a Quote / WhatsApp */}
          <SiteOnly><StickyActions /></SiteOnly>

          {/* Global popups */}
          <LocationPopup />
          <AuthPopup />

          {/* Request a Quote step-by-step form (opened by openQuote()) */}
          {/* <QuoteWizard /> */}
        </div>
       </QuoteProvider>
      </LocationProvider>
    </AuthProvider>
  );
}








// import { Route, Routes } from "react-router-dom";

// import Header from "./components/Header";
// import Footer from "./components/Footer";
// import ScrollToTop from "./components/ScrollToTop";
// import StickyActions from "./components/StickyActions";
// import Home from "./pages/Home";
// import About from "./pages/About";
// import Specialities from "./pages/Specialities";
// import Doctors from "./pages/Doctors";
// import DoctorDetails from "./pages/DoctorDetails";
// import Appointment from "./pages/Appointment";
// import SecondOpinion, { SecondOpinionAll, SecondOpinionDetails } from "./pages/SecondOpinion";
// import { Terms, Privacy } from "./pages/Legal";
// import RequestQuote from "./pages/RequestQuote";
// import Profile from "./pages/Profile";
// import Blogs from "./pages/Blogs";
// import BlogDetails from "./pages/BlogDetails";
// import Careers from "./pages/Careers";
// import Contact from "./pages/Contact";
// import NotFound from "./pages/NotFound";

// import { AuthProvider } from "./context/AuthContext";
// import { LocationProvider } from "./context/LocationContext";
// import { QuoteProvider } from "./context/QuoteContext";
// import LocationPopup from "./components/LocationPopup";
// import AuthPopup from "./components/AuthPopup";

// export default function App() {
//   return (
//     <AuthProvider>
//       <LocationProvider>
//        <QuoteProvider>
//         {/* pb-[64px] keeps the footer clear of the mobile bottom bar */}
//         <div className="flex min-h-screen flex-col bg-white pb-[64px] md:pb-0">
//           <ScrollToTop />

//           <Header />

//           <main className="flex-1">
//             <Routes>
//               <Route path="/" element={<Home />} />
//               <Route path="/about" element={<About />} />
//               <Route path="/specialities" element={<Specialities />} />
//               <Route path="/doctors" element={<Doctors />} />
//               <Route path="/doctors/:id" element={<DoctorDetails />} />
//               <Route path="/appointment" element={<Appointment />} />
//               <Route path="/second-opinion" element={<SecondOpinion />} />
//               <Route path="/second-opinion/all" element={<SecondOpinionAll />} />
//               <Route path="/second-opinion/:slug" element={<SecondOpinionDetails />} />
//               <Route path="/request-quote" element={<RequestQuote />} />
//               <Route path="/profile" element={<Profile />} />
//               <Route path="/blogs" element={<Blogs />} />
//               <Route path="/blogs/:slug" element={<BlogDetails />} />
//               <Route path="/careers" element={<Careers />} />
//               <Route path="/contact" element={<Contact />} />
//               <Route path="/terms" element={<Terms />} />
//               <Route path="/privacy" element={<Privacy />} />
//               <Route path="*" element={<NotFound />} />
//             </Routes>
//           </main>

//           <Footer />

//           {/* Sticky Call / Appointment / Request a Quote / WhatsApp */}
//           <StickyActions />

//           {/* Global popups */}
//           <LocationPopup />
//           <AuthPopup />

//           {/* Request a Quote step-by-step form (opened by openQuote()) */}
//           {/* <QuoteWizard /> */}
//         </div>
//        </QuoteProvider>
//       </LocationProvider>
//     </AuthProvider>
//   );
// }









// import { Route, Routes } from "react-router-dom";

// import Header from "./components/Header";
// import Footer from "./components/Footer";
// import ScrollToTop from "./components/ScrollToTop";
// import Home from "./pages/Home";
// import About from "./pages/About";
// import Specialities from "./pages/Specialities";
// import Doctors from "./pages/Doctors";
// import DoctorDetails from "./pages/DoctorDetails";
// import Appointment from "./pages/Appointment";
// import SecondOpinion from "./pages/SecondOpinion";
// import RequestQuote from "./pages/RequestQuote";
// import Blogs from "./pages/Blogs";
// import BlogDetails from "./pages/BlogDetails";
// import Careers from "./pages/Careers";
// import Contact from "./pages/Contact";
// import NotFound from "./pages/NotFound";

// import { AuthProvider } from "./context/AuthContext";
// import { LocationProvider } from "./context/LocationContext";
// import LocationPopup from "./components/LocationPopup";
// import AuthPopup from "./components/AuthPopup";

// export default function App() {
//   return (
//     <AuthProvider>
//       <LocationProvider>
//         <div className="flex min-h-screen flex-col bg-white">
//           <ScrollToTop />

//           <Header />

//           <main className="flex-1">
//             <Routes>
//               <Route path="/" element={<Home />} />
//               <Route path="/about" element={<About />} />
//               <Route path="/specialities" element={<Specialities />} />
//               <Route path="/doctors" element={<Doctors />} />
//               <Route path="/doctors/:id" element={<DoctorDetails />} />
//               <Route path="/appointment" element={<Appointment />} />
//               <Route path="/second-opinion" element={<SecondOpinion />} />
//               <Route path="/request-quote" element={<RequestQuote />} />
//               <Route path="/blogs" element={<Blogs />} />
//               <Route path="/blogs/:slug" element={<BlogDetails />} />
//               <Route path="/careers" element={<Careers />} />
//               <Route path="/contact" element={<Contact />} />
//               <Route path="*" element={<NotFound />} />
//             </Routes>
//           </main>

//           <Footer />

//           {/* Global popups */}
//           <LocationPopup />
//           <AuthPopup />
//         </div>
//       </LocationProvider>
//     </AuthProvider>
//   );
// }





