# v0.3.1 — Excellence pass: auditoria, direção e evidências

Evidências desta versão. Todas as capturas foram feitas com
[`scripts/capture-evidence.ts`](../../../../scripts/capture-evidence.ts): build de produção,
Chromium do Playwright, escala 1, `prefers-reduced-motion: reduce` (nenhuma captura no meio de
uma transição), mesmos dados e mesmos estados abertos.

| Pasta                        | Conteúdo                                                        |
| ---------------------------- | --------------------------------------------------------------- |
| [`antes/`](antes/)           | v0.3.0 (commit `70e3491`), antes de qualquer alteração          |
| [`estudos/`](estudos/)       | Três estudos focais de direção sobre a composição de referência |
| [`depois/`](depois/)         | v0.3.1, mesmas larguras e estados                               |
| [`comparacao/`](comparacao/) | Antes e depois lado a lado                                      |

## 1. Auditoria crítica da v0.3.0 (Fase A)

Revisão feita como diretor de design avaliando o trabalho de outra equipe, sobre o build de
produção, nas larguras 320, 390, 768, 1024, 1440, 1920 e 2560 px.

**Veredito:** correto, consistente e acessível, mas não excepcional. Não existe um lugar em que a
marca e o produto se encontrem: a interface parece uma biblioteca de componentes bem-feita, não
um produto em que uma empresa confiaria a proteção da receita.

### Problemas, por prioridade

| #   | Prioridade | Problema observado                                                                                                                                                                                                                                                                                         | Crítica externa         |
| --- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| 1   | Alta       | Superfícies quase indistintas: fundo `#F7F8F4` contra superfície `#FFFFFF` (1,07:1) e sombra de repouso quase invisível. Métricas, jornada e histórico ficam empilhados no mesmo cartão branco, separados por fios: leitura de formulário ([composicao-1440](antes/composicao-1440.jpg)).                  | Confirmada (2)          |
| 2   | Alta       | Nenhuma assinatura comercial: nada na tela é exclusivo do VendaGuard. A superfície institucional verde só aparece no topo da galeria.                                                                                                                                                                      | Confirmada (1, 7)       |
| 3   | Alta       | Jornada simples demais: pontos de 12 px num fio de 2 px, halo da etapa decisiva quase invisível, três linhas iguais por etapa, sem duração. Sismógrafo: marcas operacionais de 6 px lidas como pontilhado, só dois rótulos de tempo, amostras da legenda parecem glifos quebrados, incidente sem destaque. | Confirmada (5)          |
| 4   | Alta       | A composição se contradiz: monitor "verificado a cada 15 minutos" com histórico horário; incidente aberto e jornada interrompida, mas as 14 últimas verificações aparecem operacionais; o alerta afirma que "clientes não conseguem concluir a compra" a partir de um teste sintético.                     | Nova                    |
| 5   | Média      | Composição de catálogo: blocos de largura total com o mesmo peso; o estado do monitor é um rótulo de 13 px ao lado do título; o incidente aberto só aparece no fim, dentro de uma aba.                                                                                                                     | Confirmada (6)          |
| 6   | Média      | Tipografia tímida: títulos em Funnel Display 600 com o mesmo espaçamento em todos os tamanhos; números de métrica sem contraste de escala; legendas de 13 px em cinza dominam a página. As famílias são boas; o uso delas é que não tem expressão.                                                         | Confirmada em parte (4) |
| 7   | Média      | "Ticket médio observado" é o preço do produto usado no teste, apresentado como métrica financeira da loja.                                                                                                                                                                                                 | Confirmada              |
| 8   | Média      | Abas cortadas a 390 px sem nenhuma indicação ("Configuração" sai pela borda) e sem reflexo na URL ([abas-390](antes/abas-390.jpg)).                                                                                                                                                                        | —                       |
| 9   | Baixa      | Diálogo e menu entram com transição e saem de forma abrupta. No tooltip, a classe de saída nunca é vista: o Radix desmonta o conteúdo antes.                                                                                                                                                               | —                       |
| 10  | Baixa      | Símbolo: a 16 px ele lê como "v·". O risco de leitura como check genérico existe, mas é moderado: o braço direito curto (o inverso de um ✓) e o ponto destacado o diferenciam. **Mantido**; a recomendação é dar-lhe um papel no produto, não redesenhá-lo.                                                | Confirmada em parte (3) |
| 11  | Baixa      | `pnpm lint` em 62–64 s.                                                                                                                                                                                                                                                                                    | —                       |

O que está certo e foi preservado: a paleta institucional e semântica, o par Funnel Display /
Funnel Sans, o vocabulário de formas de estado (círculo, triângulo, losango, anel, traço), a
regra "forma + cor + texto", o alinhamento à esquerda e a arquitetura server-first.

## 2. Direção artística (Fase B)

Referências estudadas (sem copiar layouts): a relação entre superfícies e bordas do Attio, a
hierarquia tipográfica contida do Linear, o uso de painéis escuros dentro de páginas claras na
Stripe, a precisão das leituras de estado do Better Stack e a disciplina de espaço negativo da
Vercel.

Três estudos focais sobre a mesma composição de referência, com as fontes e cores reais:

| Estudo                                               | Ideia                                                                                       | Avaliação                                                                                                                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [A — Instrumento claro](estudos/estudo-a.jpg)        | Tudo em papel; leituras num poço rebaixado; sismógrafo com graduações e faixa do incidente. | Resolve a legibilidade e a diferenciação de superfícies, mas continua conservador: melhor, não memorável.                                                                         |
| **[B — Painel de observação](estudos/estudo-b.jpg)** | O estado da jornada vive num visor no verde institucional; o restante fica em papel.        | **Escolhido.** Uma assinatura num único lugar, ligada à marca (o visor usa a superfície institucional e as cores da versão reversa do símbolo). A falha salta à vista sem gritar. |
| [C — Registro contínuo](estudos/estudo-c.jpg)        | Estado em frase enorme, percurso vertical com horários.                                     | Expressivo no incidente, mas vazio no estado operacional ("Operacional" em 52 px não diz nada), frágil em telas médias e com métricas em linha separadas por pontos (clichê).     |

Primeira escolha: **B com os refinamentos de A** — leituras de instrumento em poço rebaixado,
graduações de tempo e faixa do incidente no sismógrafo. Essa estrutura (visor de estado, poço de
leituras, sismógrafo com faixa do incidente) foi mantida.

### Mudança de direção pedida pelo proprietário: linguagem da Stripe

Durante a execução, o proprietário redefiniu a referência visual dominante: a Stripe, com
liberdade para rever paleta, logotipo, tipografia, tokens e composição. A direção verde
"Commerce Observatory" deixou de ser restrição.

**Estudo feito no navegador real** (Chrome, sem login, cookies não essenciais recusados): home,
Payments, Billing, Radar, Checkout/Elements e Pricing. Uma captura isolada do Stripe Dashboard não
foi encontrada nessas páginas; o estudo do Dashboard usou as representações oficiais embutidas nas
páginas (tabela de contas conectadas, gráfico de uso do Billing, painel de risco do Radar).
Nenhuma imagem da Stripe foi salva no repositório.

| Observado na Stripe                                         | Decisão no VendaGuard                                                                                                      |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Fundo frio, tinta marinho, títulos em duas tonalidades      | Névoa `#F5F7FB`, azul-noite `#0B1533`, continuação em ardósia                                                              |
| Faixas de gradiente inclinadas com fibras, atrás do produto | Faixa aurora própria (ciano → orquídea, sem as cores de estado) sob uma malha de pontos — as verificações —, uma por vista |
| Produto flutuando em camadas, janelas de navegador          | Ilustração da jornada protegida; composição como janela flutuando sobre a faixa                                            |
| Seções escuras com grade, brilho e sinais (Radar)           | Visor noturno com grade de 24 px e brilho índigo/ciano para o estado da jornada                                            |
| Um acento saturado, botões com seta, guias de grade         | Ação primária em azul-noite com brilho índigo; índigo nos links e no foco; links com seta que se move no hover             |
| Visualizações finas com gradiente                           | Fluxo contínuo na jornada (a luz para na falha); minisséries; barras com bloco do incidente                                |

O que **não** foi trazido: logotipo, ilustrações, fotos, textos, a cor `#635BFF` e o arranjo
exato de qualquer página. O símbolo manteve a geometria própria (o traço da jornada e o ponto),
agora num ladrilho com o gradiente aurora.

**Tipografia:** Funnel Display e Funnel Sans foram reavaliadas e mantidas. A presença tipográfica
da referência vem de escala, peso médio em corpos grandes, espaçamento negativo e cor; trocar de
família exigiria baixar e versionar novas fontes sem ganho demonstrado.

## 3. Ciclos de refinamento

| Ciclo | O que se viu                                                                                                                                | O que mudou                                                                                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Visor de estado verde funcionava; rótulos do sismógrafo colidiam em colunas estreitas; valor monetário transbordava; métricas empilhadas    | Rótulos por largura do contêiner; métricas 2 × 2; período do incidente sem repetir a data                                                                                     |
| 2     | Nova direção (Stripe): título longo sobre a faixa; ilustração colapsada; faixa escondida atrás da janela                                    | Faixa só na metade direita, título curto; ilustração com largura; janela com margem para a faixa aparecer                                                                     |
| 3     | Revisão independente (63/95): semelhança excessiva com a referência; 768 px fraco; fundo do diálogo; severidade = estado; duas porcentagens | Ação em azul-noite; faixa com malha de pontos; título bicolor só onde acrescenta; jornada por contêiner; medidor de severidade; janelas explícitas; correções de menu e botão |

## 4. Revisão independente

Um agente revisor leu as capturas sem receber a nota-alvo nem as conclusões desta execução.

| Leitura | Total | Principais pontos                                                                                                                                                                                                |
| ------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1ª      | 63/95 | Conjunto próximo demais da Stripe; 768 px com visor vazio e métricas desalinhadas; fundo do diálogo fraco; severidade com as formas de estado; duas porcentagens sem contexto                                    |
| 2ª      | 70/95 | Resolvidos: 768 px, diálogo, severidade, gradiente da composição, menu e botão. Ainda: faixa diagonal + título bicolor + ladrilho lembram a referência; botão escuro junto ao visor escuro; menu sem seção ativa |

Microinterações não são avaliáveis por imagens e ficaram fora da soma (máximo 95). A autoavaliação
e a justificativa por critério estão em [IMPLEMENTATION_STATUS.md](../../../../IMPLEMENTATION_STATUS.md).

## 5. Comparações antes e depois

Mesmo navegador, mesma escala, mesmas larguras, mesmos dados e estados ([`comparacao/`](comparacao/)):

| Tela                      | 390 px                                               | 768 px                                               | 1440 px                                                                                         |
| ------------------------- | ---------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Composição de referência  | [comparar](comparacao/composicao-390-comparacao.jpg) | [comparar](comparacao/composicao-768-comparacao.jpg) | [comparar](comparacao/composicao-1440-comparacao.jpg)                                           |
| Abertura da galeria       | —                                                    | —                                                    | [comparar](comparacao/galeria-topo-1440-comparacao.jpg)                                         |
| Monitoramento             | —                                                    | —                                                    | [comparar](comparacao/monitoramento-1440-comparacao.jpg)                                        |
| Identidade                | —                                                    | —                                                    | [comparar](comparacao/identidade-1440-comparacao.jpg)                                           |
| Fundamentos               | —                                                    | —                                                    | [comparar](comparacao/fundamentos-1440-comparacao.jpg)                                          |
| Componentes               | —                                                    | —                                                    | [comparar](comparacao/componentes-1440-comparacao.jpg)                                          |
| Diálogo e menu            | —                                                    | —                                                    | [diálogo](comparacao/dialogo-1440-comparacao.jpg) · [menu](comparacao/menu-1440-comparacao.jpg) |
| Abas fora da área visível | [comparar](comparacao/abas-390-comparacao.jpg)       | —                                                    | —                                                                                               |
| Página pública temporária | —                                                    | —                                                    | [comparar](comparacao/home-1440-comparacao.jpg)                                                 |

As demais larguras inspecionadas (320, 1024, 1920 e 2560 px) estão em [`antes/`](antes/) e
[`depois/`](depois/).
