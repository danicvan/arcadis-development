# Ambientes — Arcadis Fluig RH

## Resumo

| Ambiente | URL Fluig | Status no repo |
|----------|-----------|----------------|
| **Homologação (HML)** | https://arcadislogos187305.fluig.cloudtotvs.com.br | Documentado e em uso (`ENV=HML`) |
| **Desenvolvimento (Dev)** | Não versionado | Perfil TDS `localhost-development` (Fluig local) |
| **Produção (PROD)** | A confirmar | Cutover pendente (go-live 01/08) |

---

## Homologação

**Base:** https://arcadislogos187305.fluig.cloudtotvs.com.br

| Recurso | URL |
|---------|-----|
| Portal | https://arcadislogos187305.fluig.cloudtotvs.com.br |
| Abertura de Vagas | https://arcadislogos187305.fluig.cloudtotvs.com.br/portal/p/1/pageworkflowview?processID=wkf_app_abertura_vagas |
| Detalhe de solicitação | `.../portal/p/1/pageworkflowview?app_ecm_workflowview_detailsProcessInstanceId={processId}` |
| fluig-integrator (PDF) | https://arcadislogos187305.fluig.cloudtotvs.com.br/fluig-integrator/html-pdf/generate |
| fluig-integrator (DOCX) | https://arcadislogos187305.fluig.cloudtotvs.com.br/fluig-integrator/word-base64/generate |

**RM (teste):** https://arcadis-teste.rm.cloudtotvs.com.br:8051/wsDataServer/IwsDataServer

---

## Desenvolvimento

Não há URL de Dev commitada no repositório. O projeto usa o perfil TDS **`localhost-development`** (ver `.project` e BPMNs). A URL fica na configuração do TDS de cada desenvolvedor — tipicamente um Fluig local.

---

## Produção

Domínio a confirmar antes do cutover. Ver [cutover.md](./cutover.md) seção 5.1 (`ds_connector` e URLs hardcoded em `afterTaskSave`).

---

## Flags de ambiente no código

| Arquivo | Variável | HML | PROD |
|---------|----------|-----|------|
| `wkf_app_abertura_vagas.afterTaskSave.js` | `ENV` | `HML` | `PROD` |
| `wkf_app_desligamento.afterTaskSave.js` | `ENV` | `HML` | `PROD` |
| `ds_connector.js` | `FLUIG_BASE_URL` | `arcadislogos187305...` | A definir |

Trocar para `PROD` **somente na virada**.
