import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminInput from "components/AdminInput";
import Botao from "components/Botao";
import styles from "styles/AdminCrud.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function EditarVeiculoPage() {
  const router = useRouter();
  const { id } = router.query;

  const { data, error, isLoading } = useSWR(
    id ? `/api/v1/veiculos/${id}` : null,
    fetcher,
  );

  const [form, setForm] = useState({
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

  useEffect(() => {
    if (data && !data.status_code) {
      setForm({
        placa: data.placa || "",
        marca: data.marca || "",
        modelo: data.modelo || "",
        cor: data.cor || "",
        ano_fabricacao: data.ano_fabricacao?.toString() || "",
        ano_modelo: data.ano_modelo?.toString() || "",
        chassi: data.chassi || "",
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
    if (!form.placa.trim()) novosErros.placa = "Placa e obrigatoria";
    if (!form.marca.trim()) novosErros.marca = "Marca e obrigatoria";
    if (!form.modelo.trim()) novosErros.modelo = "Modelo e obrigatorio";

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch(`/api/v1/veiculos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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

      const responseData = await response.json();

      if (!response.ok) {
        setErros({ geral: responseData.message || "Erro ao atualizar." });
        setCarregando(false);
        return;
      }

      router.push("/admin/veiculos");
    } catch (err) {
      setErros({ geral: "Erro de conexao. Tente novamente." });
      setCarregando(false);
    }
  }

  if (isLoading || !id) {
    return (
      <AdminLayout titulo="Editar Veiculo">
        <div className={styles.loading}>Carregando...</div>
      </AdminLayout>
    );
  }

  if (error || data?.status_code) {
    return (
      <AdminLayout titulo="Editar Veiculo">
        <div className={styles.erro}>Veiculo nao encontrado.</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout titulo="Editar Veiculo">
      <Link href="/admin/veiculos" className={styles.voltar}>
        ← Voltar para lista
      </Link>

      <form onSubmit={handleSubmit} className={styles.formulario}>
        <div className={styles.formularioCampos}>
          <div className={styles.formularioLinha}>
            <AdminInput
              label="Placa"
              name="placa"
              value={form.placa}
              onChange={handleChange}
              placeholder="ABC1D23"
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
            {carregando ? "Salvando..." : "Salvar Alteracoes"}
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
