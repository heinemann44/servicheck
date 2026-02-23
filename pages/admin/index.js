import { useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import styles from "styles/AdminLogin.module.css";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");

    if (!email || !senha) {
      setErro("Preencha email e senha.");
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch("/api/v1/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: senha }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErro(data.message || "Erro ao fazer login.");
        setCarregando(false);
        return;
      }

      router.push("/admin/dashboard");
    } catch (err) {
      setErro("Erro de conexao. Tente novamente.");
      setCarregando(false);
    }
  }

  return (
    <>
      <Head>
        <title>Admin Login - ServiCheck</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div className={styles.pagina}>
        <div className={styles.card}>
          <div className={styles.logo}>
            <img src="/images/logo-servicheck.svg" alt="ServiCheck" />
          </div>

          <h1 className={styles.titulo}>Painel Administrativo</h1>
          <p className={styles.subtitulo}>
            Faca login para acessar o sistema de gestao
          </p>

          <form onSubmit={handleSubmit} className={styles.formulario}>
            <div className={styles.campo}>
              <label htmlFor="email" className={styles.label}>
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className={styles.input}
                disabled={carregando}
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="senha" className={styles.label}>
                Senha
              </label>
              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                className={styles.input}
                disabled={carregando}
              />
            </div>

            {erro && <p className={styles.erro}>{erro}</p>}

            <button
              type="submit"
              className={styles.botao}
              disabled={carregando}
            >
              {carregando ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
