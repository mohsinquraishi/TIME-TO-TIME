import { notFound } from "next/navigation";
import { PageIntro, ProductEnquiryLink, ProductFacts, publicStyles as styles } from "@/components/public/site";
import { getPublicProduct } from "@/features/public-catalogue/catalogue";

export const metadata = {
  title: "GI-sheet motor covers",
  description: "GI-sheet motor covers for 0.5 HP, 1 HP, 1.5 HP and 2 HP motor sizes.",
};

export default function MotorCoversPage() {
  const product = getPublicProduct("motor-covers");
  if (!product) notFound();
  return (
    
      <main id="main-content" className={styles.main}>
        <PageIntro eyebrow="Products / Motor covers" title={product.name} description="Time To Time makes GI-sheet motor covers for the following motor sizes." />
        <div className={styles.contentGrid}>
          <section className={styles.contentPanel}>
            <h2>Motor sizes</h2>
            <ProductFacts facts={product.facts} />
            <p>Contact the business with the motor size and quantity you need to discuss the requirements.</p>
          </section>
          <aside className={styles.contentPanel}>
            <h2>Ask about motor covers</h2>
            <p>Share the motor size and quantity in an enquiry.</p>
            <ProductEnquiryLink href="/contact?product=motor-covers">Enquire about motor covers</ProductEnquiryLink>
          </aside>
        </div>
      </main>
    
  );
}
