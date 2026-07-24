# Cronograma de Entrega — Desligamento e Vagas

**Go-live (virada):** 01/08 (sábado) — ambos os processos
**Data-base desta atualização:** 24/07 (sexta)

Formato: uma linha por atividade, com data única (data-alvo de conclusão).

## Onde estamos (24/07)

| Marco | Status |
|-------|--------|
| Subida Vagas em HML (22/07) | Em andamento — 13/33 datasets |
| Definição owners + escopo campos (23/07) | **Atrasado / pendente** |
| **Triagem rodada 1 + docs validadas (24/07 — hoje)** | **Em curso** |
| Reteste Vagas (29/07) | Próximo |
| Go-live (01/08) | 8 dias |

**Foco de hoje (24/07):** call de validação da documentação + triagem da rodada 1 (bloqueante/importante/cosmético). Itens de 23/07 (owners, centro de custo, teste widget→PS) precisam de status — se não concluídos, entram como risco na triagem.

## Status resumido

| Processo | Situação | O que falta |
|---|---|---|
| Solicitação de Desligamento | Em fechamento | Reenvio dos prints por e-mail + OK por e-mail + virada |
| Solicitação de Vagas | Em homologação (concentra o risco) | Subida de datasets, testes, pendências funcionais, docs, prints + OK, virada |

Critério de conclusão de cada processo: **OK formal por e-mail** + virada em produção concluída.

## Raia A — Desligamento

| Data | Atividade | Responsável | Status |
|---|---|---|---|
| 21/07 (seg) | Reforçar pedido dos prints por cenário | Você → usuária | Concluído |
| 23/07 (qui) | Reenvio dos prints por e-mail | Usuária | Recebidos por Teams; aguardando reenvio por e-mail |
| 30/07 (qua) | OK formal por e-mail do Desligamento | Usuária | Pendente |
| 01/08 (sáb) | Virada em produção + smoke test | Dev | Pendente |

Evidências (prints): com justa causa · sem justa causa (aviso indenizado/trabalhado) · tipo de aviso · geração da carta (DOCX) · e-mail com anexo.
Antes da virada: confirmar RM (SOAP `wsDataServer`) e o microserviço `fluig-integrator`.

## Raia B — Vagas: subida e testes

| Data | Atividade | Responsável | Status |
|---|---|---|---|
| 22/07 (qua) | Subir widget + datasets/artefatos em homologação | Jeanzola | Em andamento (13/33) |
| 22/07 (qua) | Migração do projeto para homologação | Jeanzola | Em andamento |
| 23/07 (qui) | Listar centro de custo do gestor | Jeanzola | Pendente (atrasado) |
| 23/07 (qui) | Testar alteração de dados via widget até o Processo Seletivo | Tapis | Pendente (atrasado) |
| 24/07 (sex) | Finalizar validação da documentação na call | Jeanzola | **Hoje** |
| 24/07 (sex) | Triagem da rodada 1 (bloqueante/importante/cosmético) | Você | **Hoje** |
| 28/07 (seg) | Correções da rodada 1 + deploy em homologação | Dev | Pendente |
| 29/07 (qua) | Rodada 2 / reteste + smoke geral | Usuários | Pendente |
| 30/07 (qui) | Ajustes finais + code freeze + checklist de virada | Dev + você | Pendente |
| 31/07 (sex) | Prints + OK formal por e-mail do Vagas | Usuários | Pendente |
| 01/08 (sáb) | Virada em produção + smoke test | Dev | Pendente |

## Raia B — Vagas: pendências funcionais (definir owner na call)

| Data | Atividade | Escopo | Status |
|---|---|---|---|
| 23/07 (qui) | Definir funcionalidades da widget conforme o papel do usuário | Go-live (config) | Pendente — definir owner (atrasado) |
| 23/07 (qui) | Definir quais campos a Admissão pode alterar/visualizar | Go-live (definição) | Pendente — definir owner (atrasado) |
| 28/07 (seg) | Técnico de RH visualizar Novo Perfil do Candidato e Competências | Go-live (config) | Pendente |
| 28/07 (seg) | Admissão alterar os dados de admissão (campos def. em 23/07) | Go-live (config) | Pendente |
| 28/07 (seg) | Admissão visualizar campos específicos (def. em 23/07) | Go-live (config) | Pendente |
| Fase 2 (pós 01/08) | Gerar PDF de Perfil do Candidato / Competências | Fase 2 (dev) | Pendente |
| Fase 2 (pós 01/08) | Admissão visualizar o checklist de cobranças | Fase 2 (dev) | Pendente |
| Fase 2 (pós 01/08) | Salvar checklist por cobrança + histórico de cobranças na widget | Fase 2 (dev) | Pendente |

## Raia B — Vagas: documentação

| Data | Atividade | Status |
|---|---|---|
| 22/07 (qua) | Manual técnico (PT) | Concluído (PR #3) |
| 29/07 (qua) | Manual funcional (PT) | Pendente |
| 31/07 (sex) | Tradução PT → EN e PT → ES | Pendente |
| 01/08 (sáb) | Publicar manuais junto com a virada | Pendente |

## Pontos de atenção

- Gargalo é o Vagas: só há uma rodada de reteste (29/07). As pendências funcionais sem owner são o maior risco — go-live só o que sai por configuração (`ds_workflow_ui_rules` / `ds_workflow_permission`); o resto vai para a Fase 2.
- Plano B: se o Vagas escorregar, virar o Desligamento em 01/08 e o Vagas logo em seguida.
- 01/08 é sábado: combinar janela de virada e plantão de suporte.
- Aprovação separada por processo (um e-mail de OK para cada).
- `ENV=PROD` no `afterTaskSave` do Vagas só na virada (em homologação fica `HML`).

## Marcos-chave

| Data | Marco |
|---|---|
| 22/07 (qua) | Subida do Vagas em homologação + call |
| 23/07 (qui) | Definição de owners e escopo de campos |
| 24/07 (sex) | Triagem da rodada 1 + documentação validada |
| 29/07 (qua) | Reteste do Vagas |
| 30/07 (qui) | Code freeze do Vagas |
| 31/07 (sex) | OK por e-mail (ambos) |
| 01/08 (sáb) | Virada em produção (ambos) |
