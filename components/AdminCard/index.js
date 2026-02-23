import styles from "./AdminCard.module.css";

export default function AdminCard({ titulo, valor, icone, cor = "primaria" }) {
  return (
    <div className={`${styles.card} ${styles[cor]}`}>
      <div className={styles.conteudo}>
        <span className={styles.titulo}>{titulo}</span>
        <span className={styles.valor}>{valor}</span>
      </div>
      {icone && <div className={styles.icone}>{icone}</div>}
    </div>
  );
}
