import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminInput from "components/AdminInput";
import Botao from "components/Botao";
import styles from "styles/AdminCrud.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function EditarClientePage() {
  const router = useRouter();
  const { id } = router.query;

  const { data, error, isLoading } = useSWR(
    id ? `/api/v1/clientes/${id}` : null,
    fetcher,
  );

  const [form, setForm] = useState({
    nome: "",
    telefone: "",
    email: "",
  });
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (data && !data.status_code) {
      setForm({
        nome: data.nome || "",
        telefone: data.telefone || "",
        email: data.email || "",
      });
    }
  }, [data]);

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
      const response = await fetch(`/api/v1/clientes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: form.nome.trim(),
          telefone: form.telefone.trim(),
          email: form.email.trim() || null,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        setErros({ geral: responseData.message || "Erro ao atualizar." });
        setCarregando(false);
        return;
      }

      router.push("/admin/clientes");
    } catch (err) {
      setErros({ geral: "Erro de conexao. Tente novamente." });
      setCarregando(false);
    }
  }

  if (isLoading || !id) {
    return (
      <AdminLayout titulo="Editar Cliente">
        <div className={styles.loading}>Carregando...</div>
      </AdminLayout>
    );
  }

  if (error || data?.status_code) {
    return (
      <AdminLayout titulo="Editar Cliente">
        <div className={styles.erro}>Cliente nao encontrado.</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout titulo="Editar Cliente">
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
            {carregando ? "Salvando..." : "Salvar Alteracoes"}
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
