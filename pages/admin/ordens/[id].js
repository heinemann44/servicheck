import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import AdminLayout from "components/AdminLayout";
import AdminInput from "components/AdminInput";
import AdminSelect from "components/AdminSelect";
import AdminModal from "components/AdminModal";
import Botao from "components/Botao";
import ChecklistItem from "components/ChecklistItem";
import styles from "styles/AdminOrdem.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

const statusOptions = [
  { value: "NAO_FINALIZADO", label: "Nao Finalizado" },
  { value: "EM_ANDAMENTO", label: "Em Andamento" },
  { value: "FINALIZADO", label: "Finalizado" },
];

const statusItemOptions = [
  { value: "NAO_VERIFICADO", label: "Nao Verificado" },
  { value: "APROVADO", label: "Aprovado" },
  { value: "REPROVADO", label: "Reprovado" },
];

function categoriaNome(categoria) {
  return categoria === "CHECKLIST_ENTRADA"
    ? "Checklist de Entrada"
    : "Tecnica de Desempenho";
}

function ItemDetalhes({ item, onSalvar }) {
  const [imagemAntes, setImagemAntes] = useState(item.imagem_antes || "");
  const [imagemDepois, setImagemDepois] = useState(item.imagem_depois || "");
  const [anotacao, setAnotacao] = useState(item.anotacao || "");
  const [salvando, setSalvando] = useState(false);

  async function handleSalvar() {
    setSalvando(true);
    await onSalvar(item.id, {
      imagem_antes: imagemAntes || null,
      imagem_depois: imagemDepois || null,
      anotacao: anotacao || null,
    });
    setSalvando(false);
  }

  return (
    <div className={styles.itemDetalhes}>
      <div className={styles.imagensRow}>
        <div className={styles.imagemCampo}>
          <label className={styles.imagemLabel}>Imagem Antes</label>
          <input
            type="text"
            value={imagemAntes}
            onChange={(e) => setImagemAntes(e.target.value)}
            placeholder="URL da imagem antes"
            className={styles.imagemInput}
          />
          {imagemAntes && (
            <img
              src={imagemAntes}
              alt="Antes"
              className={styles.imagemPreview}
            />
          )}
        </div>
        <div className={styles.imagemCampo}>
          <label className={styles.imagemLabel}>Imagem Depois</label>
          <input
            type="text"
            value={imagemDepois}
            onChange={(e) => setImagemDepois(e.target.value)}
            placeholder="URL da imagem depois"
            className={styles.imagemInput}
          />
          {imagemDepois && (
            <img
              src={imagemDepois}
              alt="Depois"
              className={styles.imagemPreview}
            />
          )}
        </div>
      </div>

      <div className={styles.anotacaoCampo}>
        <label className={styles.imagemLabel}>Anotacao</label>
        <textarea
          value={anotacao}
          onChange={(e) => setAnotacao(e.target.value)}
          placeholder="Observacoes sobre este item..."
          className={styles.anotacaoInput}
          rows={3}
        />
      </div>

      <div className={styles.detalhesFooter}>
        <Botao variante="primario" onClick={handleSalvar} disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar Detalhes"}
        </Botao>
      </div>
    </div>
  );
}

export default function GerenciarOrdemPage() {
  const router = useRouter();
  const { id } = router.query;

  const {
    data: ordem,
    error,
    isLoading,
    mutate,
  } = useSWR(id ? `/api/v1/ordens-servico/${id}` : null, fetcher);

  const [status, setStatus] = useState("");
  const [salvandoStatus, setSalvandoStatus] = useState(false);

  // Secoes colapsaveis
  const [secoesAbertas, setSecoesAbertas] = useState({
    CHECKLIST_ENTRADA: true,
    TECNICA_DESEMPENHO: true,
  });

  // Item expandido para editar detalhes (imagens + anotacao)
  const [itemExpandido, setItemExpandido] = useState(null);

  // Modal nova foto
  const [modalFoto, setModalFoto] = useState(false);
  const [novaFoto, setNovaFoto] = useState({ url: "", legenda: "" });
  const [salvandoFoto, setSalvandoFoto] = useState(false);

  useEffect(() => {
    if (ordem && !ordem.status_code) {
      setStatus(ordem.status);
    }
  }, [ordem]);

  function toggleSecao(categoria) {
    setSecoesAbertas((prev) => ({
      ...prev,
      [categoria]: !prev[categoria],
    }));
  }

  async function handleSalvarStatus() {
    if (!status || status === ordem?.status) return;
    setSalvandoStatus(true);

    try {
      await fetch(`/api/v1/ordens-servico/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      mutate();
    } catch (e) {
      console.error(e);
    }

    setSalvandoStatus(false);
  }

  async function handleAlterarStatusItem(itemId, novoStatus) {
    try {
      await fetch(`/api/v1/ordens-servico/${id}/checklist`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_id: itemId, status: novoStatus }),
      });
      mutate();
    } catch (e) {
      console.error(e);
    }
  }

  async function handleSalvarDetalhesItem(itemId, dados) {
    try {
      await fetch(`/api/v1/ordens-servico/${id}/checklist`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_id: itemId, ...dados }),
      });
      mutate();
    } catch (e) {
      console.error(e);
    }
  }

  async function handleAdicionarFoto() {
    if (!novaFoto.url.trim()) return;
    setSalvandoFoto(true);

    try {
      await fetch(`/api/v1/ordens-servico/${id}/fotos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: novaFoto.url.trim(),
          legenda: novaFoto.legenda.trim() || null,
        }),
      });
      setNovaFoto({ url: "", legenda: "" });
      setModalFoto(false);
      mutate();
    } catch (e) {
      console.error(e);
    }

    setSalvandoFoto(false);
  }

  async function handleRemoverFoto(fotoId) {
    try {
      await fetch(`/api/v1/ordens-servico/${id}/fotos`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ foto_id: fotoId }),
      });
      mutate();
    } catch (e) {
      console.error(e);
    }
  }

  if (isLoading || !id) {
    return (
      <AdminLayout titulo="Gerenciar Ordem">
        <div className={styles.loading}>Carregando...</div>
      </AdminLayout>
    );
  }

  if (error || ordem?.status_code) {
    return (
      <AdminLayout titulo="Gerenciar Ordem">
        <div className={styles.erro}>Ordem nao encontrada.</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout titulo="Gerenciar Ordem">
      <Link href="/admin/ordens" className={styles.voltar}>
        ← Voltar para lista
      </Link>

      {/* Resumo */}
      <div className={styles.card}>
        <h2 className={styles.cardTitulo}>Resumo</h2>
        <div className={styles.resumoGrid}>
          <div>
            <span className={styles.label}>Cliente</span>
            <span className={styles.valor}>{ordem.cliente.nome}</span>
          </div>
          <div>
            <span className={styles.label}>Telefone</span>
            <span className={styles.valor}>{ordem.cliente.telefone}</span>
          </div>
          <div>
            <span className={styles.label}>Veiculo</span>
            <span className={styles.valor}>
              {ordem.veiculo.marca} {ordem.veiculo.modelo}
            </span>
          </div>
          <div>
            <span className={styles.label}>Placa</span>
            <span className={styles.valor}>{ordem.veiculo.placa}</span>
          </div>
        </div>

        <div className={styles.statusRow}>
          <AdminSelect
            label="Status da Ordem"
            name="status"
            value={status || ordem.status}
            onChange={(e) => setStatus(e.target.value)}
            options={statusOptions}
          />
          <Botao
            variante="primario"
            onClick={handleSalvarStatus}
            disabled={salvandoStatus || status === ordem.status}
          >
            {salvandoStatus ? "Salvando..." : "Salvar Status"}
          </Botao>
        </div>
      </div>

      {/* Checklist */}
      <div className={styles.card}>
        <h2 className={styles.cardTitulo}>Checklist</h2>

        {ordem.checklist.length === 0 ? (
          <p className={styles.vazio}>Nenhum item no checklist.</p>
        ) : (
          ordem.checklist.map((grupo) => (
            <div key={grupo.categoria} className={styles.checklistGrupo}>
              <button
                type="button"
                className={styles.checklistCategoriaBtn}
                onClick={() => toggleSecao(grupo.categoria)}
              >
                <span>{categoriaNome(grupo.categoria)}</span>
                <span className={styles.checklistToggle}>
                  {secoesAbertas[grupo.categoria] ? "▲" : "▼"}
                </span>
              </button>

              {secoesAbertas[grupo.categoria] && (
                <div className={styles.checklistItens}>
                  {grupo.itens.map((item) => (
                    <div key={item.id} className={styles.checklistItemBloco}>
                      <div className={styles.checklistItemRow}>
                        <ChecklistItem nome={item.nome} status={item.status} />
                        <div className={styles.checklistItemAcoes}>
                          <select
                            value={item.status}
                            onChange={(e) =>
                              handleAlterarStatusItem(item.id, e.target.value)
                            }
                            className={styles.statusSelect}
                          >
                            {statusItemOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className={styles.detalhesBtn}
                            onClick={() =>
                              setItemExpandido(
                                itemExpandido === item.id ? null : item.id,
                              )
                            }
                            title="Imagens e anotacao"
                          >
                            {itemExpandido === item.id ? "−" : "+"}
                          </button>
                        </div>
                      </div>

                      {itemExpandido === item.id && (
                        <ItemDetalhes
                          item={item}
                          onSalvar={handleSalvarDetalhesItem}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Fotos */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitulo}>Fotos ({ordem.fotos.length})</h2>
          <Botao variante="outline" onClick={() => setModalFoto(true)}>
            + Adicionar Foto
          </Botao>
        </div>

        {ordem.fotos.length === 0 ? (
          <p className={styles.vazio}>Nenhuma foto adicionada.</p>
        ) : (
          <div className={styles.fotosGrid}>
            {ordem.fotos.map((foto) => (
              <div key={foto.id} className={styles.fotoItem}>
                <img src={foto.url} alt={foto.legenda || "Foto"} />
                {foto.legenda && (
                  <span className={styles.fotoLegenda}>{foto.legenda}</span>
                )}
                <button
                  type="button"
                  className={styles.fotoRemover}
                  onClick={() => handleRemoverFoto(foto.id)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Foto */}
      <AdminModal
        aberto={modalFoto}
        onFechar={() => setModalFoto(false)}
        titulo="Adicionar Foto"
        onConfirmar={handleAdicionarFoto}
        textoBotaoConfirmar="Adicionar"
        carregando={salvandoFoto}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <AdminInput
            label="URL da Foto"
            name="url"
            value={novaFoto.url}
            onChange={(e) =>
              setNovaFoto((p) => ({ ...p, url: e.target.value }))
            }
            placeholder="https://exemplo.com/foto.jpg"
          />
          <AdminInput
            label="Legenda (opcional)"
            name="legenda"
            value={novaFoto.legenda}
            onChange={(e) =>
              setNovaFoto((p) => ({ ...p, legenda: e.target.value }))
            }
            placeholder="Descricao da foto"
          />
        </div>
      </AdminModal>
    </AdminLayout>
  );
}
