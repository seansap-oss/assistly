export type AssistlyUser = {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
};

export type AssistlyProfile = {
  displayName: string;
  location: string;
  language: string;
  timezone: string;
  onboardingComplete: boolean;
};

export type OnboardingData = {
  displayName: string;
  interests: string[];
  starterModules: string[];
  firstSource: string;
  digestTime: string;
  digestFrequency: "daily" | "weekdays" | "weekly";
  notifyCritical: boolean;
  notifyImportant: boolean;
  emailDigest: boolean;
};

export type AuthResult = {
  ok: boolean;
  message: string;
  needsEmailConfirmation?: boolean;
};
