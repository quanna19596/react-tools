import { execSync } from "child_process";
import fs from "fs/promises";
import path from "path";
import { PROJECT_ROOT_DIR } from "@/common/constants";
import {
  apiWrapper,
  deleteFolder,
  generateServiceRecord,
  getBaseUrl,
  getFileContent,
  getFiles,
  getNamingCases,
  isEnvValueAlreadyExist,
  isFolderAlreadyExistInDir,
  replaceInFile,
} from "@/common/utils";

export const GET = async (
  _: Request,
  { params }: { params: Promise<{ name: string }> },
): Promise<Response> => {
  const { name } = await params;
  const resp = await apiWrapper(async () => {
    const targetService = await generateServiceRecord(name);
    return { data: targetService };
  });
  return Response.json(resp);
};

export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ name: string }> },
): Promise<Response> => {
  const { name } = await params;
  const resp = await apiWrapper(async () => {
    const rawBody: { serviceName: string; baseUrl: string } = await request.json();
    const body: { serviceName: string; baseUrl: string } = {
      serviceName: rawBody.serviceName.trim(),
      baseUrl: rawBody.baseUrl.trim(),
    };
    const envPath = path.join(PROJECT_ROOT_DIR.USER_ROOT, PROJECT_ROOT_DIR.ENV_FILE);
    const oldNamingCases = getNamingCases(name);
    const newNamingCases = getNamingCases(body.serviceName);

    const configChange = {
      oldServiceDir: path.join(PROJECT_ROOT_DIR.USER_ROOT, `${PROJECT_ROOT_DIR.SERVICES}/${name}`),
      newServiceDir: path.join(
        PROJECT_ROOT_DIR.USER_ROOT,
        `${PROJECT_ROOT_DIR.SERVICES}/${body.serviceName}`,
      ),
      oldServiceImport: `@/services/${oldNamingCases.kebabName}`,
      newServiceImport: `@/services/${newNamingCases.kebabName}`,
      oldEnvVar: `${oldNamingCases.constantName}_SERVICE_BASE_URL`,
      newEnvVar: `${newNamingCases.constantName}_SERVICE_BASE_URL`,
      oldPublicEnvVar: `NEXT_PUBLIC_${oldNamingCases.constantName}_SERVICE_BASE_URL`,
      newPublicEnvVar: `NEXT_PUBLIC_${newNamingCases.constantName}_SERVICE_BASE_URL`,
      oldBaseUrl: getBaseUrl(name),
      newBaseUrl: body.baseUrl,
    };

    const isDuplicatedServiceName = await isFolderAlreadyExistInDir(
      PROJECT_ROOT_DIR.SERVICES,
      newNamingCases.kebabName,
    );

    if (isDuplicatedServiceName && newNamingCases.kebabName !== oldNamingCases.kebabName) {
      return { message: "Service name already exist", isSuccess: false };
    }

    const isDuplicatedBaseUrl = await isEnvValueAlreadyExist(body.baseUrl);

    if (isDuplicatedBaseUrl && configChange.oldBaseUrl !== configChange.newBaseUrl) {
      return { message: "Base URL already exist", isSuccess: false };
    }

    const isNotChangeAnything =
      newNamingCases.kebabName === oldNamingCases.kebabName &&
      configChange.oldBaseUrl === configChange.newBaseUrl;

    if (isNotChangeAnything) {
      return { message: "No changes detected", isSuccess: false };
    }

    const apiFiles = await getFiles({ dir: configChange.oldServiceDir, fileNames: ["api.ts"] });
    if (apiFiles.length > 0) {
      for (const apiFile of apiFiles) {
        await replaceInFile(apiFile, {
          [`import Service from "${configChange.oldServiceImport}";`]: `import Service from "${configChange.newServiceImport}";`,
        });
      }
    }
    const tsFiles = await getFiles({
      dir: path.join(PROJECT_ROOT_DIR.USER_ROOT, PROJECT_ROOT_DIR.APP),
      fileExts: ["ts", "tsx"],
    });
    if (tsFiles.length > 0) {
      for (const tsFile of tsFiles) {
        await replaceInFile(tsFile, {
          [configChange.oldServiceImport]: configChange.newServiceImport,
        });
      }
    }
    const indexPath = `${configChange.oldServiceDir}/index.ts`;
    await replaceInFile(indexPath, {
      [`process.env.${configChange.oldEnvVar}`]: `process.env.${configChange.newEnvVar}`,
      [`process.env.${configChange.oldPublicEnvVar}`]: `process.env.${configChange.newPublicEnvVar}`,
    });
    await replaceInFile(envPath, {
      [`${configChange.oldEnvVar}=${configChange.oldBaseUrl}`]: `${configChange.newEnvVar}=${configChange.newBaseUrl}`,
      [`${configChange.oldPublicEnvVar}=${configChange.oldBaseUrl}`]: `${configChange.newPublicEnvVar}=${configChange.newBaseUrl}`,
    });
    await fs.rename(configChange.oldServiceDir, configChange.newServiceDir);
    const serviceUpdated = generateServiceRecord(body.serviceName);
    execSync("yarn format", { stdio: "inherit" });
    execSync("yarn lint", { stdio: "inherit" });
    return { data: serviceUpdated, message: "Service has been updated" };
  });

  return Response.json(resp);
};

export const DELETE = async (
  _: Request,
  { params }: { params: Promise<{ name: string }> },
): Promise<Response> => {
  const resp = await apiWrapper(async () => {
    const { name } = await params;
    const targetService = await generateServiceRecord(name);
    const tsFiles = await getFiles({
      dir: path.join(PROJECT_ROOT_DIR.USER_ROOT, PROJECT_ROOT_DIR.APP),
      fileExts: ["ts", "tsx"],
    });

    const tsFilesContent = await Promise.all(
      tsFiles.map(async (file) => await getFileContent(file)),
    );

    if (tsFilesContent.join("\n").includes(`@/services/${name}`)) {
      return {
        message: "Please remove all usages of the service before deleting it",
        isSuccess: false,
      };
    }
    await replaceInFile(PROJECT_ROOT_DIR.ENV_FILE, {
      [`NEXT_PUBLIC_${targetService.constantName}_SERVICE_BASE_URL=${targetService.baseUrl}\n`]: "",
      [`${targetService.constantName}_SERVICE_BASE_URL=${targetService.baseUrl}\n`]: "",
    });
    await deleteFolder(`${PROJECT_ROOT_DIR.SERVICES}/${name}`);

    return { data: targetService, message: "Service has been deleted" };
  });
  return Response.json(resp);
};
