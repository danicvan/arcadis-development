# Cronograma de Entrega — Desligamento e Vagas

**Go-live (virada):** 01/08 (sábado) — para ambos os processos
**Data-base desta atualização:** 22/07 (quarta)
**Fase atual:** 1ª rodada de validação com usuários + subida do Vagas em homologação

## Status resumido

| Processo | Situação | O que falta |
|---|---|---|
| **Solicitação de Desligamento** | Em fechamento | Reenvio dos prints por e-mail + OK formal por e-mail + virada |
| **Solicitação de Vagas** | Em homologação (concentra o risco) | Subida de datasets/artefatos, testes, pendências funcionais, docs (funcional + tradução), prints + OK por e-mail, virada |

Critério oficial de conclusão de cada processo: **OK formal por e-mail do(s) validador(es)** e virada em produção concluída.

---

## Raia A — Desligamento (fechamento)

Testes já executados. Manual funcional/técnico concluído.

| Data | Atividade | Responsável | Status |
|---|---|---|---|
| 21/07 (ter) | Reforçar pedido dos prints por cenário | Você → usuária | Concluído |
| 22-24/07 (qua-sex) | Usuária envia os prints | Usuária | Recebidos por Teams; aguardando reenvio por e-mail |
| 25-29/07 | Buffer para print faltante ou ajuste pontual | Você / Dev | Em aberto |
| 30-31/07 | **OK formal por e-mail** do Desligamento | Usuária | Pendente |
| 01/08 (sáb) | Virada em produção + smoke test | Dev | Pendente |

**Checklist de evidências (prints):** com justa causa · sem justa causa (aviso indenizado/trabalhado) · tipo de aviso · geração da carta (DOCX) · e-mail com anexo.
**Dependências externas a confirmar antes da virada:** TOTVS RM (SOAP `wsDataServer`) e o microserviço `fluig-integrator`.

---

## Raia B — Vagas (concentra o risco)

### Subida em homologação e testes

| Data | Atividade | Responsável | Status |
|---|---|---|---|
| 21/07 (ter) | Demo na call + liberar homologação + definir cenários | Você + usuários | Em andamento |
| 22-23/07 (qua-qui) | Subir widget + datasets/artefatos em homologação | Jeanzola | Em andamento (13/33 datasets) |
| 22-23/07 (qua-qui) | Migração do projeto para homologação | Jeanzola | Em andamento |
| 23-24/07 (qui-sex) | Listar centro de custo do gestor | Jeanzola | Pendente |
| 23-24/07 (qui-sex) | Testar alteração de dados via widget até o Processo Seletivo | Tapis | Pendente |
| 24/07 (sex) | Finalizar validação da documentação na call | Jeanzola | Pendente |
| 24/07 (sex) | Triagem da rodada 1 (bloqueante / importante / cosmético) | Você | Pendente |
| 25-28/07 | Correções da rodada 1 + deploy em homologação | Dev | Pendente |
| 29/07 (qua) | Rodada 2 / reteste + smoke geral | Usuários | Pendente |
| 30/07 (qui) | Ajustes finais + **code freeze** + checklist de virada | Dev + você | Pendente |
| 31/07 (sex) | Prints + **OK formal por e-mail** do Vagas | Usuários | Pendente |
| 01/08 (sáb) | Virada em produção + smoke test | Dev | Pendente |

### Pendências funcionais (decidir na call e priorizar)

Itens sem owner definido — **atribuir dono na call de 22-23/07**. Marcados como candidatos ao go-live (em geral resolvíveis por regra de UI/permissão em `ds_workflow_ui_rules` / `ds_workflow_permission`) ou **Fase 2** (pós-virada, exigem desenvolvimento).

| Data | Atividade | Escopo | Status |
|---|---|---|---|
| 23/07 (qui) | Definir funcionalidades da widget conforme o papel do usuário | Go-live (config) | Pendente — definir owner |
| 23/07 (qui) | Definir *quais* campos a Admissão pode alterar/visualizar | Go-live (definição) | Pendente — definir owner |
| 24-28/07 | Técnico de RH visualizar Novo Perfil do Candidato e Competências de Requisitos | Go-live (config) | Pendente |
| 24-28/07 | Admissão alterar os dados de admissão (campos definidos em 23/07) | Go-live (config) | Pendente |
| 24-28/07 | Admissão visualizar campos específicos (definidos em 23/07) | Go-live (config) | Pendente |
| Fase 2 (pós 01/08) | Gerar PDF de Perfil do Candidato / Competências | Fase 2 (dev) | Pendente |
| Fase 2 (pós 01/08) | Admissão visualizar o checklist de cobranças | Fase 2 (dev) | Pendente |
| Fase 2 (pós 01/08) | Salvar checklist a cada cobrança em form + exibir histórico de cobranças na widget | Fase 2 (dev) | Pendente |

### Documentação do Vagas (paralelo)

| Data | Atividade | Status |
|---|---|---|
| 22/07 | Manual técnico (PT) | Concluído (PR #3) |
| 25-29/07 | Manual funcional (PT) | Pendente |
| 30-31/07 | Tradução PT → EN e PT → ES (funcional + técnico) | Pendente |
| 01/08 | Publicar manuais junto com a virada | Pendente |

---

## Pontos de atenção

- **Gargalo é o Vagas:** só há uma rodada de reteste (29/07). As **pendências funcionais sem owner** são o maior risco — não são teste, são desenvolvimento/definição. Manter no go-live só o que sai por configuração; o resto vai para a **Fase 2**.
- **Plano B de go-live:** como o Desligamento está pronto, se o Vagas escorregar, virar o Desligamento em 01/08 e o Vagas logo em seguida.
- **01/08 é sábado:** combinar janela de virada e plantão de suporte assistido.
- **Aprovação separada por processo:** um e-mail de OK para Desligamento e outro para Vagas.
- **`ENV=PROD`** no `afterTaskSave` do Vagas apenas na virada (em homologação fica `HML`).

---

## Marcos-chave

- **22-23/07** — Subida do Vagas em homologação + call (definição de owners e escopo de campos)
- **24/07** — Triagem da rodada 1 do Vagas + documentação validada
- **29/07** — Reteste do Vagas
- **30/07** — Code freeze do Vagas
- **31/07** — OK por e-mail (ambos)
- **01/08** — Virada em produção (ambos)
