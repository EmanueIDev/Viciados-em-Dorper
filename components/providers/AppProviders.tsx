"use client";

import { ReactNode } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { OvelhasProvider } from "@/contexts/OvelhasContext";
import { ThemeProvider } from "@/contexts/ThemeContext";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <OvelhasProvider>{children}</OvelhasProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
