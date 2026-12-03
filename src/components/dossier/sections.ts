/** Every file in the dossier, in page order. Drives the navbar highlight and the case-file index. */
export interface DossierSection {
  id: string;
  /** Name the dossier already gives this part of the page (its divider label). */
  label: string;
  /** Filing code shown beside the label. */
  code: string;
}

export const SECTIONS: DossierSection[] = [
  { id: "top", label: "Cover sheet", code: "COVER" },
  { id: "subject-profile", label: "Subject profile", code: "SEC-01" },
  { id: "skills", label: "Known skill set", code: "INTEL" },
  { id: "portfolio", label: "Case files", code: "SEC-04" },
  { id: "services", label: "Services offered", code: "SEC-03" },
  { id: "education", label: "Education file", code: "SEC-02" },
  { id: "experience", label: "Operational history", code: "SEC-05" },
  { id: "software-portfolio", label: "Software projects", code: "SEC-07" },
  { id: "why", label: "Why this subject", code: "SEC-06" },
  { id: "contact", label: "Secure line", code: "ANX-07" },
];
