/** Every stop on the floor, in scroll order. Drives the nav highlight and the quote board. */
export interface PageSection {
  id: string;
  label: string;
  /** Board code, in the same voice as the navbar's section codes. */
  code: string;
}

export const SECTIONS: PageSection[] = [
  { id: "top", label: "Opening bell", code: "IVT" },
  { id: "subject-profile", label: "The profile", code: "SEC 01" },
  { id: "portfolio", label: "Featured work", code: "SEC 04" },
  { id: "services", label: "Services", code: "SEC 03" },
  { id: "education", label: "Education", code: "SEC 02" },
  { id: "experience", label: "Experience", code: "SEC 05" },
  { id: "software-portfolio", label: "Project showcase", code: "ANNEX 01" },
  { id: "why", label: "Why me", code: "SEC 06" },
  { id: "contact", label: "The close", code: "CONTACT" },
];
