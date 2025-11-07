"use client";

import { JSX, useEffect } from "react";
import { useSettings } from "@/contexts/settings";
// import { useAppLoading } from "@/contexts/app-loading";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useForm } from "react-hook-form";
import z from "zod";
import { Button } from "@/components/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/form";
import { Input } from "@/components/input";
import { defaultValues, formSchema } from "./data";

const Page = (): JSX.Element => {
  // const { setAppLoading } = useAppLoading();
  const { settings } = useSettings();

  const settingsForm = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const onSubmitSettings = async (values: z.infer<typeof formSchema>): Promise<void> => {
    // setAppLoading(true);
    console.log(values);
  };

  useEffect(() => {
    if (settings) settingsForm.reset(settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  return (
    <Form {...settingsForm}>
      <form onSubmit={settingsForm.handleSubmit(onSubmitSettings)} className="space-y-8 pt-4">
        <FormField
          control={settingsForm.control}
          name="servicesRootDir"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Services Root Directory</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Ex: src/services" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">
          <Check />
          Submit
        </Button>
      </form>
    </Form>
  );
};

export default Page;
