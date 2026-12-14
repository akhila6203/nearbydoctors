import CaseBoard from "./CaseBoard";

// older requests without a chosen doctor are visible to every doctor
export default function SecondOpinions() {
  return <CaseBoard storeKey="nd_second_opinions" empty="No second opinion requests in this tab." belongs={(x, d) => !x.doctorId || x.doctorId === d.id} />;
}
