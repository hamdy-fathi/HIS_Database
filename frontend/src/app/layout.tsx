import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { APP_NAME, DEPARTMENT_NAME } from "@/config/app";
import { THEME_STORAGE_KEY } from "@/config/theme";
import "./globals.css";

// Archivo has a width axis: normal width for interface text, expanded bold for page titles,
// patient IDs and the big lettering (Tailwind: font-stretch-expanded).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} · ${DEPARTMENT_NAME}`,
    template: `%s | ${APP_NAME}`, // page titles become "Patients | HIS"
  },
  description: `Hospital Information System — ${DEPARTMENT_NAME} patient records`,
};

// Runs before the first paint, so a saved dark mode (or a dark system setting) never flashes light.
// The page is rendered light on the server; this corrects <html data-theme> in the browser.
const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className={`${archivo.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="h-full bg-ground text-[15px] text-ink">{children}</body>
    </html>
  );
}
