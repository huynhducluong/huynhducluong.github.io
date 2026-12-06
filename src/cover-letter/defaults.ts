import { profile } from "../data/profile";
import { documentWebUrl } from "../shared/documentWebLinks";
import { documentThemes } from "../themes/documentThemes";
import type { CoverLetterInput, CoverLetterSenderSnapshot } from "../types/coverLetter";
import type { Profile } from "../types/career";
import { profileName } from "../shared/format";

export const coverLetterSenderDefaults: CoverLetterSenderSnapshot = {
  name: profileName(profile.name, "en"),
  professionalTitle: "BIM Coordinator - Infrastructure",
  email: profile.email,
  phone: profile.phone,
  location: "Ho Chi Minh City, Viet Nam",
  // Turns on the web link line at the foot of the letter (ADR-057).
  portfolioUrl: documentWebUrl("portfolio", "en"),
};

export const resolveCoverLetterSender = (professional?: Profile): CoverLetterSenderSnapshot => professional ? {
  name: profileName(professional.name, "en"),
  professionalTitle: professional.professionalTitle.en,
  email: professional.email,
  phone: professional.phone,
  location: professional.location.en,
  portfolioUrl: coverLetterSenderDefaults.portfolioUrl,
} : coverLetterSenderDefaults;

const isoToday = (): string => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

export const createCoverLetterDraft = (): CoverLetterInput => {
  const theme = documentThemes[0];

  return {
    internalTitle: "Untitled cover letter",
    companyName: "",
    positionTitle: "",
    recipientName: "",
    recipientTitle: "",
    companyAddress: "",
    applicationDate: isoToday(),
    salutation: "Dear Hiring Manager,",
    openingParagraph: "",
    fitParagraph: "",
    companyParagraph: "",
    closingParagraph: "",
    signOff: "Sincerely,",
    privateNotes: "",
    theme: {
      presetId: theme.id,
      primary: theme.tokens.primary,
      accent: theme.tokens.accent,
    },
    projectIds: [],
    toolIds: [],
  };
};
