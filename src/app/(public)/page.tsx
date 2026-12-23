import Link from "next/link";
import { ProductCards, PublicPage } from "@/components/public/site";
import styles from "@/components/public/site.module.css";

export const metadata = {
  title: "GI-sheet products in Hyderabad",
  description: "Explore GI-sheet stencils, motor covers and custom chimneys from Time To Time in Hyderabad.",
};

export default function HomePage() {
  return (
    <PublicPage>
      <main id="main-content" className={styles.main}>
        <section className={styles.hero} aria-labelledby="home-title">
          <p className={styles.eyebrow}>GI-sheet products · Hyderabad, Telangana</p>
          <h1 id="home-title">GI-sheet stencils, motor covers and custom chimneys.</h1>
          <p className={styles.heroText}>
            Time To Time manufactures GI-sheet products in Hyderabad. Explore the confirmed product categories
            or send an enquiry about your requirements.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primaryLink} href="/products">Explore products</Link>
            <Link className={styles.secondaryLink} href="/contact">Send an enquiry</Link>
          </div>
        </section>
        <section className={styles.section} aria-labelledby="products-heading">
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>Our products</p><h2 id="products-heading">Explore product categories</h2></div>
            <Link href="/products">View all products</Link>
          </div>
          <ProductCards />
        </section>
        <section className={styles.section} aria-labelledby="how-to-enquire">
          <div className={styles.contentGrid}>
            <div>
              <p className={styles.eyebrow}>Start a conversation</p>
              <h2 id="how-to-enquire">Tell us what you need.</h2>
              <p className={styles.lead}>Share the product category and the details you already know. The business can discuss requirements and next steps with you.</p>
            </div>
            <div className={styles.contentPanel}>
              <h2>Enquiry-led, not online checkout</h2>
              <p>Use the enquiry form to describe your requirements. Stencil feasibility and quotation are discussed before design work begins.</p>
              <Link className={styles.primaryLink} href="/contact">Contact Time To Time</Link>
            </div>
          </div>
        </section>
      </main>
    </PublicPage>
  );
}
