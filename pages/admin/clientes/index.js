import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminTable from "components/AdminTable";
import AdminInput from "components/AdminInput";
import AdminModal from "components/AdminModal";
import Botao from "components/Botao";
import styles from "styles/AdminCrud.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

const colunas = [
  { key: "nome", label: "Nome" },
  { key: "telefone", label: "Telefone" },
  { key: "email", label: "Email", render: (val) => val || "—" },
];

export default function ClientesPage() {
  const { data, error, isLoading, mutate } = useSWR(
    "/api/v1/clientes",
    fetcher,
  );
  const [busca, setBusca] = useState("");
  const [excluindo, setExcluindo] = useState(null);
  const [carregandoExcluir, setCarregandoExcluir] = useState(false);

  async function handleExcluir() {
    if (!excluindo) return;
    setCarregandoExcluir(true);

    try {
      const response = await fetch(`/api/v1/clientes/${excluindo.id}`, {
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

  if (isLoading) {
    return (
      <AdminLayout titulo="Clientes">
        <div className={styles.loading}>Carregando...</div>
      </AdminLayout>
    );
  }

  if (error || data?.status_code) {
    return (
      <AdminLayout titulo="Clientes">
        <div className={styles.erro}>Erro ao carregar clientes.</div>
      </AdminLayout>
    );
  }

  const clientesFiltrados = data.filter(
    (c) =>
      c.nome.toLowerCase().includes(busca.toLowerCase()) ||
      c.telefone.includes(busca),
  );

  return (
    <AdminLayout titulo="Clientes">
      <div className={styles.cabecalho}>
        <div className={styles.busca}>
          <AdminInput
            name="busca"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou telefone..."
          />
        </div>
        <Link href="/admin/clientes/novo">
          <Botao variante="primario">+ Novo Cliente</Botao>
        </Link>
      </div>

      <AdminTable
        colunas={colunas}
        dados={clientesFiltrados}
        vazio="Nenhum cliente encontrado."
        acoes={(item) => (
          <>
            <Link href={`/admin/clientes/${item.id}`}>
              <Botao variante="outline">Editar</Botao>
            </Link>
            <Botao variante="outline" onClick={() => setExcluindo(item)}>
              Excluir
            </Botao>
          </>
        )}
      />

      <AdminModal
        aberto={!!excluindo}
        onFechar={() => setExcluindo(null)}
        titulo="Excluir Cliente"
        onConfirmar={handleExcluir}
        textoBotaoConfirmar="Excluir"
        variante="outline"
        carregando={carregandoExcluir}
      >
        <p>
          Tem certeza que deseja excluir o cliente{" "}
          <strong>{excluindo?.nome}</strong>?
        </p>
        <p>Esta acao nao pode ser desfeita.</p>
      </AdminModal>
    </AdminLayout>
  );
}
