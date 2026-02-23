import { useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import useSWR from "swr";
import PlacaMercosul from "components/PlacaMercosul";
import ChecklistItem from "components/ChecklistItem";
import QRCodeRelatorio from "components/QRCodeRelatorio";
import PrintConfig from "components/PrintConfig";
import Botao from "components/Botao";
import styles from "styles/Imprimir.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

const categoriaTitulo = {
  CHECKLIST_ENTRADA: "CHECKLIST ENTRADA",
  TECNICA_DESEMPENHO: "TECNICA DE DESEMPENHO",
};

function formatarData(dataISO) {
  if (!dataISO) return "—";
  const d = new Date(dataISO);
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const ano = d.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

const configInicial = {
  colunasFotos: 2,
  secoesVisiveis: {
    dadosVeiculo: true,
    checklistEntrada: true,
    checklistTecnico: true,
    fotosServico: true,
    qrCode: true,
    dadosProprietario: true,
  },
};

export default function ImprimirPage() {
  const router = useRouter();
  const { id } = router.query;

  const {
    data: ordem,
    error,
    isLoading,
  } = useSWR(id ? `/api/v1/ordens-servico/${id}` : null, fetcher);

  const [config, setConfig] = useState(configInicial);

  function handleImprimir() {
    window.print();
  }

  function handleFechar() {
    router.push(`/relatorio/${id}`);
  }

  if (isLoading || !id) {
    return (
      <div className={styles.loading}>Carregando dados para impressao...</div>
    );
  }

  if (error || ordem?.status_code) {
    return (
      <div className={styles.loading}>
        {ordem?.message || "Erro ao carregar dados."}
      </div>
    );
  }

  const checklistEntrada = ordem.checklist?.find(
    (g) => g.categoria === "CHECKLIST_ENTRADA",
  );
  const checklistTecnico = ordem.checklist?.find(
    (g) => g.categoria === "TECNICA_DESEMPENHO",
  );

  const relatorioUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/relatorio/${id}`
      : "";

  return (
    <>
      <Head>
        <title>Imprimir Relatorio - ServiCheck</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div className={styles.pagina}>
        {/* Painel Esquerdo - Preview A4 */}
        <div className={styles.painelPreview}>
          <div className={`${styles.folhaA4} area-impressao`}>
            {/* Cabecalho da folha */}
            <div className={styles.folhaCabecalho}>
              <img
                src={ordem.oficina.logo_url}
                alt={ordem.oficina.nome}
                className={styles.folhaLogo}
              />
              <div className={styles.folhaCabecalhoTexto}>
                <p className={styles.folhaOficina}>{ordem.oficina.nome}</p>
                {ordem.oficina.endereco && (
                  <p className={styles.folhaEndereco}>
                    {ordem.oficina.endereco}
                  </p>
                )}
                {ordem.oficina.telefone && (
                  <p className={styles.folhaEndereco}>
                    {ordem.oficina.telefone}
                  </p>
                )}
              </div>
            </div>

            <h1 className={styles.folhaTitulo}>RELATORIO DE SERVICO</h1>

            <div className={styles.folhaResumo}>
              <div className={styles.folhaResumoItem}>
                <span className={styles.folhaLabel}>DATA ENTRADA</span>
                <span className={styles.folhaValor}>
                  {formatarData(ordem.data_entrada)}
                </span>
              </div>
              <div className={styles.folhaResumoItem}>
                <span className={styles.folhaLabel}>STATUS</span>
                <span className={styles.folhaValor}>
                  {ordem.status === "FINALIZADO"
                    ? "FINALIZADO"
                    : "EM ANDAMENTO"}
                </span>
              </div>
            </div>

            {/* Dados do Veiculo */}
            {config.secoesVisiveis.dadosVeiculo && (
              <div className={styles.folhaSecao}>
                <h2 className={styles.folhaSecaoTitulo}>DADOS DO VEICULO</h2>

                <div className={styles.folhaPlaca}>
                  <PlacaMercosul placa={ordem.veiculo.placa} />
                </div>

                <div className={styles.folhaDadosGrid}>
                  <div className={styles.folhaDadoItem}>
                    <span className={styles.folhaLabel}>VEICULO</span>
                    <span className={styles.folhaValor}>
                      {ordem.veiculo.marca} {ordem.veiculo.modelo}
                    </span>
                  </div>
                  <div className={styles.folhaDadoItem}>
                    <span className={styles.folhaLabel}>COR</span>
                    <span className={styles.folhaValor}>
                      {ordem.veiculo.cor}
                    </span>
                  </div>
                  <div className={styles.folhaDadoItem}>
                    <span className={styles.folhaLabel}>ANO</span>
                    <span className={styles.folhaValor}>
                      {ordem.veiculo.ano_fabricacao}/{ordem.veiculo.ano_modelo}
                    </span>
                  </div>
                  <div className={styles.folhaDadoItem}>
                    <span className={styles.folhaLabel}>CHASSI</span>
                    <span className={styles.folhaValor}>
                      {ordem.veiculo.chassi}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Dados do Proprietario */}
            {config.secoesVisiveis.dadosProprietario && (
              <div className={styles.folhaSecao}>
                <h2 className={styles.folhaSecaoTitulo}>
                  DADOS DO PROPRIETARIO
                </h2>
                <div className={styles.folhaDadosGrid}>
                  <div className={styles.folhaDadoItem}>
                    <span className={styles.folhaLabel}>NOME</span>
                    <span className={styles.folhaValor}>
                      {ordem.cliente.nome}
                    </span>
                  </div>
                  <div className={styles.folhaDadoItem}>
                    <span className={styles.folhaLabel}>TELEFONE</span>
                    <span className={styles.folhaValor}>
                      {ordem.cliente.telefone}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Checklist Entrada */}
            {config.secoesVisiveis.checklistEntrada &&
              checklistEntrada &&
              checklistEntrada.itens.length > 0 && (
                <div className={styles.folhaSecao}>
                  <h2 className={styles.folhaSecaoTitulo}>
                    {categoriaTitulo.CHECKLIST_ENTRADA}
                  </h2>
                  <div className={styles.folhaChecklist}>
                    {checklistEntrada.itens.map((item) => (
                      <ChecklistItem
                        key={item.nome}
                        nome={item.nome}
                        status={item.status}
                      />
                    ))}
                  </div>
                </div>
              )}

            {/* Checklist Tecnico */}
            {config.secoesVisiveis.checklistTecnico &&
              checklistTecnico &&
              checklistTecnico.itens.length > 0 && (
                <div className={styles.folhaSecao}>
                  <h2 className={styles.folhaSecaoTitulo}>
                    {categoriaTitulo.TECNICA_DESEMPENHO}
                  </h2>
                  <div className={styles.folhaChecklist}>
                    {checklistTecnico.itens.map((item) => (
                      <ChecklistItem
                        key={item.nome}
                        nome={item.nome}
                        status={item.status}
                      />
                    ))}
                  </div>
                </div>
              )}

            {/* Fotos */}
            {config.secoesVisiveis.fotosServico &&
              ordem.fotos &&
              ordem.fotos.length > 0 && (
                <div className={styles.folhaSecao}>
                  <h2 className={styles.folhaSecaoTitulo}>FOTOS DO SERVICO</h2>
                  <div
                    className={styles.folhaFotosGrid}
                    style={{ "--colunas": config.colunasFotos }}
                  >
                    {ordem.fotos.map((foto) => (
                      <div key={foto.id} className={styles.folhaFotoItem}>
                        <img
                          src={foto.url}
                          alt={foto.legenda || "Foto do servico"}
                          className={styles.folhaFotoImg}
                        />
                        {foto.legenda && (
                          <p className={styles.folhaFotoLegenda}>
                            {foto.legenda}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* QR Code */}
            {config.secoesVisiveis.qrCode && relatorioUrl && (
              <div className={styles.folhaSecao}>
                <QRCodeRelatorio url={relatorioUrl} />
              </div>
            )}

            {/* Rodape da folha */}
            <div className={styles.folhaRodape}>
              <p>ServiCheck — Transparencia no servico automotivo</p>
            </div>
          </div>
        </div>

        {/* Painel Direito - Configuracoes */}
        <div className={`${styles.painelConfig} painel-configuracao`}>
          <div className={styles.configConteudo}>
            <h2 className={styles.configTitulo}>Configuracoes de Impressao</h2>

            <PrintConfig config={config} onConfigChange={setConfig} />

            <div className={styles.configBotoes}>
              <Botao variante="outline" onClick={handleFechar}>
                FECHAR
              </Botao>
              <Botao variante="primario" onClick={handleImprimir}>
                IMPRIMIR
              </Botao>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
