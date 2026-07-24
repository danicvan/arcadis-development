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

1. Datasets (ver [checklist_deploy_vagas.md](../checklist_deploy_vagas.md))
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

- [referencia/implantacao.md](./implantacao.md) — pré-requisitos no Fluig (seção Premissas abaixo)
- [checklist_homologacao.md](../checklist_homologacao.md) — roteiro de testes
- [cronograma/entrega.md](../cronograma/entrega.md) — marcos até o go-live
- [cronograma/cutover.md](../cronograma/cutover.md) — virada para produção
- [endpoints/](../endpoints/) — URLs por ambiente

## Ambiente de desenvolvimento

Este repositório **não roda localmente**. O loop de dev é: TDS → conectar ao Fluig → export/import dos artefatos. Ver [endpoints/](../endpoints/).
# Premissas de Implantação — Arcadis Fluig RH

Antes de publicar e homologar os processos, o ambiente Fluig do cliente precisa ter os itens abaixo.

---

## 1. Resumo

| Item | Desligamento | Vagas | Bloqueia publicação? |
|------|:---:|:---:|:---:|
| Grupos Fluig | Sim | Sim | Não (aviso no TDS) |
| Datasets | Sim | Sim (33) | Sim |
| Scripts de workflow | Sim | Sim | Sim |
| Formulários | 391, 394 | 516, 394, 519, 520 | Sim |
| Widget WCM | — | Sim | Sim (criação via widget) |
| fluig-integrator | Sim | Sim | Sim (cartas/PDF) |
| RM (SOAP) | Sim | Sim | Sim (admissão/rescisão) |
| GED (templates/ZIPs) | Sim | Sim | Sim |

---

## 2. Grupos Fluig — Vagas

| Grupo | Atividade |
|-------|-----------|
| `g_ti` | Início, tratamento de erros |
| `g_engenharia` | Aprovação Engenharia (115) |
| `g_cargos_salarios` | Cargos e Salários (5) |
| Campo `hd_aprov_process_selet` | Aprovação BUL2 (11) |
| `GestaoDePessoas` | Aprovação GP (26) |
| `g_diretoria` | Aprovação Diretoria (30) |
| `g_processo_seletivo` | Processo Seletivo (37) |
| `g_admisao` | Admissão (60) |
| `g_tecnico_rh` | Técnico RH final (17) |

## 3. Grupos Fluig — Desligamento

Conforme atribuições no BPMN `wkf_app_desligamento` (papel `p_dp`, grupos de TI, DP, etc.). Validar no designer após importação.

---

## 4. Datasets críticos

### Vagas (checklist completo)

Ver [checklist_deploy_vagas.md](../checklist_deploy_vagas.md) — **13 de 33** publicados na última atualização.

### Desligamento

Publicar datasets do repositório e confirmar integração RM (`dts_rm_save_rescisao.js`).

### Configuração central

`ds_connector` — URL base Fluig + OAuth. Atualmente só linha **HML**. Incluir linha PROD na virada.

---

## 5. Parâmetros de ambiente

| Parâmetro | Homologação | Produção |
|-----------|-------------|----------|
| `ENV` em `afterTaskSave` | `HML` | `PROD` |
| E-mails | Redirecionados para teste | Destinatários reais |
| URLs em scripts | `arcadislogos187305.fluig.cloudtotvs.com.br` | A confirmar |

Detalhes em [endpoints/](../endpoints/).

---

## 6. Checklist rápido pré-homologação

- [ ] Grupos criados com usuários
- [ ] Datasets publicados (Vagas: 33/33)
- [ ] Scripts de service task vinculados no designer
- [ ] Formulários publicados e associados aos processos
- [ ] Widget registrado no WCM
- [ ] fluig-integrator acessível no domínio do Fluig
- [ ] RM de teste respondendo
- [ ] GED com templates e pastas corretas
- [ ] `ENV=HML` confirmado nos scripts de e-mail

---

## 7. Documentos relacionados

- [methodology/INDEX.md](../methodology/INDEX.md)
- [checklist_homologacao.md](../checklist_homologacao.md)
- [cronograma/cutover.md](../cronograma/cutover.md)
