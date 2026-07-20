# Cronograma de Entrega — Desligamento e Vagas

**Go-live (virada):** 01/08 (sábado) — para ambos os processos
**Data-base deste plano:** 20/07 (segunda)
**Fase atual:** 1ª rodada de validação com usuários

## Status resumido

| Processo | Situação | O que falta |
|---|---|---|
| **Solicitação de Desligamento** | Em fechamento | Prints/evidências da usuária + OK formal por e-mail + virada |
| **Solicitação de Vagas** | Mais atrasado (concentra o risco) | Rodadas de teste + correções + manual (funcional/técnico) + tradução EN/ES + prints + OK por e-mail + virada |

Critério oficial de conclusão de cada processo: **OK formal por e-mail do(s) validador(es)** e virada em produção concluída.

---

## Raia A — Desligamento (fechamento)

Testes já executados pela usuária. Manual funcional/técnico concluído (ver `pendencias.md`).

| Data | Atividade | Responsável | Saída / critério |
|---|---|---|---|
| 21/07 (ter) | Na call, reforçar o pedido formal dos prints por cenário | Você → usuária | Solicitação registrada |
| 22-24/07 (qua-sex) | Usuária envia os prints das evidências | Usuária | Prints recebidos |
| 25-29/07 | Buffer para print faltante ou ajuste pontual | Você / Dev | Evidências completas |
| 30-31/07 | **OK formal por e-mail** do Desligamento | Usuária | Aprovação arquivada |
| 01/08 (sáb) | Virada em produção + smoke test pós-virada | Dev | Em produção |

**Checklist de evidências (prints) do Desligamento:**
- Desligamento com justa causa
- Desligamento sem justa causa (aviso indenizado / trabalhado)
- Seleção de tipo de aviso
- Geração da carta de desligamento (DOCX)
- Envio do e-mail com anexo

**Dependências externas a confirmar antes da virada:** TOTVS RM (SOAP `wsDataServer`) e o microserviço `fluig-integrator` (geração da carta + e-mail).

---

## Raia B — Vagas (concentra o risco)

Primeira rodada de testes; espera-se retorno de ajustes.

| Data | Atividade | Responsável | Saída / critério |
|---|---|---|---|
| 21/07 (ter) | Demo na call + liberar homologação + definir cenários (abertura de vaga, centro de custo, delegações, seleção) | Você + usuários | Acesso + cenários definidos |
| 22-24/07 (qua-sex) | Rodada 1 de testes | Usuários | Lista de bugs/ajustes |
| 24/07 (sex) | Triagem no mesmo dia: bloqueante / importante / cosmético | Você | Backlog priorizado |
| 25-28/07 | Correções + deploy em homologação | Dev | Build corrigido |
| 29/07 (qua) | Rodada 2 / reteste dos itens corrigidos + smoke geral | Usuários | Itens confirmados |
| 30/07 (qui) | Ajustes finais + **code freeze** + checklist de virada | Dev + você | Candidato a produção |
| 31/07 (sex) | Coleta de prints + **OK formal por e-mail** do Vagas | Usuários | Aprovação arquivada |
| 01/08 (sáb) | Virada em produção + smoke test pós-virada | Dev | Em produção |

### Documentação do Vagas (paralelo — é o que falta)

| Data | Atividade | Saída |
|---|---|---|
| 22-25/07 | Redigir manual **funcional** e **técnico** (PT) usando os prints da rodada 1 | Rascunho PT |
| 28-29/07 | Revisar com o processo estabilizado após correções | Manuais PT finais |
| 30-31/07 | **Tradução PT → EN e PT → ES** + revisão | Manuais EN/ES |
| 01/08 | Publicar manuais junto com a virada | Manuais nos 3 idiomas |

---

## Pontos de atenção

- **Gargalo é o Vagas:** só há uma rodada de reteste (29/07). Se a rodada 1 trouxer muitos itens bloqueantes, a data aperta. Mitigação: triagem já em 24/07 e enviar o que for cosmético/não-bloqueante para uma "fase 2" pós-virada.
- **Plano B de go-live:** como o Desligamento está pronto, se o Vagas escorregar, virar o Desligamento em 01/08 e o Vagas logo em seguida — evita arriscar os dois. Alinhar com o negócio antes.
- **01/08 é sábado:** combinar janela de virada e plantão de suporte assistido pós-virada.
- **Aprovação separada por processo:** um e-mail de OK para Desligamento e outro para Vagas, para a virada de um não depender do outro.

---

## Marcos-chave

- **21/07** — Call + liberação para validação (ambos)
- **24/07** — Triagem da rodada 1 do Vagas
- **29/07** — Reteste do Vagas
- **30/07** — Code freeze do Vagas
- **31/07** — OK por e-mail (ambos)
- **01/08** — Virada em produção (ambos)
