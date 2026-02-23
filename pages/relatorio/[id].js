import { useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import useSWR from "swr";
import Header from "components/Header";
import PlacaMercosul from "components/PlacaMercosul";
import ChecklistItem from "components/ChecklistItem";
import FotoGrid from "components/FotoGrid";
import StarRating from "components/StarRating";
import styles from "styles/Relatorio.module.css";

const fetcher = (url) => fetch(url).then((res) => res.json());

function getSaudacao() {
  const hora = new Date().getHours();
  if (hora >= 6 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}

function formatarData(dataISO) {
  if (!dataISO) return "—";
  const d = new Date(dataISO);
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const ano = d.getFullYear();
  const horas = String(d.getHours()).padStart(2, "0");
  const minutos = String(d.getMinutes()).padStart(2, "0");
  return `${dia}/${mes}/${ano} as ${horas}:${minutos}`;
}

function formatarStatus(status) {
  const mapa = {
    NAO_FINALIZADO: "Servico nao Finalizado",
    EM_ANDAMENTO: "Servico em Andamento",
    FINALIZADO: "Servico Finalizado",
  };
  return mapa[status] || status;
}

const categoriaTitulo = {
  CHECKLIST_ENTRADA: "CHECKLIST ENTRADA",
  TECNICA_DESEMPENHO: "TECNICA DE DESEMPENHO",
};

export default function RelatorioPage() {
  const router = useRouter();
  const { id } = router.query;

  const {
    data: ordem,
    error,
    isLoading,
  } = useSWR(id ? `/api/v1/ordens-servico/${id}` : null, fetcher);

  const [notaEnviada, setNotaEnviada] = useState(false);
  const [erroAvaliacao, setErroAvaliacao] = useState("");
  const [secoesAbertas, setSecoesAbertas] = useState({
    CHECKLIST_ENTRADA: true,
    TECNICA_DESEMPENHO: true,
  });

  async function handleAvaliacao(nota) {
    if (notaEnviada) return;

    try {
      const response = await fetch("/api/v1/avaliacoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ordem_servico_id: id, nota }),
      });

      if (!response.ok) {
        const data = await response.json();
        setErroAvaliacao(data.message || "Erro ao enviar avaliacao.");
        return;
      }

      setNotaEnviada(true);
    } catch {
      setErroAvaliacao("Erro de conexao. Tente novamente.");
    }
  }

  if (isLoading || !id) {
    return (
      <>
        <Header />
        <div className={styles.loading}>Carregando relatorio...</div>
      </>
    );
  }

  if (error || ordem?.status_code) {
    return (
      <>
        <Header />
        <div className={styles.loading}>
          {ordem?.message || "Erro ao carregar relatorio."}
        </div>
      </>
    );
  }

  const notaAtual = ordem.avaliacao?.nota || 0;
  const jaAvaliou = !!ordem.avaliacao || notaEnviada;

  return (
    <>
      <Head>
        <title>Relatorio - ServiCheck</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <Header />

      <main className={styles.main}>
        {/* Bloco 2 - Saudacao e Resumo */}
        <section className={styles.secao}>
          <h1 className={styles.saudacao}>
            {getSaudacao()}, <strong>{ordem.cliente.nome.split(" ")[0]}</strong>
          </h1>
          <p className={styles.descricao}>
            Acompanhe abaixo os detalhes de manutencao automotiva do seu
            veiculo.
          </p>

          <h2 className={styles.tituloRelatorio}>Relatorio de Servico</h2>

          <div className={styles.cardResumo}>
            <div className={styles.resumoLinha}>
              <span className={styles.resumoIcone}>🚗</span>
              <span>
                {ordem.veiculo.marca}/{ordem.veiculo.modelo} {ordem.veiculo.cor}
              </span>
            </div>
            <div className={styles.resumoLinha}>
              <span className={styles.resumoIcone}>🕐</span>
              <span>{formatarData(ordem.data_entrada)}</span>
            </div>
            <div className={styles.resumoLinha}>
              <span
                className={`${styles.badge} ${ordem.status === "FINALIZADO" ? styles.badgeFinalizado : styles.badgePendente}`}
              >
                {ordem.status !== "FINALIZADO" && (
                  <span className={styles.badgeIcone}>⚠</span>
                )}
                {formatarStatus(ordem.status)}
              </span>
            </div>
          </div>
        </section>

        {/* Bloco 3 - Detalhes do Veiculo */}
        <section className={styles.secao}>
          <h3 className={styles.tituloSecao}>Detalhes do veiculo</h3>

          <div className={styles.placaContainer}>
            <PlacaMercosul placa={ordem.veiculo.placa} />
          </div>

          <div className={styles.cardDados}>
            {ordem.veiculo.logo_montadora_url && (
              <img
                src={ordem.veiculo.logo_montadora_url}
                alt={ordem.veiculo.marca}
                className={styles.logoMontadora}
              />
            )}
            <div className={styles.dadosGrid}>
              <div className={styles.dadoItem}>
                <span className={styles.dadoLabel}>Veiculo</span>
                <span className={styles.dadoValor}>
                  {ordem.veiculo.marca}/{ordem.veiculo.modelo}
                </span>
              </div>
              <div className={styles.dadoItem}>
                <span className={styles.dadoLabel}>Cor</span>
                <span className={styles.dadoValor}>{ordem.veiculo.cor}</span>
              </div>
              <div className={styles.dadoItem}>
                <span className={styles.dadoLabel}>Ano</span>
                <span className={styles.dadoValor}>
                  {ordem.veiculo.ano_fabricacao}/{ordem.veiculo.ano_modelo}
                </span>
              </div>
              <div className={styles.dadoItem}>
                <span className={styles.dadoLabel}>Chassi</span>
                <span className={styles.dadoValor}>{ordem.veiculo.chassi}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Bloco 4 - Checklist */}
        {ordem.checklist && ordem.checklist.length > 0 && (
          <section className={styles.secao}>
            <h3 className={styles.tituloSecao}>Checklist</h3>

            {ordem.checklist.map((grupo) => (
              <div key={grupo.categoria} className={styles.checklistGrupo}>
                <button
                  type="button"
                  className={styles.checklistCategoriaBtn}
                  onClick={() =>
                    setSecoesAbertas((prev) => ({
                      ...prev,
                      [grupo.categoria]: !prev[grupo.categoria],
                    }))
                  }
                >
                  <span>
                    {categoriaTitulo[grupo.categoria] || grupo.categoria}
                  </span>
                  <span className={styles.checklistToggle}>
                    {secoesAbertas[grupo.categoria] ? "▲" : "▼"}
                  </span>
                </button>
                {secoesAbertas[grupo.categoria] && (
                  <div className={styles.checklistItens}>
                    {grupo.itens.map((item) => (
                      <div key={item.id || item.nome}>
                        <ChecklistItem
                          nome={item.nome}
                          status={item.status}
                        />
                        {(item.imagem_antes ||
                          item.imagem_depois ||
                          item.anotacao) && (
                          <div className={styles.itemExtras}>
                            {(item.imagem_antes || item.imagem_depois) && (
                              <div className={styles.itemImagens}>
                                {item.imagem_antes && (
                                  <div className={styles.itemImagemBloco}>
                                    <span className={styles.itemImagemLabel}>
                                      Antes
                                    </span>
                                    <img
                                      src={item.imagem_antes}
                                      alt="Antes"
                                      className={styles.itemImagem}
                                      loading="lazy"
                                    />
                                  </div>
                                )}
                                {item.imagem_depois && (
                                  <div className={styles.itemImagemBloco}>
                                    <span className={styles.itemImagemLabel}>
                                      Depois
                                    </span>
                                    <img
                                      src={item.imagem_depois}
                                      alt="Depois"
                                      className={styles.itemImagem}
                                      loading="lazy"
                                    />
                                  </div>
                                )}
                              </div>
                            )}
                            {item.anotacao && (
                              <p className={styles.itemAnotacao}>
                                {item.anotacao}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Bloco 5 - Andamento (fotos grandes) */}
        {ordem.fotos && ordem.fotos.length > 0 && (
          <section className={styles.secao}>
            <h3 className={styles.tituloSecao}>Andamento</h3>

            <div className={styles.fotosAndamento}>
              {ordem.fotos.slice(0, 3).map((foto) => (
                <div key={foto.id} className={styles.fotoCard}>
                  <img
                    src={foto.url}
                    alt={foto.legenda || "Foto do servico"}
                    className={styles.fotoImagem}
                    loading="lazy"
                  />
                  {foto.legenda && (
                    <p className={styles.fotoLegenda}>{foto.legenda}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Bloco 6 - Galeria */}
        {ordem.fotos && ordem.fotos.length > 0 && (
          <section className={styles.secao}>
            <h3 className={styles.tituloSecao}>Galeria</h3>
            <FotoGrid fotos={ordem.fotos} colunas={3} />
          </section>
        )}

        {/* Bloco 7 - Avaliacao */}
        <section className={styles.secao}>
          <h3 className={styles.tituloSecao}>Avaliacao</h3>

          <div className={styles.avaliacaoContainer}>
            {jaAvaliou ? (
              <div className={styles.avaliacaoMensagem}>
                <StarRating valor={notaAtual} readOnly={true} />
                <p className={styles.avaliacaoTexto}>
                  Obrigado pela sua avaliacao!
                </p>
              </div>
            ) : (
              <div className={styles.avaliacaoMensagem}>
                <p className={styles.avaliacaoTexto}>
                  Como voce avalia o servico?
                </p>
                <StarRating valor={0} onChange={handleAvaliacao} />
                {erroAvaliacao && (
                  <p className={styles.avaliacaoErro}>{erroAvaliacao}</p>
                )}
              </div>
            )}

            {ordem.oficina.google_review_url && (
              <a
                href={ordem.oficina.google_review_url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.googleLink}
              >
                <span className={styles.googleIcone}>G</span>
                Avalie no Google
              </a>
            )}
          </div>
        </section>
      </main>

      {/* Bloco 8 - Rodape */}
      <footer className={styles.rodape}>
        <img
          src={ordem.oficina.logo_url}
          alt={ordem.oficina.nome}
          className={styles.rodapeLogo}
        />
        <p className={styles.rodapeNome}>{ordem.oficina.nome}</p>
        {ordem.oficina.endereco && (
          <p className={styles.rodapeInfo}>{ordem.oficina.endereco}</p>
        )}
        {ordem.oficina.telefone && (
          <p className={styles.rodapeInfo}>{ordem.oficina.telefone}</p>
        )}
        <p className={styles.rodapeTagline}>
          ServiCheck — Transparencia no servico automotivo
        </p>
      </footer>
    </>
  );
}
