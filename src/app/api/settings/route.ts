import settingsJson from "@root/settings.json";
import { apiWrapper } from "@/common/utils";

export const GET = async (): Promise<Response> => {
  const resp = await apiWrapper(async () => {
    return { data: settingsJson };
  });

  return Response.json(resp);
};
