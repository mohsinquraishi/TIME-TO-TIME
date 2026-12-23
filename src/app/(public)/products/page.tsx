import { ProductCards, PageIntro, PublicPage, publicStyles as styles } from "@/components/public/site";

export const metadata = {
  title: "Products",
  description: "GI-sheet stencils, motor covers and custom chimneys from Time To Time in Hyderabad.",
};

export default function ProductsPage() {
  return (
    <PublicPage>
      <main id="main-content" className={styles.main}>
        <PageIntro eyebrow="Products" title="GI-sheet product categories" description="Explore the confirmed GI-sheet products made by Time To Time. Send an enquiry to discuss your requirements." />
        <section className={styles.section} aria-label="Product categories"><ProductCards /></section>
      </main>
    </PublicPage>
  );
}
