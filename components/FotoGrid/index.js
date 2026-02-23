import { useState } from "react";
import styles from "./FotoGrid.module.css";

export default function FotoGrid({ fotos = [], colunas = 3 }) {
  const [fotoAberta, setFotoAberta] = useState(null);

  if (fotos.length === 0) return null;

  return (
    <>
      <div className={styles.grid} style={{ "--colunas": colunas }}>
        {fotos.map((foto) => (
          <button
            key={foto.id || foto.url}
            className={styles.item}
            onClick={() => setFotoAberta(foto)}
            type="button"
          >
            <img
              src={foto.url}
              alt={foto.legenda || "Foto do servico"}
              className={styles.thumb}
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {fotoAberta && (
        <div
          className={styles.modal}
          onClick={() => setFotoAberta(null)}
          role="dialog"
        >
          <button
            className={styles.fechar}
            onClick={() => setFotoAberta(null)}
            type="button"
            aria-label="Fechar"
          >
            ✕
          </button>
          <img
            src={fotoAberta.url}
            alt={fotoAberta.legenda || "Foto do servico"}
            className={styles.modalImg}
            onClick={(e) => e.stopPropagation()}
          />
          {fotoAberta.legenda && (
            <p
              className={styles.modalLegenda}
              onClick={(e) => e.stopPropagation()}
            >
              {fotoAberta.legenda}
            </p>
          )}
        </div>
      )}
    </>
  );
}
