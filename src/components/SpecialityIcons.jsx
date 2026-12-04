import React from "react";
 
/**
 * Illustrated (duotone) speciality icons - navy outline + logo green accents.
 * Usage: <SpecialityIcon name="Cardiology" size={56} />  (or use the exported components)
 */
function Svg({ size = 48, className = "", children }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} fill="none" stroke="#00244a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
 
export const GeneralPhysicianIcon = (props) => (
  <Svg {...props}>
<circle cx="32" cy="17" r="9" fill="#d5f7e8"/>
<path d="M12 58 v-6 c0-10 8-16 20-16 s20 6 20 16 v6z" fill="#d5f7e8"/>
<path d="M24 38 v8 a8 8 0 0 0 16 0 v-8" stroke="#06c586" strokeWidth="3"/>
<circle cx="40" cy="50" r="3.2" fill="#06c586" stroke="#00244a" strokeWidth="1.6"/>
  </Svg>
);
 
export const CardiologyIcon = (props) => (
  <Svg {...props}>
<path d="M32 56 C8 40 6 22 17 15 c7-4 13-1 15 6 c2-7 8-10 15-6 c11 7 9 25-15 41z" fill="#d5f7e8"/>
<path d="M10 34 h12 l4-9 7 18 4-9 h17" stroke="#06c586" strokeWidth="3"/>
  </Svg>
);
 
export const DermatologyIcon = (props) => (
  <Svg {...props}>
<circle cx="28" cy="34" r="19" fill="#d5f7e8"/>
<path d="M20 31 h3 M33 31 h3" /><path d="M22 41 c4 4 10 4 14 0"/>
<path d="M50 6 l2.6 6 6 2.6 -6 2.6 -2.6 6 -2.6-6 -6-2.6 6-2.6z" fill="#06c586" stroke="#06c586" strokeWidth="1"/>
  </Svg>
);
 
export const OrthopaedicsIcon = (props) => (
  <Svg {...props}>
<g transform="rotate(-40 32 32)">
<circle cx="14" cy="26" r="6" fill="#d5f7e8"/><circle cx="14" cy="38" r="6" fill="#d5f7e8"/>
<circle cx="50" cy="26" r="6" fill="#d5f7e8"/><circle cx="50" cy="38" r="6" fill="#d5f7e8"/>
<rect x="15" y="26" width="34" height="12" fill="#d5f7e8" stroke="none"/>
<path d="M16 26 H48 M16 38 H48"/>
<path d="M28 32 h8" stroke="#06c586" strokeWidth="3"/></g>
  </Svg>
);
 
export const NeurologyIcon = (props) => (
  <Svg {...props}>
<path d="M31 13 c-4-6-14-5-16 3 c-6 2-8 9-4 13 c-4 5 0 13 7 12 c1 6 9 8 13 3z" fill="#d5f7e8"/>
<path d="M33 13 c4-6 14-5 16 3 c6 2 8 9 4 13 c4 5 0 13-7 12 c-1 6-9 8-13 3z" fill="#d5f7e8"/>
<path d="M21 27 c5 0 7 3 7 7 M43 27 c-5 0-7 3-7 7 M22 42 c4-1 6 1 6 4" stroke="#06c586" strokeWidth="2.6"/>
  </Svg>
);
 
export const PaediatricsIcon = (props) => (
  <Svg {...props}>
<circle cx="32" cy="35" r="19" fill="#d5f7e8"/>
<path d="M32 16 c-4-5 3-10 8-6" stroke="#06c586" strokeWidth="3"/>
<circle cx="25" cy="33" r="1.8" fill="#00244a"/><circle cx="39" cy="33" r="1.8" fill="#00244a"/>
<path d="M26 42 c3 3 9 3 12 0"/><circle cx="14" cy="36" r="3" fill="#aaf0d2"/><circle cx="50" cy="36" r="3" fill="#aaf0d2"/>
  </Svg>
);
 
export const OphthalmologyIcon = (props) => (
  <Svg {...props}>
<path d="M4 32 C15 14 49 14 60 32 C49 50 15 50 4 32z" fill="#d5f7e8"/>
<circle cx="32" cy="32" r="10" fill="#06c586"/><circle cx="32" cy="32" r="4.2" fill="#00244a"/>
<circle cx="36" cy="28" r="1.8" fill="#fff" stroke="none"/>
  </Svg>
);
 
export const GynaecologyIcon = (props) => (
  <Svg {...props}>
<path d="M32 20 c-11 0-15 9-11 19 c3 8 5 14 11 14 s8-6 11-14 c4-10 0-19-11-19z" fill="#d5f7e8"/>
<path d="M22 24 c-7-1-11-7-10-12 M42 24 c7-1 11-7 10-12"/>
<circle cx="12" cy="12" r="4.5" fill="#06c586"/><circle cx="52" cy="12" r="4.5" fill="#06c586"/>
<path d="M32 32 v10 M27 37 h10" stroke="#06c586" strokeWidth="2.6"/>
  </Svg>
);
 
export const ENTIcon = (props) => (
  <Svg {...props}>
<path d="M22 24 c0-10 9-15 18-10 c9 5 9 16 2 23 c-4 4-4 7-4 10 c0 7-9 9-13 2" fill="#d5f7e8"/>
<path d="M30 25 c0-5 7-6 9-1 c2 5-3 8-5 11" stroke="#06c586" strokeWidth="3"/>
<circle cx="31" cy="42" r="1.4" fill="#00244a"/>
  </Svg>
);
 
export const DentistIcon = (props) => (
  <Svg {...props}>
<path d="M19 12 c-9 0-11 11-7 19 c3 6 3 17 7 19 c4 2 5-11 13-11 s9 13 13 11 c4-2 4-13 7-19 c4-8 2-19-7-19 c-6 0-8 3-13 3 s-7-3-13-3z" fill="#d5f7e8"/>
<path d="M22 20 c2-2 5-2 7 0" stroke="#06c586" strokeWidth="2.8"/>
<path d="M50 4 l1.8 4 4 1.8 -4 1.8 -1.8 4 -1.8-4 -4-1.8 4-1.8z" fill="#06c586" stroke="#06c586" strokeWidth="1"/>
  </Svg>
);
 
export const UrologyIcon = (props) => (
  <Svg {...props}>
<path d="M24 12 c-9 0-13 9-11 19 c2 10 8 15 14 13 c4-1 2-8 2-10 c-4-1-4-4-1-6 c3-2 3-8-4-16z" fill="#d5f7e8"/>
<g transform="translate(64 0) scale(-1 1)"><path d="M24 12 c-9 0-13 9-11 19 c2 10 8 15 14 13 c4-1 2-8 2-10 c-4-1-4-4-1-6 c3-2 3-8-4-16z" fill="#d5f7e8"/></g>
<path d="M32 22 v30 M32 40 l-5 6 M32 40 l5 6" stroke="#06c586" strokeWidth="3"/>
  </Svg>
);
 
export const PulmonologyIcon = (props) => (
  <Svg {...props}>
<path d="M27 20 c-9 2-16 14-16 28 c0 7 7 7 11 4 c4-3 5-9 5-15z" fill="#d5f7e8"/>
<g transform="translate(64 0) scale(-1 1)"><path d="M27 20 c-9 2-16 14-16 28 c0 7 7 7 11 4 c4-3 5-9 5-15z" fill="#d5f7e8"/></g>
<path d="M32 6 v20 M32 26 l-7 8 M32 26 l7 8" stroke="#06c586" strokeWidth="3"/>
  </Svg>
);
 
export const EndocrinologyIcon = (props) => (
  <Svg {...props}>
<path d="M31 28 c-3-8-15-10-19-3 c-4 7 1 20 10 22 c7 1 9-7 9-19z" fill="#d5f7e8"/>
<g transform="translate(64 0) scale(-1 1)"><path d="M31 28 c-3-8-15-10-19-3 c-4 7 1 20 10 22 c7 1 9-7 9-19z" fill="#d5f7e8"/></g>
<path d="M22 28 h20" stroke="#06c586" strokeWidth="3"/><path d="M32 8 v14" /><path d="M32 46 v12"/>
  </Svg>
);
 
export const GastroenterologyIcon = (props) => (
  <Svg {...props}>
<path d="M26 6 v14 c0 5 -14 6 -14 22 c0 11 9 16 21 14 c12-2 19-11 17-21 c-1-7-8-9-14-9 c-4 0-6-3-6-8 v-12z" fill="#d5f7e8"/>
<path d="M22 44 c5 5 14 5 19 -1" stroke="#06c586" strokeWidth="3"/><path d="M34 6 v10" stroke="#06c586" strokeWidth="3"/>
  </Svg>
);
 
 