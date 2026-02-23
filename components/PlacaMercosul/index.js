import styles from "./PlacaMercosul.module.css";

export default function PlacaMercosul({ placa }) {
  return (
    <div className={styles.placa}>
      <div className={styles.faixaAzul}>
        <span className={styles.bandeira}>🇧🇷</span>
        <span className={styles.pais}>BRASIL</span>
      </div>
      <div className={styles.corpo}>
        <span className={styles.texto}>{placa}</span>
      </div>
    </div>
  );
}
