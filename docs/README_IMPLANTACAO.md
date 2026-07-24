# Arcadis Fluig RH — Pacote Implantável

Customizações TOTVS Fluig para os processos de **Desligamento** e **Abertura de Vagas** da Arcadis.

## Conteúdo do repositório

| Área | Caminho |
|------|---------|
| Workflows | `workflow/diagrams/`, `workflow/.resources/`, `workflow/scripts/` |
| Formulários | `forms/` (391, 394, 516, 519, 520) |
| Datasets | `datasets/*.js` |
| Widget Vagas | `wcm/widget/wdg_app_abertura_vagas/` |

## Processos

| Processo | Código | Form | Widget |
|----------|--------|------|--------|
| Desligamento | `wkf_app_desligamento` | 391 | — |
| Vagas | `wkf_app_abertura_vagas` | 516 | `wdg_app_abertura_vagas` |

## Ordem de publicação (TDS)

1. Datasets (ver [deploy_vagas_homologacao.md](./deploy_vagas_homologacao.md))
2. Formulários auxiliares (394, 519, 520)
3. Formulários principais (391, 516)
4. Workflow + scripts de evento
5. Widget WAR (`target/wdg_app_abertura_vagas.war`)
6. `ds_connector` por último (ativa OAuth)

## Integrações externas

- **TOTVS RM** — admissão/rescisão via SOAP (`wsDataServer`)
- **fluig-integrator** — geração PDF/DOCX (`/fluig-integrator/html-pdf/generate`, `/fluig-integrator/word-base64/generate`)
- **GED/ECM** — templates de carta, ZIPs de admissão
- **SMTP** — parâmetros no form 394

## Documentos relacionados

- [PREMISSAS_IMPLANTACAO.md](./PREMISSAS_IMPLANTACAO.md) — pré-requisitos no Fluig
- [checklist-homologacao.md](./checklist-homologacao.md) — roteiro de testes
- [cronograma_entrega.md](./cronograma_entrega.md) — marcos até o go-live
- [cutover.md](./cutover.md) — virada para produção

## Ambiente de desenvolvimento

Este repositório **não roda localmente**. O loop de dev é: TDS → conectar ao Fluig → export/import dos artefatos. Ver [ambientes.md](./ambientes.md).
