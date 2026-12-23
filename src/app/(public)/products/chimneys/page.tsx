import { PageIntro, ProductEnquiryLink, ProductFacts, PublicPage, publicStyles as styles } from "@/components/public/site";

export const metadata = {
  title: "Custom GI-sheet chimneys",
  description: "Custom GI-sheet chimneys for Hyderabad sites. A site measurement is required.",
};

export default function ChimneysPage() {
  return (
    <PublicPage>
      <main id="main-content" className={styles.main}>
        <PageIntro eyebrow="Products / Chimneys" title="Custom GI-sheet chimneys" description="Time To Time makes custom GI-sheet chimneys. A site measurement is required before a quotation can be prepared." />
        <div className={styles.contentGrid}>
          <section className={styles.contentPanel}>
            <h2>Before you enquire</h2>
            <ProductFacts facts={["Custom GI-sheet chimney requirements.", "A site measurement is required.", "Chimney service is available in Hyderabad only."]} />
          </section>
          <aside className={styles.contentPanel}>
            <h2>Request a chimney discussion</h2>
            <p>Share your area in Hyderabad and a short description of the site requirement.</p>
            <ProductEnquiryLink href="/contact?product=chimneys">Enquire about a chimney</ProductEnquiryLink>
          </aside>
        </div>
      </main>
    </PublicPage>
  );
}
