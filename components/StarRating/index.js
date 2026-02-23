import { useState } from "react";
import styles from "./StarRating.module.css";

export default function StarRating({ valor = 0, onChange, readOnly = false }) {
  const [hover, setHover] = useState(0);

  return (
    <div className={styles.container}>
      {[1, 2, 3, 4, 5].map((estrela) => {
        const preenchida = estrela <= (hover || valor);

        return (
          <button
            key={estrela}
            type="button"
            className={`${styles.estrela} ${preenchida ? styles.preenchida : styles.vazia}`}
            onClick={() => !readOnly && onChange && onChange(estrela)}
            onMouseEnter={() => !readOnly && setHover(estrela)}
            onMouseLeave={() => !readOnly && setHover(0)}
            disabled={readOnly}
            aria-label={`${estrela} estrela${estrela > 1 ? "s" : ""}`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
