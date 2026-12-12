import { AppLink } from '../components/site/AppLink';
import styles from '../styles/site.module.css';

export default function NotFound() {
  return (
    <>
      <h1 className={styles.pageTitle}>Page not found</h1>
      <p className={styles.caseLockIntro}>
        This page may have moved or the link might be outdated. You can return to the homepage or
        contact me for a direct case link.
      </p>
      <div className={styles.ctaRow}>
        <AppLink className={styles.ctaLink} to="/">
          Back to homepage
        </AppLink>
        <AppLink className={styles.ctaLink} to="/contact">
          Contact
        </AppLink>
      </div>
    </>
  );
}
