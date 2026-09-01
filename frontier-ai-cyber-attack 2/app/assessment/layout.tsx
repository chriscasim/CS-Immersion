import type { Metadata } from "next";
import "./assessment.css";

export const metadata: Metadata = {
  title: "Cyber Exposure Profile",
  description: "A rapid benchmark-relative view of reported cyber asset visibility and coverage.",
};

export default function AssessmentLayout({ children }: { children: React.ReactNode }) {
  return <div className="assessment-root">{children}</div>;
}
