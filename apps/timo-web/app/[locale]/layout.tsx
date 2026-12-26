import "./globals.css";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Metadata, Viewport } from "next";

import { APP_NAME, SITE_URL } from "@/constants/site";
import { routing } from "@/i18n/routing";
import { MixpanelProvider } from "@/providers/analytics/MixpanelProvider";
import { AuthProvider } from "@/providers/auth/AuthProvider";
import { LanguageSyncProvider } from "@/providers/locale/LanguageSyncProvider";
import { OverlayProvider } from "@/providers/overlay/OverlayProvider";
import { QueryProvider } from "@/providers/query/QueryProvider";

const pretendard = localFont({
  src: "../../fonts/PretendardVariable.woff2",
  variable: "--font-family-pretendard",
  weight: "45 920",
  display: "swap",
});

const OG_LOCALE: Record<(typeof routing.locales)[number], string> = {
  en: "en_US",
  ko: "ko_KR",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

interface RootLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Omit<RootLayoutProps, "children">): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const description = t("description");

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: APP_NAME,
      template: `%s | ${APP_NAME}`,
    },
    description,
    icons: {
      icon: "/favicon.png",
      apple: "/icons/apple-touch-icon.png",
    },
    appleWebApp: {
      capable: true,
      title: APP_NAME,
      statusBarStyle: "default",
    },
    openGraph: {
      type: "website",
      siteName: APP_NAME,
      title: APP_NAME,
      description,
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales
        .filter((otherLocale) => otherLocale !== locale)
        .map((otherLocale) => OG_LOCALE[otherLocale]),
      images: [
        {
          url: "/og.png",
          width: 4800,
          height: 2520,
          alt: APP_NAME,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: APP_NAME,
      description,
      images: ["/og.png"],
    },
    robots: {
      index: process.env.NEXT_PUBLIC_APP_ENV === "production",
      follow: true,
    },
    formatDetection: {
      telephone: false,
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<RootLayoutProps>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html lang={locale} className={pretendard.variable}>
      <body>
        <NextIntlClientProvider>
          <MixpanelProvider>
            <QueryProvider>
              <AuthProvider>
                <LanguageSyncProvider>
                  <OverlayProvider>{children}</OverlayProvider>
                </LanguageSyncProvider>
              </AuthProvider>
            </QueryProvider>
          </MixpanelProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
