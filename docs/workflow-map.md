# Workflow Map — Arcadis Fluig RH

> Documento de referência dos fluxos BPMN. Detalhamento completo do Vagas está no [manual_tecnico_vagas.md](./manual_tecnico_vagas.md).

## wkf_app_desligamento

| Código | Nome | Form | Versão |
|--------|------|------|--------|
| `wkf_app_desligamento` | Solicitação de Rescisão | 391 | 48 |

**Artefatos:** `workflow/diagrams/wkf_app_desligamento.process`, `workflow/scripts/wkf_app_desligamento.*.js`

**Status:** Publicado e validado em HML.

---

## wkf_app_abertura_vagas

| Código | Nome | Form | Versão |
|--------|------|------|--------|
| `wkf_app_abertura_vagas` | Solicitação de Vagas e Processo Seletivo | 516 | 82 |

**Artefatos:** `workflow/diagrams/wkf_app_abertura_vagas.process`, `workflow/scripts/wkf_app_abertura_vagas.*.js`

**Status:** Em homologação.

### Etapas principais (resumo)

1. Início (4) → Engenharia opcional (115) → Cargos e Salários (5)
2. BUL2 (11) → Gestão de Pessoas (26) → Diretoria opcional (30)
3. Processo Seletivo (37) → Carta proposta (48) / Movimentação interna (67)
4. Admissão (60) → Integração RM (77) → Técnico RH (17) → Fim

### Service tasks

| Atividade | Script | Função |
|-----------|--------|--------|
| 67 | `servicetask67.js` | Inicia `solicitacao_movimentacao_pessoal` |
| 77 | `servicetask77.js` | Cria funcionário no RM |

---

## Próximo passo

Gerar mapa visual detalhado (export BPMN → `workflow-map.md` curado), seguindo o padrão do hub em `02-project-context/*/docs/workflow-map.md`.
