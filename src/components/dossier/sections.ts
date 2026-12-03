/** Every file in the dossier, in page order. Drives the navbar highlight and the case-file index. */
export interface DossierSection {
  id: string;
  /** Name the dossier already gives this part of the page (its section header). */
  label: string;
  /** Filing code shown beside the label. */
  code: string;
}

export const SECTIONS: DossierSection[] = [
  { id: "top", label: "Cover sheet", code: "COVER" },
  { id: "subject-profile", label: "Subject profile", code: "SEC-01" },
  { id: "skills", label: "Intel ticker", code: "INTEL" },
  { id: "portfolio", label: "Portfolio", code: "SEC-04" },
  { id: "services", label: "Operations board", code: "SEC-03" },
  { id: "education", label: "Training records", code: "SEC-02" },
  { id: "experience", label: "Field operations", code: "SEC-05" },
  { id: "software-portfolio", label: "Software annex", code: "ANX-01" },
  { id: "why", label: "Intelligence report", code: "SEC-06" },
  { id: "contact", label: "Secure line", code: "ANX-07" },
];
