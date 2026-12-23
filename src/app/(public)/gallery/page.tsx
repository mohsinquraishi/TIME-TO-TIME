import Link from "next/link";
import { PageIntro, PublicPage, publicStyles as styles } from "@/components/public/site";

export const metadata = {
  title: "Gallery",
  description: "The Time To Time product gallery. Approved product photographs will be added when available.",
};

export default function GalleryPage() {
  return (
    <PublicPage>
      <main id="main-content" className={styles.main}>
        <PageIntro eyebrow="Gallery" title="Product gallery" description="A place to view approved photographs of Time To Time products." />
        <section className={styles.emptyGallery} aria-labelledby="gallery-empty-heading">
          <h2 id="gallery-empty-heading">No approved product photographs are available yet.</h2>
          <p>Product photographs will appear here after they have been reviewed and approved for publication.</p>
          <p><Link href="/products">Explore the product categories</Link> or <Link href="/contact">send an enquiry</Link>.</p>
        </section>
      </main>
    </PublicPage>
  );
}
