"use client";

import { JSX } from "react";
import { AppLoadingProvider } from "./app-loading";
import { SettingsProvider } from "./settings";

export const ContextWrapper = ({ children }: { children: React.ReactNode }): JSX.Element => {
  return (
    <AppLoadingProvider>
      <SettingsProvider>{children}</SettingsProvider>
    </AppLoadingProvider>
  );
};

export default ContextWrapper;
