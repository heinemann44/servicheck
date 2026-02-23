import styles from "./Header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>
      <img
        src="/images/logo-servicheck.svg"
        alt="ServiCheck"
        className={styles.logo}
      />
    </header>
  );
}
