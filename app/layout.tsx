// app/layout.tsx
import type { Metadata } from "next";
import { Bitter, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import ClientAuthWrapper from "@/shared/components/providers/ClientAuthWrapper";

const bitter = Bitter({
  variable: "--font-bitter",
  subsets: ["vietnamese", "latin"],
  weight: ["500", "600", "700", "800"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "XP English - Nền Tảng Học Tiếng Anh Thông Minh",
    template: "%s | XP English",
  },
  description:
    "XP English (XP Voca) là nền tảng học tiếng Anh thông minh: Luyện nghe chép chính tả (Dictation), nhại âm (Shadowing), từ vựng Spaced Repetition SRS và gia sư AI.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "XP English",
    startupImage: ["/icons/icon-any-512x512.png"],
  },
  formatDetection: {
    telephone: false,
  },
  keywords: [
    "learn english",
    "study vocabulary",
    "tiếng anh",
    "spaced repetition",
    "học từ vựng",
    "ai english tutor",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/icon-any-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-any-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
      { url: "/apple-touch-icon.png", sizes: "180x180" },
    ],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover" as const,
  colorScheme: "light dark",
};

const THEME_INIT_SCRIPT = `(function(){try{var p=localStorage.getItem('xp_theme_preference');if(!p){var l=localStorage.getItem('xp_user_settings');if(l){var s=JSON.parse(l);if(typeof s.darkMode==='boolean')p=s.darkMode?'dark':'light';}}if(p==='system'){p=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var darkLegacy={'dark':1,'blue-dark':1,'purple-dark':1,'pink-dark':1};var k=darkLegacy[p]?'dark':'light';var c=k==='dark'?'#0C121D':'#F6F8FB';var r=document.documentElement;r.setAttribute('data-theme',k);r.setAttribute('data-theme-id',k);r.setAttribute('data-palette','folio');r.style.colorScheme=k;var t=document.querySelector('meta[name="theme-color"][data-xp-theme-color]');if(t)t.setAttribute('content',c);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-theme="light"
      data-theme-id="light"
      data-palette="folio"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" data-xp-theme-color="true" content="#F6F8FB" />
        <script
          id="xp-theme-init"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body
        className={`${ibmPlexSans.className} ${ibmPlexSans.variable} ${bitter.variable} antialiased border-0`}
        suppressHydrationWarning
      >
        <ClientAuthWrapper>{children}</ClientAuthWrapper>
      </body>
    </html>
  );
}
