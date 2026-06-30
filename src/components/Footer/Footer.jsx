import styles from './Footer.module.css';

function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.copy}>
        © {new Date().getFullYear()} vcomics DB · Proyecto de práctica
      </p>
    </footer>
  );
}

export default Footer;
