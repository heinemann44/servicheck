import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminInput from "components/AdminInput";
import AdminSelect from "components/AdminSelect";
import Botao from "components/Botao";
import styles from "styles/AdminCrud.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function NovaOrdemPage() {
  const router = useRouter();
  const [clienteId, setClienteId] = useState("");

  const { data: clientes } = useSWR("/api/v1/clientes", fetcher);
  const { data: veiculos } = useSWR(
    clienteId ? `/api/v1/veiculos?cliente_id=${clienteId}` : null,
    fetcher,
  );

  const [form, setForm] = useState({
    veiculo_id: "",
    data_entrada: "",
    previsao_entrega: "",
    observacoes: "",
  });
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(false);

  const clientesOptions =
    clientes?.map?.((c) => ({
      value: c.id,
      label: `${c.nome} - ${c.telefone}`,
    })) || [];

  const veiculosOptions =
    veiculos?.map?.((v) => ({
      value: v.id,
      label: `${v.marca} ${v.modelo} - ${v.placa}`,
    })) || [];

  useEffect(() => {
    setForm((prev) => ({ ...prev, veiculo_id: "" }));
  }, [clienteId]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErros((prev) => ({ ...prev, [name]: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const novosErros = {};
    if (!clienteId) novosErros.cliente_id = "Cliente e obrigatorio";
    if (!form.veiculo_id) novosErros.veiculo_id = "Veiculo e obrigatorio";

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch("/api/v1/ordens-servico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente_id: clienteId,
          veiculo_id: form.veiculo_id,
          data_entrada: form.data_entrada || new Date().toISOString(),
          previsao_entrega: form.previsao_entrega || null,
          observacoes: form.observacoes.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErros({ geral: data.message || "Erro ao criar ordem." });
        setCarregando(false);
        return;
      }

      router.push(`/admin/ordens/${data.id}`);
    } catch (err) {
      setErros({ geral: "Erro de conexao. Tente novamente." });
      setCarregando(false);
    }
  }

  return (
    <AdminLayout titulo="Nova Ordem de Servico">
      <Link href="/admin/ordens" className={styles.voltar}>
        ← Voltar para lista
      </Link>

      <form onSubmit={handleSubmit} className={styles.formulario}>
        <div className={styles.formularioCampos}>
          <AdminSelect
            label="Cliente"
            name="cliente_id"
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            options={clientesOptions}
            placeholder="Selecione o cliente..."
            erro={erros.cliente_id}
            required
            disabled={carregando}
          />

          <AdminSelect
            label="Veiculo"
            name="veiculo_id"
            value={form.veiculo_id}
            onChange={handleChange}
            options={veiculosOptions}
            placeholder={
              clienteId
                ? "Selecione o veiculo..."
                : "Selecione um cliente primeiro"
            }
            erro={erros.veiculo_id}
            required
            disabled={!clienteId || carregando}
          />

          <div className={styles.formularioLinha}>
            <AdminInput
              label="Data de Entrada"
              name="data_entrada"
              type="datetime-local"
              value={form.data_entrada}
              onChange={handleChange}
              disabled={carregando}
            />

            <AdminInput
              label="Previsao de Entrega"
              name="previsao_entrega"
              type="datetime-local"
              value={form.previsao_entrega}
              onChange={handleChange}
              disabled={carregando}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: 6,
                fontSize: "0.875rem",
                fontWeight: 500,
              }}
            >
              Observacoes
            </label>
            <textarea
              name="observacoes"
              value={form.observacoes}
              onChange={handleChange}
              placeholder="Observacoes sobre o servico..."
              disabled={carregando}
              rows={3}
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: "0.95rem",
                fontFamily: "var(--fonte-principal)",
                border: "1px solid var(--cor-borda)",
                borderRadius: "var(--border-radius)",
                resize: "vertical",
              }}
            />
          </div>
        </div>

        {erros.geral && <p className={styles.erro}>{erros.geral}</p>}

        <div className={styles.formularioBotoes}>
          <Botao type="submit" variante="primario" disabled={carregando}>
            {carregando ? "Criando..." : "Criar Ordem"}
          </Botao>
          <Link href="/admin/ordens">
            <Botao variante="outline" disabled={carregando}>
              Cancelar
            </Botao>
          </Link>
        </div>
      </form>
    </AdminLayout>
  );
}
