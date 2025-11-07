import { z } from "zod";

export const formSchema = z.object({
  servicesRootDir: z.string().nonempty({ error: "Services Root Directory is required" }),
});

export const defaultValues = {
  servicesRootDir: "",
};
