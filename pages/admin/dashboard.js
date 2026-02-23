import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminCard from "components/AdminCard";
import AdminTable from "components/AdminTable";
import Botao from "components/Botao";
import styles from "styles/AdminDashboard.module.css";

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

const colunasOrdens = [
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
    render: (val) => <span className={styles[val]}>{formatarStatus(val)}</span>,
  },
];

export default function DashboardPage() {
  const { data, error, isLoading } = useSWR("/api/v1/dashboard", fetcher);

  if (isLoading) {
    return (
      <AdminLayout titulo="Dashboard">
        <div className={styles.loading}>Carregando...</div>
      </AdminLayout>
    );
  }

  if (error || data?.status_code) {
    return (
      <AdminLayout titulo="Dashboard">
        <div className={styles.erro}>Erro ao carregar dados.</div>
      </AdminLayout>
    );
  }

  const { estatisticas, ordensRecentes } = data;

  return (
    <AdminLayout titulo="Dashboard">
      <div className={styles.cards}>
        <AdminCard
          titulo="Total de Clientes"
          valor={estatisticas.totalClientes}
          icone="👥"
          cor="selecao"
        />
        <AdminCard
          titulo="Total de Veiculos"
          valor={estatisticas.totalVeiculos}
          icone="🚗"
          cor="selecao"
        />
        <AdminCard
          titulo="Ordens Abertas"
          valor={estatisticas.ordensAbertas}
          icone="📋"
          cor="alerta"
        />
        <AdminCard
          titulo="Ordens Finalizadas"
          valor={estatisticas.ordensFinalizadas}
          icone="✅"
          cor="primaria"
        />
      </div>

      <div className={styles.secao}>
        <div className={styles.secaoCabecalho}>
          <h2 className={styles.secaoTitulo}>Ordens Recentes</h2>
          <Link href="/admin/ordens">
            <Botao variante="outline">Ver todas</Botao>
          </Link>
        </div>

        <AdminTable
          colunas={colunasOrdens}
          dados={ordensRecentes}
          vazio="Nenhuma ordem de servico encontrada."
          acoes={(item) => (
            <Link href={`/admin/ordens/${item.id}`}>
              <Botao variante="outline">Ver</Botao>
            </Link>
          )}
        />
      </div>
    </AdminLayout>
  );
}
