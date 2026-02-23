import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminInput from "components/AdminInput";
import AdminSelect from "components/AdminSelect";
import Botao from "components/Botao";
import styles from "styles/AdminCrud.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function NovoVeiculoPage() {
  const router = useRouter();
  const { data: clientes } = useSWR("/api/v1/clientes", fetcher);

  const [form, setForm] = useState({
    cliente_id: "",
    placa: "",
    marca: "",
    modelo: "",
    cor: "",
    ano_fabricacao: "",
    ano_modelo: "",
    chassi: "",
  });
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(false);

  const clientesOptions =
    clientes?.map?.((c) => ({
      value: c.id,
      label: `${c.nome} - ${c.telefone}`,
    })) || [];

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErros((prev) => ({ ...prev, [name]: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const novosErros = {};
    if (!form.cliente_id) novosErros.cliente_id = "Cliente e obrigatorio";
    if (!form.placa.trim()) novosErros.placa = "Placa e obrigatoria";
    if (!form.marca.trim()) novosErros.marca = "Marca e obrigatoria";
    if (!form.modelo.trim()) novosErros.modelo = "Modelo e obrigatorio";

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch("/api/v1/veiculos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente_id: form.cliente_id,
          placa: form.placa.trim().toUpperCase(),
          marca: form.marca.trim().toUpperCase(),
          modelo: form.modelo.trim().toUpperCase(),
          cor: form.cor.trim().toUpperCase() || null,
          ano_fabricacao: form.ano_fabricacao
            ? parseInt(form.ano_fabricacao, 10)
            : null,
          ano_modelo: form.ano_modelo ? parseInt(form.ano_modelo, 10) : null,
          chassi: form.chassi.trim().toUpperCase() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErros({ geral: data.message || "Erro ao criar veiculo." });
        setCarregando(false);
        return;
      }

      router.push("/admin/veiculos");
    } catch (err) {
      setErros({ geral: "Erro de conexao. Tente novamente." });
      setCarregando(false);
    }
  }

  return (
    <AdminLayout titulo="Novo Veiculo">
      <Link href="/admin/veiculos" className={styles.voltar}>
        ← Voltar para lista
      </Link>

      <form onSubmit={handleSubmit} className={styles.formulario}>
        <div className={styles.formularioCampos}>
          <AdminSelect
            label="Cliente"
            name="cliente_id"
            value={form.cliente_id}
            onChange={handleChange}
            options={clientesOptions}
            placeholder="Selecione o cliente..."
            erro={erros.cliente_id}
            required
            disabled={carregando}
          />

          <div className={styles.formularioLinha}>
            <AdminInput
              label="Placa"
              name="placa"
              value={form.placa}
              onChange={handleChange}
              placeholder="ABC1D23"
              mascara="AAA0A00"
              erro={erros.placa}
              required
              disabled={carregando}
            />

            <AdminInput
              label="Cor"
              name="cor"
              value={form.cor}
              onChange={handleChange}
              placeholder="BRANCO"
              disabled={carregando}
            />
          </div>

          <div className={styles.formularioLinha}>
            <AdminInput
              label="Marca"
              name="marca"
              value={form.marca}
              onChange={handleChange}
              placeholder="FIAT"
              erro={erros.marca}
              required
              disabled={carregando}
            />

            <AdminInput
              label="Modelo"
              name="modelo"
              value={form.modelo}
              onChange={handleChange}
              placeholder="UNO"
              erro={erros.modelo}
              required
              disabled={carregando}
            />
          </div>

          <div className={styles.formularioLinha}>
            <AdminInput
              label="Ano Fabricacao"
              name="ano_fabricacao"
              type="number"
              value={form.ano_fabricacao}
              onChange={handleChange}
              placeholder="2020"
              disabled={carregando}
            />

            <AdminInput
              label="Ano Modelo"
              name="ano_modelo"
              type="number"
              value={form.ano_modelo}
              onChange={handleChange}
              placeholder="2021"
              disabled={carregando}
            />
          </div>

          <AdminInput
            label="Chassi"
            name="chassi"
            value={form.chassi}
            onChange={handleChange}
            placeholder="9BWAA05U5JT000001"
            disabled={carregando}
          />
        </div>

        {erros.geral && <p className={styles.erro}>{erros.geral}</p>}

        <div className={styles.formularioBotoes}>
          <Botao type="submit" variante="primario" disabled={carregando}>
            {carregando ? "Salvando..." : "Salvar Veiculo"}
          </Botao>
          <Link href="/admin/veiculos">
            <Botao variante="outline" disabled={carregando}>
              Cancelar
            </Botao>
          </Link>
        </div>
      </form>
    </AdminLayout>
  );
}
