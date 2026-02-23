import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminTable from "components/AdminTable";
import AdminInput from "components/AdminInput";
import AdminSelect from "components/AdminSelect";
import AdminModal from "components/AdminModal";
import Botao from "components/Botao";
import styles from "styles/AdminCrud.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

const colunas = [
  { key: "placa", label: "Placa" },
  {
    key: "marca",
    label: "Veiculo",
    render: (_, item) => `${item.marca} ${item.modelo}`,
  },
  { key: "cor", label: "Cor" },
  {
    key: "ano_fabricacao",
    label: "Ano",
    render: (val, item) => `${val}/${item.ano_modelo}`,
  },
];

export default function VeiculosPage() {
  const [clienteId, setClienteId] = useState("");
  const [busca, setBusca] = useState("");
  const [excluindo, setExcluindo] = useState(null);
  const [carregandoExcluir, setCarregandoExcluir] = useState(false);

  const { data: clientes } = useSWR("/api/v1/clientes", fetcher);
  const { data: veiculos, isLoading, mutate } = useSWR(
    clienteId ? `/api/v1/veiculos?cliente_id=${clienteId}` : null,
    fetcher,
  );

  const clientesOptions =
    clientes?.map?.((c) => ({
      value: c.id,
      label: `${c.nome} - ${c.telefone}`,
    })) || [];

  async function handleExcluir() {
    if (!excluindo) return;
    setCarregandoExcluir(true);

    try {
      const response = await fetch(`/api/v1/veiculos/${excluindo.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        mutate();
        setExcluindo(null);
      }
    } catch (e) {
      console.error("Erro ao excluir:", e);
    }

    setCarregandoExcluir(false);
  }

  const veiculosFiltrados =
    veiculos?.filter?.(
      (v) =>
        v.placa.toLowerCase().includes(busca.toLowerCase()) ||
        v.marca.toLowerCase().includes(busca.toLowerCase()) ||
        v.modelo.toLowerCase().includes(busca.toLowerCase()),
    ) || [];

  return (
    <AdminLayout titulo="Veiculos">
      <div className={styles.cabecalho}>
        <div className={styles.busca}>
          <AdminSelect
            name="cliente"
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            options={clientesOptions}
            placeholder="Selecione um cliente..."
          />
        </div>
        <Link href="/admin/veiculos/novo">
          <Botao variante="primario">+ Novo Veiculo</Botao>
        </Link>
      </div>

      {clienteId && (
        <div style={{ marginBottom: 16, maxWidth: 400 }}>
          <AdminInput
            name="busca"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por placa, marca ou modelo..."
          />
        </div>
      )}

      {!clienteId ? (
        <div className={styles.loading}>
          Selecione um cliente para ver seus veiculos.
        </div>
      ) : isLoading ? (
        <div className={styles.loading}>Carregando...</div>
      ) : (
        <AdminTable
          colunas={colunas}
          dados={veiculosFiltrados}
          vazio="Nenhum veiculo encontrado para este cliente."
          acoes={(item) => (
            <>
              <Link href={`/admin/veiculos/${item.id}`}>
                <Botao variante="outline">Editar</Botao>
              </Link>
              <Botao variante="outline" onClick={() => setExcluindo(item)}>
                Excluir
              </Botao>
            </>
          )}
        />
      )}

      <AdminModal
        aberto={!!excluindo}
        onFechar={() => setExcluindo(null)}
        titulo="Excluir Veiculo"
        onConfirmar={handleExcluir}
        textoBotaoConfirmar="Excluir"
        variante="outline"
        carregando={carregandoExcluir}
      >
        <p>
          Tem certeza que deseja excluir o veiculo{" "}
          <strong>
            {excluindo?.marca} {excluindo?.modelo} - {excluindo?.placa}
          </strong>
          ?
        </p>
        <p>Esta acao nao pode ser desfeita.</p>
      </AdminModal>
    </AdminLayout>
  );
}
