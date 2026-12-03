/** Every page of the file, in scroll order. Drives the nav highlight and the case-file index. */
export interface PageSection {
  id: string;
  label: string;
  /** File marking, in the same voice as the navbar's section codes. */
  code: string;
}

export const SECTIONS: PageSection[] = [
  { id: "top", label: "Cover page", code: "SEC I" },
  { id: "subject-profile", label: "Subject dossier", code: "PROFILE" },
  { id: "trading-bots", label: "Trading bots", code: "TOP SECRET" },
  { id: "portfolio", label: "Featured work", code: "SEC 04" },
  { id: "services", label: "Services", code: "SEC 03" },
  { id: "education", label: "Education", code: "SEC 02" },
  { id: "experience", label: "Experience", code: "SEC 05" },
  { id: "software-portfolio", label: "Project showcase", code: "EXHIBITS" },
  { id: "why", label: "Why me", code: "SEC 06" },
  { id: "contact", label: "Contact", code: "CONTACT" },
];
