import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { CSSProperties, ReactNode } from "react";

import { auth } from "@/auth";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import {
  APPEARANCE_COOKIE,
  parseAppearance,
  toAppearance,
} from "@/modules/core/appearance";
import { defaultPreference } from "@/modules/core/defaults";
import { getPreferencesForUser } from "@/modules/planner/queries";

import "./globals.css";

export const metadata: Metadata = {
  title: "Personal Life Planner",
  description: "Personal Life Planner — seu ambiente integrado de organização.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#14231c",
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const cookieStore = await cookies();
  let appearance = parseAppearance(cookieStore.get(APPEARANCE_COOKIE)?.value);

  if (!appearance) {
    const session = await auth();
    appearance = session?.user?.id
      ? toAppearance(await getPreferencesForUser(session.user.id))
      : toAppearance(defaultPreference);
  }

  const isCustomPalette = appearance.palette === "custom";
  const style = {
    ...(isCustomPalette
      ? {
          "--app-palette-primary": appearance.customPrimary,
          "--app-palette-accent": appearance.customAccent,
        }
      : {}),
    fontFamily: appearance.font,
    fontSize: `${appearance.fontSize}px`,
    colorScheme:
      appearance.theme === "dark"
        ? "dark"
        : appearance.theme === "system"
          ? "light dark"
          : "light",
  } as CSSProperties;

  return (
    <html
      lang="pt-BR"
      data-theme={appearance.theme}
      data-palette={appearance.palette}
      data-density={appearance.density}
      style={style}
      suppressHydrationWarning
    >
      <body>
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
