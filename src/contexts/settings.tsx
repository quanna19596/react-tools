"use client";

import { JSX, createContext, useContext, useEffect, useState } from "react";
import { fetchSettings } from "@/common/methods";
import { TSettings } from "@/common/types";
import { FullLoading } from "@/components/full-loading";
import { useAppLoading } from "./app-loading";

type TSettingsContextType = {
  settings?: TSettings;
};

const SettingsContext = createContext<TSettingsContextType | null>(null);

export const SettingsProvider = ({ children }: { children: React.ReactNode }): JSX.Element => {
  const { setAppLoading } = useAppLoading();

  const [settings, setSettings] = useState<TSettings>();

  useEffect(() => {
    const getProjectSettings = async (): Promise<void> => {
      setAppLoading(true);
      const resp = await fetchSettings();
      console.log(resp);
      if (resp.isSuccess && resp.data) {
        setSettings(resp.data);
      }
      setAppLoading(false);
    };

    getProjectSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings }}>
      {children}
      <FullLoading />
    </SettingsContext.Provider>
  );
};

export const useSettings = (): TSettingsContextType => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsContext>");
  return ctx;
};
