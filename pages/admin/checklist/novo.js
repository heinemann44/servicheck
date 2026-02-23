import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import AdminLayout from "components/AdminLayout";
import AdminInput from "components/AdminInput";
import AdminSelect from "components/AdminSelect";
import Botao from "components/Botao";
import styles from "styles/AdminCrud.module.css";

const categoriaOptions = [
  { value: "CHECKLIST_ENTRADA", label: "Checklist de Entrada" },
  { value: "TECNICA_DESEMPENHO", label: "Tecnica de Desempenho" },
];

export default function NovoChecklistPadraoPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    categoria: "CHECKLIST_ENTRADA",
    nome: "",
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

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch("/api/v1/checklist-padrao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoria: form.categoria,
          nome: form.nome.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErros({ geral: data.message || "Erro ao criar item." });
        setCarregando(false);
        return;
      }

      router.push("/admin/checklist");
    } catch (err) {
      setErros({ geral: "Erro de conexao. Tente novamente." });
      setCarregando(false);
    }
  }

  return (
    <AdminLayout titulo="Novo Item de Checklist">
      <Link href="/admin/checklist" className={styles.voltar}>
        ← Voltar para lista
      </Link>

      <form onSubmit={handleSubmit} className={styles.formulario}>
        <div className={styles.formularioCampos}>
          <AdminSelect
            label="Categoria"
            name="categoria"
            value={form.categoria}
            onChange={handleChange}
            options={categoriaOptions}
            disabled={carregando}
          />

          <AdminInput
            label="Nome do Item"
            name="nome"
            value={form.nome}
            onChange={handleChange}
            placeholder="Ex: NIVEL DO OLEO"
            erro={erros.nome}
            required
            disabled={carregando}
          />
        </div>

        {erros.geral && <p className={styles.erro}>{erros.geral}</p>}

        <div className={styles.formularioBotoes}>
          <Botao type="submit" variante="primario" disabled={carregando}>
            {carregando ? "Salvando..." : "Salvar Item"}
          </Botao>
          <Link href="/admin/checklist">
            <Botao variante="outline" disabled={carregando}>
              Cancelar
            </Botao>
          </Link>
        </div>
      </form>
    </AdminLayout>
  );
}
