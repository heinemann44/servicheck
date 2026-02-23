import styles from "./AdminSelect.module.css";

export default function AdminSelect({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Selecione...",
  erro,
  disabled = false,
  required = false,
}) {
  const selectId = `select-${name}`;

  return (
    <div className={styles.container}>
      {label && (
        <label htmlFor={selectId} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`${styles.select} ${erro ? styles.selectErro : ""} ${!value ? styles.placeholder : ""}`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {erro && <span className={styles.erro}>{erro}</span>}
    </div>
  );
}
