import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PublicFooter, PublicHeader, PublicPage } from "@/components/public/site";
import styles from "./public.module.css";

export const metadata: Metadata = {
  title: { default: "Time To Time", template: "%s | Time To Time" },
  description: "Time To Time manufactures GI-sheet stencils, motor covers and custom chimneys in Hyderabad.",
  robots: { index: true, follow: true },
};

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className={styles.skipContainer}><a className={styles.skipLink} href="#main-content">Skip to main content</a></div>
      <PublicHeader />
      {children}
      <PublicFooter />
    </>
  );
}
