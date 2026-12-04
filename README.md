# NearBy Doctors - React + Tailwind CSS

Find doctors by location. Change location from the top header (area / pincode / GPS) and the doctors list updates.

## Run
```bash
npm install
npm run dev
```
Open http://localhost:5173 (GPS works on localhost and HTTPS).

## Structure
```
src/
  App.jsx                    -> only routes + Header/Footer
  main.jsx                   -> BrowserRouter + LocationProvider
  index.css                  -> base font 16px, button/field classes
  components/  TopHeader, Header, LocationPopup, Footer, DoctorCard, DoctorAvatar, PageBanner, ScrollToTop
  pages/       Home, About, Specialities, Doctors, DoctorDetails, Appointment, Blogs, BlogDetails, Careers, Contact, NotFound
  context/     LocationContext.jsx (selected location + doctors with distance)
  services/    locationService.js (GPS, area/pincode geocoding, distance, doctors API)
  data/        doctors, specialities, blogs, careers, site (phone/email/menu)
```

## Routes
/ , /about , /specialities , /doctors , /doctors/:id , /appointment , /blogs , /blogs/:slug , /careers , /contact

## Location (real-time)
- Top header location opens a popup (top-left) that only asks for location.
- Enter area name or 6-digit pincode (OpenStreetMap Nominatim) or press "Use my current location" (browser GPS).
- Selected location is saved in localStorage and used for distance + nearby doctors everywhere.

## Real doctors data
Doctors are sample records in `src/data/doctors.js`. For production set `VITE_API_BASE_URL`
and return the same fields from `GET /api/doctors` (needs `lat`, `lng`). Appointment and contact
forms have TODO comments where your API calls go.

## Change phone / email / menu
`src/data/site.js`
