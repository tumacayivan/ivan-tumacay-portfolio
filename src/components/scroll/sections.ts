/** Every file on the page, in scroll order. Drives the navbar highlight and the case index. */
export interface PageSection {
  id: string;
  label: string;
}

export const SECTIONS: PageSection[] = [
  { id: "top", label: "Command room" },
  { id: "portfolio", label: "Evidence" },
  { id: "services", label: "Arsenal" },
  { id: "education", label: "Training" },
  { id: "experience", label: "Archive" },
  { id: "software-portfolio", label: "Field Log" },
  { id: "why", label: "Why Ivan" },
  { id: "contact", label: "Contact" },
];
