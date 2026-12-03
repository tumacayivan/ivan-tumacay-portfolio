/** Every page of the dossier, in scroll order. Drives the navbar highlight and the file index. */
export interface PageSection {
  id: string;
  label: string;
  /** The file code the section already prints in its own header. */
  code: string;
}

export const SECTIONS: PageSection[] = [
  { id: "top", label: "Cover page", code: "COVER" },
  { id: "portfolio", label: "Portfolio", code: "SEC-04" },
  { id: "services", label: "Services", code: "SEC-03" },
  { id: "education", label: "Education", code: "SEC-02" },
  { id: "experience", label: "Experience", code: "SEC-05" },
  { id: "software-portfolio", label: "Software", code: "ANNEX-01" },
  { id: "why", label: "Why Me", code: "SEC-06" },
  { id: "contact", label: "Contact", code: "ANNEX-07" },
];
