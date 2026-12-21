import type { ReactNode } from "react";
import styles from "./public.module.css";

export default function PublicLayout({children}:{children:ReactNode}){
  return <><a className={styles.skipLink} href="#main-content">Skip to main content</a>{children}</>;
}
