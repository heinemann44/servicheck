import { QRCodeSVG } from "qrcode.react";
import styles from "./QRCodeRelatorio.module.css";

export default function QRCodeRelatorio({ url }) {
  return (
    <div className={styles.container}>
      <div className={styles.qrcode}>
        <QRCodeSVG value={url} size={150} />
      </div>
      <div className={styles.texto}>
        <p className={styles.titulo}>RELATORIO COMPLETO</p>
        <p className={styles.descricao}>
          UTILIZE A CAMERA DO CELULAR PARA ESCANEAR O QRCODE REDIRECIONADO PARA
          A PAGINA DO RELATORIO: CHECKAUTOS
        </p>
      </div>
    </div>
  );
}
