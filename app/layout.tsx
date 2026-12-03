// app/layout.tsx
import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import ClientAuthWrapper from "@/shared/components/providers/ClientAuthWrapper";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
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

const THEME_INIT_SCRIPT = `(function(){try{var p=localStorage.getItem('xp_theme_preference');if(!p){var l=localStorage.getItem('xp_user_settings');if(l){var s=JSON.parse(l);if(typeof s.darkMode==='boolean')p=s.darkMode?'dark':'light';}}if(p==='system'){p=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var m={light:['light','neutral','#fffefb'],dark:['dark','neutral','#090a0f'],'purple-light':['light','purple','#fcfaff'],'purple-dark':['dark','purple','#0b0714'],'pink-light':['light','pink','#fff9fb'],'pink-dark':['dark','pink','#12070d'],'blue-light':['light','blue','#f8fbff'],'blue-dark':['dark','blue','#040914']};var k=m[p]?p:'blue-light';var v=m[k];var r=document.documentElement;r.setAttribute('data-theme',v[0]);r.setAttribute('data-theme-id',k);r.setAttribute('data-palette',v[1]);r.style.colorScheme=v[0];var t=document.querySelector('meta[name="theme-color"][data-xp-theme-color]');if(t)t.setAttribute('content',v[2]);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-theme="light"
      data-theme-id="blue-light"
      data-palette="blue"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" data-xp-theme-color="true" content="#f8fbff" />
        <script
          id="xp-theme-init"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body
        className={`${beVietnamPro.className} ${beVietnamPro.variable} antialiased border-0`}
        suppressHydrationWarning
      >
        <ClientAuthWrapper>{children}</ClientAuthWrapper>
      </body>
    </html>
  );
}
