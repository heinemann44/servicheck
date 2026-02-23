import { useState } from "react";
import styles from "./Accordion.module.css";

export default function Accordion({ titulo, aberto = false, children }) {
  const [expandido, setExpandido] = useState(aberto);

  return (
    <div className={styles.accordion}>
      <button
        type="button"
        className={styles.cabecalho}
        onClick={() => setExpandido(!expandido)}
        aria-expanded={expandido}
      >
        <span className={styles.titulo}>{titulo}</span>
        <span className={`${styles.chevron} ${expandido ? styles.aberto : ""}`}>
          ▼
        </span>
      </button>
      <div className={`${styles.corpo} ${expandido ? styles.visivel : ""}`}>
        <div className={styles.conteudo}>{children}</div>
      </div>
    </div>
  );
}
