import styles from "./public.module.css";

export default function HomePage(){
  return (
    <main id="main-content" className={styles.main}>
      <section className={styles.content} aria-labelledby="page-title">
        <p className={styles.eyebrow}>Development foundation</p>
        <h1 id="page-title" className={styles.title}>Time To Time</h1>
        <p className={styles.description}>
          The application foundation is being prepared in verified phases.
          Public business information and contact routes will be published only after the required owner approvals.
        </p>
        <p className={styles.note}>This is an internal development preview, not the public business website.</p>
      </section>
    </main>
  );
}
