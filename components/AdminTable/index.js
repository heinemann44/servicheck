import styles from "./AdminTable.module.css";

export default function AdminTable({ colunas, dados, acoes, vazio }) {
  if (!dados || dados.length === 0) {
    return (
      <div className={styles.vazio}>
        {vazio || "Nenhum registro encontrado."}
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <table className={styles.tabela}>
        <thead>
          <tr>
            {colunas.map((col) => (
              <th key={col.key} className={styles.th}>
                {col.label}
              </th>
            ))}
            {acoes && <th className={styles.th}>Acoes</th>}
          </tr>
        </thead>
        <tbody>
          {dados.map((item, index) => (
            <tr key={item.id || index} className={styles.tr}>
              {colunas.map((col) => (
                <td key={col.key} className={styles.td} data-label={col.label}>
                  {col.render ? col.render(item[col.key], item) : item[col.key]}
                </td>
              ))}
              {acoes && (
                <td className={styles.td} data-label="Acoes">
                  <div className={styles.acoes}>{acoes(item)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
