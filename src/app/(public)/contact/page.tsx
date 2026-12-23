import { EnquiryForm } from "@/components/public/enquiry-form";
import { PageIntro, PublicPage, publicStyles as styles } from "@/components/public/site";

export const metadata = {
  title: "Contact and enquiry",
  description: "Send an enquiry to Time To Time about GI-sheet stencils, motor covers or custom chimneys.",
};

type PageProps = { searchParams: Promise<{ product?: string }> };

const categoryByProduct: Record<string, "stencils" | "motor_covers" | "chimneys"> = {
  stencils: "stencils",
  "motor-covers": "motor_covers",
  chimneys: "chimneys",
};

export default async function ContactPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const initialCategory = params.product ? categoryByProduct[params.product] : undefined;
  return (
    <PublicPage>
      <main id="main-content" className={styles.main}>
        <PageIntro eyebrow="Contact" title="Send an enquiry" description="Share your contact details and tell us what you need. The enquiry will be recorded for the Time To Time team to review." />
        <div className={styles.contentGrid}>
          <section>
            <EnquiryForm initialCategory={initialCategory} />
          </section>
          <aside className={styles.contentPanel}>
            <h2>What happens next?</h2>
            <p>Your message is recorded as an enquiry. It does not create an order, quotation or payment.</p>
            <p>For stencils, requirements and feasibility are discussed before a quotation and design work.</p>
            <p>Custom GI-sheet chimneys require site measurement and are available in Hyderabad only.</p>
          </aside>
        </div>
      </main>
    </PublicPage>
  );
}
