import { Link } from "react-router-dom";
import {
  privacyContent,
  termsContent,
  medicalDisclaimerContent,
  helpSupportContent,
  developersContent,
} from "../data/legalContent";

function ContentBlocks({ items }) {
  return (
    <div className="space-y-5 sm:space-y-6">
      {items.map((item, index) => {
        if (item.type === "heading") {
          return (
            <h2
              key={`${item.text}-${index}`}
              className="mt-8 border-b border-slate-200 pb-3 pt-3 text-xl font-bold leading-snug text-[#102f66] sm:mt-10 sm:text-2xl lg:text-[26px]"
            >
              {item.text}
            </h2>
          );
        }

        if (item.type === "subheading") {
          return (
            <h3
              key={`${item.text}-${index}`}
              className="pt-3 text-lg font-bold leading-8 text-[#102f66] sm:text-xl"
            >
              {item.text}
            </h3>
          );
        }

        if (item.type === "bullet") {
          return (
            <div
              key={`${item.text}-${index}`}
              className="flex items-start gap-3 pl-1 sm:gap-4"
            >
              <span className="mt-[12px] h-2 w-2 shrink-0 rounded-full bg-[#079d7b]" />
              <p className="min-w-0 text-[17px] leading-8 text-slate-600 sm:text-[18px] lg:text-[19px]">
                {item.text}
              </p>
            </div>
          );
        }

        return (
          <p
            key={`${item.text}-${index}`}
            className="text-[17px] leading-8 text-slate-600 sm:text-[18px] lg:text-[19px]"
          >
            {item.text}
          </p>
        );
      })}
    </div>
  );
}

function LegalLayout({ title, children }) {
  return (
    <main className="w-full bg-white">
      {/* Breadcrumb and page heading */}
      <section className="w-full border-b border-[#d8ecea] bg-gradient-to-r from-[#d4f3e9] via-[#f1faf9] to-[#d9edf8] py-8 sm:py-10 lg:py-12">
        <div className="mx-auto w-full max-w-[1540px] px-4 sm:px-7 lg:px-10 xl:px-12">
          <div className="mb-3 flex items-center gap-2 text-sm sm:text-base">
            <Link
              to="/"
              className="text-slate-600 transition hover:text-[#008c76]"
            >
              Home
            </Link>
            <span className="text-slate-400">&gt;</span>
            <span className="font-semibold text-[#087d70]">{title}</span>
          </div>

          <h1 className="text-3xl font-extrabold leading-tight text-[#102f66] sm:text-4xl lg:text-5xl">
            {title}
          </h1>

          <p className="mt-3 text-base text-slate-600 sm:text-lg">
            Last updated: December 2026
          </p>
        </div>
      </section>

      {/* Document content */}
      <section className="w-full px-4 py-8 sm:px-7 sm:py-10 lg:px-10 lg:py-12">
        <article className="mx-auto w-full max-w-6xl">
          {children}
        </article>
      </section>
    </main>
  );
}

export function Privacy() {
  return (
    <LegalLayout title="Privacy Policy">
      <ContentBlocks items={privacyContent.filter(
        (item) => !item.text?.trim().toLowerCase().startsWith("website:")
      )} />
    </LegalLayout>
  );
}

export function Terms() {
  return (
    <LegalLayout title="Terms & Conditions">
      <ContentBlocks items={termsContent.filter(
        (item) => !item.text?.trim().toLowerCase().startsWith("website:")
      )} />
    </LegalLayout>
  );
}

export function MedicalDisclaimer() {
  return (
    <LegalLayout title="Medical Disclaimer">
      <ContentBlocks items={medicalDisclaimerContent} />
    </LegalLayout>
  );
}

export function HelpSupport() {
  return (
    <LegalLayout title="Help & Support Center">
      <ContentBlocks items={helpSupportContent} />
    </LegalLayout>
  );
}

export function Developers() {
  return (
    <LegalLayout title="Developers & Technical Integrations">
      <ContentBlocks items={developersContent} />
    </LegalLayout>
  );
}











// import { Link } from "react-router-dom";
// import {
//   privacyContent,
//   termsContent,
// } from "../data/legalContent";

// function ContentBlocks({ items }) {
//   // Avoid displaying duplicate website label from the Word document.
//   const filteredItems = items.filter(
//     (item) =>
//       !(
//         item.text?.trim() === "Website: nearbydoctors." ||
//         item.text?.trim() === "Website: nearbydoctors"
//       )
//   );

//   return (
//     <div className="space-y-6">
//       {filteredItems.map((item, index) => {
//         if (item.type === "heading") {
//           return (
//             <h2
//               key={index}
//               className="border-b border-slate-200 pb-3 pt-7 text-xl font-bold leading-snug text-[#102f66] sm:text-2xl lg:text-[26px]"
//             >
//               {item.text}
//             </h2>
//           );
//         }

//         if (item.type === "subheading") {
//           return (
//             <h3
//               key={index}
//               className="pt-3 text-lg font-bold leading-8 text-[#102f66] sm:text-xl"
//             >
//               {item.text}
//             </h3>
//           );
//         }

//         if (item.type === "bullet") {
//           return (
//             <div
//               key={index}
//               className="flex items-start gap-3 pl-1 sm:gap-4"
//             >
//               <span className="mt-[12px] h-2 w-2 shrink-0 rounded-full bg-[#079d7b]" />

//               <p className="text-[17px] leading-8 text-slate-600 sm:text-[18px] lg:text-[19px]">
//                 {item.text}
//               </p>
//             </div>
//           );
//         }

//         return (
//           <p
//             key={index}
//             className="text-[17px] leading-8 text-slate-600 sm:text-[18px] lg:text-[19px]"
//           >
//             {item.text}
//           </p>
//         );
//       })}
//     </div>
//   );
// }

// function LegalLayout({ title, children }) {
//   return (
//     <main className="w-full bg-white">

//       {/* Breadcrumb and Title */}
//       <section className="w-full border-b border-[#d8ecea] bg-gradient-to-r from-[#d4f3e9] via-[#f1faf9] to-[#d9edf8] py-8 sm:py-10 lg:py-12">

//         <div className="mx-auto w-full max-w-[1540px] px-4 sm:px-7 lg:px-10 xl:px-12">

//           {/* Breadcrumb */}
//           <div className="mb-3 flex items-center gap-2 text-sm sm:text-base">

//             <Link
//               to="/"
//               className="text-slate-600 transition hover:text-[#008c76]"
//             >
//               Home
//             </Link>

//             <span className="text-slate-400">&gt;</span>

//             <span className="font-semibold text-[#087d70]">
//               {title}
//             </span>

//           </div>

//           {/* Page Title */}
//           <h1 className="text-3xl font-extrabold leading-tight text-[#102f66] sm:text-4xl lg:text-5xl">
//             {title}
//           </h1>

//           {/* Last Updated */}
//           <p className="mt-3 text-base text-slate-600 sm:text-lg">
//             Last updated: December 2026
//           </p>

//         </div>
//       </section>

//       {/* Document Content */}
//       <section className="w-full px-4 py-8 sm:px-7 sm:py-10 lg:px-10 lg:py-12">

//         <article className="mx-auto w-full max-w-6xl">

//           {children}

//         </article>

//       </section>

//     </main>
//   );
// }

// // PRIVACY POLICY PAGE
// export function Privacy() {
//   return (
//     <LegalLayout title="Privacy Policy">
//       <ContentBlocks items={privacyContent} />
//     </LegalLayout>
//   );
// }

// // TERMS AND CONDITIONS PAGE
// export function Terms() {
//   return (
//     <LegalLayout title="Terms & Conditions">
//       <ContentBlocks items={termsContent} />
//     </LegalLayout>
//   );
// }

