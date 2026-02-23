import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminModal from "components/AdminModal";
import Botao from "components/Botao";
import styles from "styles/AdminChecklist.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

function formatarCategoria(categoria) {
  const map = {
    CHECKLIST_ENTRADA: "Checklist de Entrada",
    TECNICA_DESEMPENHO: "Tecnica de Desempenho",
  };
  return map[categoria] || categoria;
}

export default function ChecklistPadraoPage() {
  const { data, error, isLoading, mutate } = useSWR(
    "/api/v1/checklist-padrao",
    fetcher,
  );
  const [excluindo, setExcluindo] = useState(null);
  const [carregandoExcluir, setCarregandoExcluir] = useState(false);

  async function handleExcluir() {
    if (!excluindo) return;
    setCarregandoExcluir(true);

    try {
      const response = await fetch(`/api/v1/checklist-padrao/${excluindo.id}`, {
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
      <AdminLayout titulo="Checklist Padrao">
        <div className={styles.loading}>Carregando...</div>
      </AdminLayout>
    );
  }

  if (error || data?.status_code) {
    return (
      <AdminLayout titulo="Checklist Padrao">
        <div className={styles.erro}>Erro ao carregar checklist padrao.</div>
      </AdminLayout>
    );
  }

  // Agrupar por categoria
  const itensPorCategoria = data.reduce((acc, item) => {
    if (!acc[item.categoria]) {
      acc[item.categoria] = [];
    }
    acc[item.categoria].push(item);
    return acc;
  }, {});

  const categorias = ["CHECKLIST_ENTRADA", "TECNICA_DESEMPENHO"];

  return (
    <AdminLayout titulo="Checklist Padrao">
      <div className={styles.cabecalho}>
        <p className={styles.descricao}>
          Gerencie os itens de checklist que serao aplicados automaticamente a
          cada nova ordem de servico.
        </p>
        <Link href="/admin/checklist/novo">
          <Botao variante="primario">+ Novo Item</Botao>
        </Link>
      </div>

      {data.length === 0 ? (
        <div className={styles.vazio}>
          <p>Nenhum item de checklist padrao cadastrado.</p>
          <p>Adicione itens para que novas ordens ja nascem com checklist preenchido.</p>
        </div>
      ) : (
        categorias.map((categoria) => {
          const itens = itensPorCategoria[categoria] || [];
          if (itens.length === 0) return null;

          return (
            <div key={categoria} className={styles.categoriaGrupo}>
              <h2 className={styles.categoriaTitulo}>
                {formatarCategoria(categoria)}
              </h2>
              <div className={styles.itensLista}>
                {itens.map((item, index) => (
                  <div key={item.id} className={styles.itemRow}>
                    <span className={styles.itemOrdem}>{index + 1}</span>
                    <span className={styles.itemNome}>{item.nome}</span>
                    <div className={styles.itemAcoes}>
                      <Link href={`/admin/checklist/${item.id}`}>
                        <Botao variante="outline">Editar</Botao>
                      </Link>
                      <Botao variante="outline" onClick={() => setExcluindo(item)}>
                        Excluir
                      </Botao>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}

      <AdminModal
        aberto={!!excluindo}
        onFechar={() => setExcluindo(null)}
        titulo="Excluir Item"
        onConfirmar={handleExcluir}
        textoBotaoConfirmar="Excluir"
        variante="outline"
        carregando={carregandoExcluir}
      >
        <p>
          Tem certeza que deseja excluir o item{" "}
          <strong>{excluindo?.nome}</strong>?
        </p>
        <p>Esta acao nao pode ser desfeita.</p>
      </AdminModal>
    </AdminLayout>
  );
}
