import { useEffect } from "react";
import Botao from "components/Botao";
import styles from "./AdminModal.module.css";

export default function AdminModal({
  aberto,
  onFechar,
  titulo,
  children,
  onConfirmar,
  textoBotaoConfirmar = "Confirmar",
  textoBotaoCancelar = "Cancelar",
  variante = "primario",
  carregando = false,
}) {
  useEffect(() => {
    if (aberto) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [aberto]);

  if (!aberto) return null;

  return (
    <div className={styles.overlay} onClick={onFechar}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.cabecalho}>
          <h3 className={styles.titulo}>{titulo}</h3>
          <button
            type="button"
            className={styles.fechar}
            onClick={onFechar}
            aria-label="Fechar"
          >
            ×
          </button>
        </div>
        <div className={styles.corpo}>{children}</div>
        <div className={styles.rodape}>
          <Botao variante="outline" onClick={onFechar} disabled={carregando}>
            {textoBotaoCancelar}
          </Botao>
          {onConfirmar && (
            <Botao
              variante={variante}
              onClick={onConfirmar}
              disabled={carregando}
            >
              {carregando ? "Aguarde..." : textoBotaoConfirmar}
            </Botao>
          )}
        </div>
      </div>
    </div>
  );
}
