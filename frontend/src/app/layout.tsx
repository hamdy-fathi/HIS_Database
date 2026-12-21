import type { Metadata } from "next";
import { Mada, Reem_Kufi } from "next/font/google";
import { APP_NAME, DEPARTMENT_NAME } from "@/config/app";
import { THEME_STORAGE_KEY } from "@/config/theme";
import "./globals.css";

// Reem Kufi for titles, signs and IDs: drawn from building lettering, with Arabic for the door signs.
// Mada for everything you read: the same Egyptian designer, so the two sit together.
const reemKufi = Reem_Kufi({ variable: "--font-reem-kufi", subsets: ["latin", "arabic"] });
const mada = Mada({ variable: "--font-mada", subsets: ["latin", "arabic"] });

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
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${reemKufi.variable} ${mada.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full bg-page text-lg leading-[1.45] text-ink">{children}</body>
    </html>
  );
}
