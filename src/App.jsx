
import { Route, Routes } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import About from "./pages/About";
import Specialities from "./pages/Specialities";
import Doctors from "./pages/Doctors";
import DoctorDetails from "./pages/DoctorDetails";
import Appointment from "./pages/Appointment";
import Blogs from "./pages/Blogs";
import BlogDetails from "./pages/BlogDetails";
import Careers from "./pages/Careers";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

import { LocationProvider } from "./context/LocationContext";
import LocationPopup from "./components/LocationPopup";

export default function App() {
  return (
    <LocationProvider>
      <div className="flex min-h-screen flex-col bg-white">
        <ScrollToTop />

        <Header />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/specialities" element={<Specialities />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/doctors/:id" element={<DoctorDetails />} />
            <Route path="/appointment" element={<Appointment />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:slug" element={<BlogDetails />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Footer />

        {/* Global location popup */}
        <LocationPopup />
      </div>
    </LocationProvider>
  );
}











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
// import Blogs from "./pages/Blogs";
// import BlogDetails from "./pages/BlogDetails";
// import Careers from "./pages/Careers";
// import Contact from "./pages/Contact";
// import NotFound from "./pages/NotFound";

// export default function App() {
//   return (
//     <div className="flex min-h-screen flex-col bg-white">
//       <ScrollToTop />
//       <Header />
//       <main className="flex-1">
//         <Routes>
//           <Route path="/" element={<Home />} />
//           <Route path="/about" element={<About />} />
//           <Route path="/specialities" element={<Specialities />} />
//           <Route path="/doctors" element={<Doctors />} />
//           <Route path="/doctors/:id" element={<DoctorDetails />} />
//           <Route path="/appointment" element={<Appointment />} />
//           <Route path="/blogs" element={<Blogs />} />
//           <Route path="/blogs/:slug" element={<BlogDetails />} />
//           <Route path="/careers" element={<Careers />} />
//           <Route path="/contact" element={<Contact />} />
//           <Route path="*" element={<NotFound />} />
//         </Routes>
//       </main>
//       <Footer />
//     </div>
//   );
// }
