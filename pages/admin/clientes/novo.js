import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import AdminLayout from "components/AdminLayout";
import AdminInput from "components/AdminInput";
import Botao from "components/Botao";
import styles from "styles/AdminCrud.module.css";

export default function NovoClientePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nome: "",
    telefone: "",
    email: "",
  });
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErros((prev) => ({ ...prev, [name]: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const novosErros = {};
    if (!form.nome.trim()) novosErros.nome = "Nome e obrigatorio";
    if (!form.telefone.trim()) novosErros.telefone = "Telefone e obrigatorio";

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch("/api/v1/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: form.nome.trim(),
          telefone: form.telefone.trim(),
          email: form.email.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErros({ geral: data.message || "Erro ao criar cliente." });
        setCarregando(false);
        return;
      }

      router.push("/admin/clientes");
    } catch (err) {
      setErros({ geral: "Erro de conexao. Tente novamente." });
      setCarregando(false);
    }
  }

  return (
    <AdminLayout titulo="Novo Cliente">
      <Link href="/admin/clientes" className={styles.voltar}>
        ← Voltar para lista
      </Link>

      <form onSubmit={handleSubmit} className={styles.formulario}>
        <div className={styles.formularioCampos}>
          <AdminInput
            label="Nome"
            name="nome"
            value={form.nome}
            onChange={handleChange}
            placeholder="Nome completo"
            erro={erros.nome}
            required
            disabled={carregando}
          />

          <AdminInput
            label="Telefone"
            name="telefone"
            value={form.telefone}
            onChange={handleChange}
            placeholder="(00) 00000-0000"
            mascara="(00) 00000-0000"
            erro={erros.telefone}
            required
            disabled={carregando}
          />

          <AdminInput
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="email@exemplo.com"
            erro={erros.email}
            disabled={carregando}
          />
        </div>

        {erros.geral && <p className={styles.erro}>{erros.geral}</p>}

        <div className={styles.formularioBotoes}>
          <Botao type="submit" variante="primario" disabled={carregando}>
            {carregando ? "Salvando..." : "Salvar Cliente"}
          </Botao>
          <Link href="/admin/clientes">
            <Botao variante="outline" disabled={carregando}>
              Cancelar
            </Botao>
          </Link>
        </div>
      </form>
    </AdminLayout>
  );
}
