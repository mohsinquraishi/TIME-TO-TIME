import { notFound } from "next/navigation";
import { PageIntro, ProductEnquiryLink, ProductFacts, publicStyles as styles } from "@/components/public/site";
import { getPublicProduct } from "@/features/public-catalogue/catalogue";

export const metadata = {
  title: "Custom GI-sheet chimneys",
  description: "Custom GI-sheet chimneys for Hyderabad sites. A site measurement is required.",
};

export default function ChimneysPage() {
  const product = getPublicProduct("chimneys");
  if (!product) notFound();
  return (
    
      <main id="main-content" className={styles.main}>
        <PageIntro eyebrow="Products / Chimneys" title={product.name} description="Time To Time makes custom GI-sheet chimneys. A site measurement is required before a quotation can be prepared." />
        <div className={styles.contentGrid}>
          <section className={styles.contentPanel}>
            <h2>Before you enquire</h2>
            <ProductFacts facts={product.facts} />
          </section>
          <aside className={styles.contentPanel}>
            <h2>Request a chimney discussion</h2>
            <p>Share your area in Hyderabad and a short description of the site requirement.</p>
            <ProductEnquiryLink href="/contact?product=chimneys">Enquire about a chimney</ProductEnquiryLink>
          </aside>
        </div>
      </main>
    
  );
}
