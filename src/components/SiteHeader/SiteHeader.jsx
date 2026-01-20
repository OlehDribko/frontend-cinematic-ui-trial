import styles from "./SiteHeader.module.css";

export default function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a className={styles.brand} href="#top" aria-label="Zero Limits">
          <span className={styles.brandMark} aria-hidden="true">
            ZL
          </span>
          <span className={styles.brandText}>ZERO LIMITS</span>
        </a>
      </div>
    </header>
  );
}


