/**
 * Every place the mission passes through, in page order. Drives the mission
 * clock's scene readout, the nav highlight, and the course plotter.
 */
export interface Scene {
  id: string;
  /** Scene name, as the mission clock reads it */
  label: string;
  /** Stage of the mission, matching each section's data-coord */
  stage: string;
  /** What the stage is called on its coordinate plate */
  coord: string;
}

export const SCENES: Scene[] = [
  { id: "top", label: "Departure", stage: "01", coord: "Outbound" },
  { id: "subject-profile", label: "Crew", stage: "02", coord: "Manifest" },
  { id: "trading-bots", label: "Instrument bay", stage: "03", coord: "Restricted" },
  { id: "portfolio", label: "Archive", stage: "04", coord: "Received" },
  { id: "services", label: "The monolith", stage: "05", coord: "Capability" },
  { id: "education", label: "Training", stage: "06", coord: "Qualification" },
  { id: "experience", label: "Mission log", stage: "07", coord: "Record" },
  { id: "software-portfolio", label: "Worlds visited", stage: "08", coord: "Survey" },
  { id: "why", label: "What comes home", stage: "09", coord: "Return" },
  { id: "contact", label: "Transmission", stage: "10", coord: "Call home" },
];
