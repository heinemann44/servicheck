import styles from "./Botao.module.css";

export default function Botao({
  children,
  variante = "primario",
  onClick,
  icone,
  type = "button",
  disabled = false,
  ...props
}) {
  const className = `${styles.botao} ${styles[variante] || styles.primario}`;

  return (
    <button
      type={type}
      className={className}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {icone && <span className={styles.icone}>{icone}</span>}
      {children}
    </button>
  );
}
