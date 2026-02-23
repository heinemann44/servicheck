import { IMaskInput } from "react-imask";
import styles from "./AdminInput.module.css";

export default function AdminInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  erro,
  mascara,
  disabled = false,
  required = false,
}) {
  const inputId = `input-${name}`;

  if (mascara) {
    return (
      <div className={styles.container}>
        {label && (
          <label htmlFor={inputId} className={styles.label}>
            {label}
            {required && <span className={styles.required}>*</span>}
          </label>
        )}
        <IMaskInput
          id={inputId}
          name={name}
          mask={mascara}
          value={value}
          onAccept={(val) => onChange({ target: { name, value: val } })}
          placeholder={placeholder}
          disabled={disabled}
          className={`${styles.input} ${erro ? styles.inputErro : ""}`}
        />
        {erro && <span className={styles.erro}>{erro}</span>}
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`${styles.input} ${erro ? styles.inputErro : ""}`}
      />
      {erro && <span className={styles.erro}>{erro}</span>}
    </div>
  );
}
