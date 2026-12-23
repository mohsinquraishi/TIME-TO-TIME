import Link from "next/link";
import type { ReactNode } from "react";
import { PUBLIC_PRODUCTS } from "@/features/public-catalogue/catalogue";
import styles from "./site.module.css";

export function PublicHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link className={styles.brand} href="/" aria-label="Time To Time home">Time To Time</Link>
        <nav className={styles.navigation} aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <p><strong>Time To Time</strong></p>
        <p>GI-sheet products · Hyderabad, Telangana, India</p>
        <Link href="/contact">Send an enquiry</Link>
      </div>
    </footer>
  );
}

export function PublicPage({ children }: { children: ReactNode }) {
  return <div className={styles.site}>{children}</div>;
}

export function ProductCards() {
  return (
    <div className={styles.productGrid}>
      {PUBLIC_PRODUCTS.map((product) => (
        <article className={styles.productCard} key={product.slug}>
          <p className={styles.cardEyebrow}>GI-sheet product</p>
          <h3>{product.name}</h3>
          <p>{product.summary}</p>
          <ul>
            {product.facts.map((fact) => <li key={fact}>{fact}</li>)}
          </ul>
          <Link className={styles.textLink} href={`/products/${product.slug}`}>View product details</Link>
        </article>
      ))}
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className={styles.pageIntro} aria-labelledby="page-title">
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h1 id="page-title">{title}</h1>
      <p className={styles.lead}>{description}</p>
    </section>
  );
}

export function ProductFacts({ facts }: { facts: readonly string[] }) {
  return <ul className={styles.factList}>{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>;
}

export function ProductEnquiryLink({ href = "/contact", children = "Make an enquiry" }: { href?: string; children?: ReactNode }) {
  return <Link className={styles.primaryLink} href={href}>{children}</Link>;
}

export { styles as publicStyles };
