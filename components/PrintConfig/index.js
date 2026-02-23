import Accordion from "components/Accordion";
import styles from "./PrintConfig.module.css";

const secoes = [
  { key: "dadosVeiculo", label: "Dados do veiculo" },
  { key: "checklistEntrada", label: "Checklist de entrada" },
  { key: "checklistTecnico", label: "Checklist tecnico" },
  { key: "fotosServico", label: "Fotos do servico" },
  { key: "qrCode", label: "QR Code" },
  { key: "dadosProprietario", label: "Dados do proprietario" },
];

export default function PrintConfig({ config, onConfigChange }) {
  function handleColunas(colunas) {
    onConfigChange({ ...config, colunasFotos: colunas });
  }

  function handleSecao(key) {
    onConfigChange({
      ...config,
      secoesVisiveis: {
        ...config.secoesVisiveis,
        [key]: !config.secoesVisiveis[key],
      },
    });
  }

  return (
    <div className={styles.container}>
      <Accordion titulo="QUANTIDADE DE FOTOS POR PAGINA" aberto={true}>
        <div className={styles.opcoesColunas}>
          <button
            type="button"
            className={`${styles.opcaoColuna} ${config.colunasFotos === 2 ? styles.selecionado : ""}`}
            onClick={() => handleColunas(2)}
          >
            <div className={styles.previewGrid} style={{ "--cols": 2 }}>
              <span className={styles.previewItem} />
              <span className={styles.previewItem} />
            </div>
            <span className={styles.opcaoLabel}>02 COLUNAS</span>
          </button>

          <button
            type="button"
            className={`${styles.opcaoColuna} ${config.colunasFotos === 4 ? styles.selecionado : ""}`}
            onClick={() => handleColunas(4)}
          >
            <div className={styles.previewGrid} style={{ "--cols": 4 }}>
              <span className={styles.previewItem} />
              <span className={styles.previewItem} />
              <span className={styles.previewItem} />
              <span className={styles.previewItem} />
            </div>
            <span className={styles.opcaoLabel}>04 COLUNAS</span>
          </button>
        </div>
      </Accordion>

      <Accordion titulo="INFORMACOES VISIVEIS">
        <div className={styles.checkboxes}>
          {secoes.map((secao) => (
            <label key={secao.key} className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={config.secoesVisiveis[secao.key] !== false}
                onChange={() => handleSecao(secao.key)}
                className={styles.checkbox}
              />
              {secao.label}
            </label>
          ))}
        </div>
      </Accordion>
    </div>
  );
}
