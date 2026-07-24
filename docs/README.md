# Documentação — Arcadis Fluig RH

Índice da pasta `docs/`, alinhada ao padrão do hub (`enterprise-ai-platform` → `02-project-context/<projeto>/docs/`).

## Gestão do projeto

| Documento | Descrição |
|-----------|-----------|
| [cronograma_entrega.md](./cronograma_entrega.md) | Cronograma de go-live (Desligamento + Vagas) |
| [pendencias.md](./pendencias.md) | Pendências por owner e horas estimadas |

## Implantação e ambientes

| Documento | Descrição |
|-----------|-----------|
| [README_IMPLANTACAO.md](./README_IMPLANTACAO.md) | Visão geral do pacote e ordem de publicação |
| [PREMISSAS_IMPLANTACAO.md](./PREMISSAS_IMPLANTACAO.md) | Pré-requisitos no Fluig antes de homologar |
| [ambientes.md](./ambientes.md) | URLs e parâmetros por ambiente (Dev / Hom / Prod) |
| [deploy_vagas_homologacao.md](./deploy_vagas_homologacao.md) | Checklist de deploy do Vagas em HML (33 datasets) |
| [checklist-homologacao.md](./checklist-homologacao.md) | Roteiro de testes UAT |
| [cutover.md](./cutover.md) | Plano de virada para produção |

## Referência técnica

| Documento | Descrição |
|-----------|-----------|
| [manual_tecnico_vagas.md](./manual_tecnico_vagas.md) | Manual técnico do processo de Vagas |
| [workflow-map.md](./workflow-map.md) | Mapa dos fluxos BPMN *(a detalhar)* |
| [field-map.md](./field-map.md) | Mapa de campos dos formulários *(a detalhar)* |

## Processos cobertos

| Processo | Código | Formulário |
|----------|--------|------------|
| Solicitação de Rescisão (Desligamento) | `wkf_app_desligamento` | 391 — `frm_app_desligamento` |
| Solicitação de Vagas e Processo Seletivo | `wkf_app_abertura_vagas` | 516 — `frm_app_abertura_vagas` |

## Padrão do hub (referência)

No `enterprise-ai-platform`, cada projeto implantável costuma ter em `docs/`:

- `README_IMPLANTACAO.md`
- `PREMISSAS_IMPLANTACAO.md`
- `checklist-homologacao.md`
- `field-map.md`
- `workflow-map.md`

Templates em `11-tools/fluig-package-generator/templates/docs/`.
