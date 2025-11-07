import settingsJson from "@root/settings.json";

const USER_ROOT = process.env.USER_ROOT || process.cwd();

export const PROJECT_ROOT_DIR = {
  USER_ROOT,
  APP: `${USER_ROOT}/src/app`,
  SERVICES: `${USER_ROOT}${settingsJson.servicesRootDir}`,
  ENV_FILE: `${USER_ROOT}/.env`,
};
