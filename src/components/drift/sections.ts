/** Every stop on the page, in scroll order. Drives the nav highlight, the section rail and the gauge cluster. */
export interface PageSection {
  id: string;
  label: string;
  kanji: string;
}

export const SECTIONS: PageSection[] = [
  { id: "top", label: "Start line", kanji: "出発" },
  { id: "subject-profile", label: "Driver", kanji: "選手" },
  { id: "trading-bots", label: "Trading bots", kanji: "自動売買" },
  { id: "portfolio", label: "Showreel", kanji: "作品" },
  { id: "services", label: "Services", kanji: "サービス" },
  { id: "process", label: "Pit stop", kanji: "整備" },
  { id: "education", label: "Education", kanji: "学歴" },
  { id: "experience", label: "Race log", kanji: "経歴" },
  { id: "software-portfolio", label: "Garage", kanji: "車庫" },
  { id: "why", label: "Spec sheet", kanji: "理由" },
  { id: "contact", label: "Contact", kanji: "連絡" },
];
