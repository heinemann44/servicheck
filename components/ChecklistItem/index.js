import styles from "./ChecklistItem.module.css";

const statusConfig = {
  APROVADO: { icon: "✓", className: "aprovado" },
  REPROVADO: { icon: "✗", className: "reprovado" },
  NAO_VERIFICADO: { icon: "–", className: "naoVerificado" },
};

export default function ChecklistItem({ nome, status }) {
  const config = statusConfig[status] || statusConfig.NAO_VERIFICADO;

  return (
    <div className={styles.item}>
      <span className={`${styles.icone} ${styles[config.className]}`}>
        {config.icon}
      </span>
      <span className={styles.nome}>{nome}</span>
    </div>
  );
}
