import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { APP_NAME, DEPARTMENT_NAME } from "@/config/app";
import "./globals.css";

// Archivo has a width axis: normal width for interface text, expanded bold for the
// call-sign style patient IDs and the big livery lettering (Tailwind: font-stretch-expanded).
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} h-full antialiased`}>
      <body className="h-full bg-ground text-base text-slate-900">{children}</body>
    </html>
  );
}
