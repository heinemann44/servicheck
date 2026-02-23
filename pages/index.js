import { useState } from "react";
import { useRouter } from "next/router";
import { IMaskInput } from "react-imask";
import Head from "next/head";
import styles from "styles/Login.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [telefone, setTelefone] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setErro("");

    if (telefone.length < 15) {
      setErro("Informe o telefone completo.");
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telefone }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErro(data.message || "Erro ao realizar login.");
        setCarregando(false);
        return;
      }

      if (data.ordens && data.ordens.length === 1) {
        router.push(`/relatorio/${data.ordens[0].id}`);
      } else if (data.ordens && data.ordens.length > 1) {
        router.push(`/relatorio/${data.ordens[0].id}`);
      } else {
        setErro("Nenhuma ordem de servico encontrada.");
        setCarregando(false);
      }
    } catch {
      setErro("Erro de conexao. Tente novamente.");
      setCarregando(false);
    }
  }

  return (
    <>
      <Head>
        <title>ServiCheck - Login</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div className={styles.pagina}>
        <div className={styles.painelImagem}>
          <img
            src="/images/bg-mecanico.svg"
            alt=""
            className={styles.bgImagem}
          />
          <div className={styles.overlay} />
        </div>

        <div className={styles.painelFormulario}>
          <form className={styles.formulario} onSubmit={handleSubmit}>
            <img
              src="/images/logo-servicheck.svg"
              alt="ServiCheck"
              className={styles.logo}
            />

            <div className={styles.saudacao}>
              <h1 className={styles.titulo}>Ola,</h1>
              <p className={styles.subtitulo}>
                Para acompanhar a manutencao do seu veiculo, confirme seu
                celular:
              </p>
            </div>

            <div className={styles.campoContainer}>
              <IMaskInput
                mask="(00) 00000-0000"
                value={telefone}
                onAccept={(value) => {
                  setTelefone(value);
                  setErro("");
                }}
                placeholder="(00) 00000-0000"
                className={`${styles.campo} ${erro ? styles.campoErro : ""}`}
                type="tel"
                inputMode="numeric"
              />
              {erro && <p className={styles.erro}>{erro}</p>}
            </div>

            <button
              type="submit"
              className={styles.botaoEntrar}
              disabled={carregando}
            >
              {carregando ? "ENTRANDO..." : "ENTRAR"}
            </button>

            <p className={styles.termos}>
              Ao confirmar, voce concorda com nossos Termos de Uso e Politica de
              Privacidade.
            </p>
          </form>
        </div>
      </div>
    </>
  );
}
