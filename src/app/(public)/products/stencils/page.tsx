import { notFound } from "next/navigation";
import { PageIntro, ProductEnquiryLink, ProductFacts, publicStyles as styles } from "@/components/public/site";
import { getPublicProduct } from "@/features/public-catalogue/catalogue";

export const metadata = {
  title: "GI-sheet stencils",
  description: "GI-sheet stencils from 0.5 to 24 inches. Larger sizes may be requested; available designs are limited.",
};

export default function StencilsPage() {
  const product = getPublicProduct("stencils");
  if (!product) notFound();
  return (
    
      <main id="main-content" className={styles.main}>
        <PageIntro eyebrow="Products / Stencils" title={product.name} description="Time To Time makes GI-sheet stencils. Share the size and design requirements you have in mind so the business can discuss feasibility." />
        <div className={styles.contentGrid}>
          <section className={styles.contentPanel}>
            <h2>Stencil sizes and availability</h2>
            <ProductFacts facts={product.facts} />
            <p className={styles.note}>Stencil work is enquiry-led. Requirements, feasibility and quotation are discussed with the business before design work begins. There is no online checkout.</p>
          </section>
          <aside className={styles.contentPanel}>
            <h2>Have a stencil requirement?</h2>
            <p>Tell us the size, design and other details you already know.</p>
            <ProductEnquiryLink href="/contact?product=stencils">Enquire about stencils</ProductEnquiryLink>
          </aside>
        </div>
      </main>
    
  );
}
