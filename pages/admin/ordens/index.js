import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminTable from "components/AdminTable";
import AdminSelect from "components/AdminSelect";
import Botao from "components/Botao";
import styles from "styles/AdminCrud.module.css";
import dashStyles from "styles/AdminDashboard.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

function formatarData(dataISO) {
  if (!dataISO) return "—";
  const d = new Date(dataISO);
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const ano = d.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

function formatarStatus(status) {
  const map = {
    NAO_FINALIZADO: "Nao Finalizado",
    EM_ANDAMENTO: "Em Andamento",
    FINALIZADO: "Finalizado",
  };
  return map[status] || status;
}

const statusOptions = [
  { value: "", label: "Todos" },
  { value: "NAO_FINALIZADO", label: "Nao Finalizado" },
  { value: "EM_ANDAMENTO", label: "Em Andamento" },
  { value: "FINALIZADO", label: "Finalizado" },
];

const colunas = [
  { key: "cliente_nome", label: "Cliente" },
  {
    key: "placa",
    label: "Veiculo",
    render: (_, item) => `${item.marca} ${item.modelo} - ${item.placa}`,
  },
  { key: "data_entrada", label: "Data", render: (val) => formatarData(val) },
  {
    key: "status",
    label: "Status",
    render: (val) => (
      <span className={dashStyles[val]}>{formatarStatus(val)}</span>
    ),
  },
];

export default function OrdensPage() {
  const [statusFiltro, setStatusFiltro] = useState("");
  const { data, error, isLoading } = useSWR("/api/v1/ordens-servico", fetcher);

  if (isLoading) {
    return (
      <AdminLayout titulo="Ordens de Servico">
        <div className={styles.loading}>Carregando...</div>
      </AdminLayout>
    );
  }

  if (error || data?.status_code) {
    return (
      <AdminLayout titulo="Ordens de Servico">
        <div className={styles.erro}>Erro ao carregar ordens.</div>
      </AdminLayout>
    );
  }

  const ordensFiltradas = statusFiltro
    ? data.filter((o) => o.status === statusFiltro)
    : data;

  return (
    <AdminLayout titulo="Ordens de Servico">
      <div className={styles.cabecalho}>
        <div className={styles.busca}>
          <AdminSelect
            name="status"
            value={statusFiltro}
            onChange={(e) => setStatusFiltro(e.target.value)}
            options={statusOptions}
            placeholder="Filtrar por status"
          />
        </div>
        <Link href="/admin/ordens/nova">
          <Botao variante="primario">+ Nova Ordem</Botao>
        </Link>
      </div>

      <AdminTable
        colunas={colunas}
        dados={ordensFiltradas}
        vazio="Nenhuma ordem de servico encontrada."
        acoes={(item) => (
          <Link href={`/admin/ordens/${item.id}`}>
            <Botao variante="outline">Gerenciar</Botao>
          </Link>
        )}
      />
    </AdminLayout>
  );
}
