/**
 * Every scene in the record, in scroll order. Codes and names match the
 * data-code / data-scene each section carries, so the dosimeter, the reel
 * index and the cut all call a scene by the same name.
 */
export interface Scene {
  id: string;
  label: string;
  code: string;
}

export const SCENES: Scene[] = [
  { id: "top", label: "Ignition", code: "00" },
  { id: "subject-profile", label: "Personnel file", code: "02" },
  { id: "trading-bots", label: "The apparatus", code: "03" },
  { id: "portfolio", label: "Exposure sheets", code: "04" },
  { id: "services", label: "Working programme", code: "05" },
  { id: "education", label: "Training", code: "06" },
  { id: "experience", label: "Test log", code: "07" },
  { id: "software-portfolio", label: "Field records", code: "08" },
  { id: "why", label: "Closing statement", code: "09" },
  { id: "contact", label: "Authorisation", code: "10" },
];
