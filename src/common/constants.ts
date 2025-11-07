import settingsJson from "@root/settings.json";

export const PROJECT_ROOT_DIR = {
  USER_ROOT: process.env.USER_ROOT || process.cwd(),
  APP: "src/app",
  SERVICES: settingsJson.servicesRootDir,
  ENV_FILE: ".env",
};
