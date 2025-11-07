import { PROJECT_ROOT_DIR } from "@/common/constants";
import { apiWrapper, getFiles } from "@/common/utils";

export const GET = async (request: Request): Promise<Response> => {
  const resp = await apiWrapper(async () => {
    const { searchParams } = new URL(request.url);
    const service = searchParams.get("service");

    const apiFiles = await getFiles({
      dir: `${PROJECT_ROOT_DIR.SERVICES}/${service}`,
      fileNames: ["api.ts"],
    });

    console.log(apiFiles);

    return { data: {} };
  });

  return Response.json(resp);
};
