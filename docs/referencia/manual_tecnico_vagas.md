# Manual Técnico — Solicitação de Abertura de Vagas e Processo Seletivo

> Processo Fluig: `wkf_app_abertura_vagas` · Formulário: `516 - frm_app_abertura_vagas` · Widget: `wdg_app_abertura_vagas`
>
> Documento técnico voltado a desenvolvedores e suporte. Base para tradução posterior (EN/ES). Versão inicial gerada a partir do código-fonte do repositório.

## 1. Visão geral

A solução automatiza a **abertura de vagas, aprovações, processo seletivo e admissão** na plataforma TOTVS Fluig (ECM/BPM), para a Arcadis. O usuário interage por um **widget** (criação/edição da solicitação) e pelas **tarefas do workflow** no portal Fluig. As regras de tela (painéis/campos visíveis, editáveis, obrigatórios) e de permissão são **dirigidas por dataset**, por atividade do processo.

Integra-se a sistemas externos:
- **TOTVS RM** (ERP de RH) para criar o funcionário na admissão (SOAP DataServer).
- **Processo interno de Movimentação de Pessoal** (`solicitacao_movimentacao_pessoal`) para casos internos/mistos.
- **GED/ECM** do Fluig para anexar os kits de documentos de admissão.
- **SMTP** e o microserviço **Spring Boot (`fluig-integrator` / `API_FLUIG`)** para envio de e-mails (inclusive com anexo base64).

## 2. Componentes e artefatos

| Camada | Artefato(s) no repositório | Papel |
|---|---|---|
| Definição do processo | `workflow/.resources/wkf_app_abertura_vagas.ecm30.xml`, `workflow/diagrams/wkf_app_abertura_vagas.process` | Modelo BPMN (atividades, gateways, rotas) |
| Eventos do workflow | `workflow/scripts/wkf_app_abertura_vagas.*.js` | `beforeTaskSave`, `afterTaskSave`, `beforeStateEntry`, `servicetask67`, `servicetask77` |
| Formulário | `forms/516 - frm_app_abertura_vagas/` (`*.html`, `script.js`, `css`, `events/`) | Layout, máscaras e validações de tela |
| Widget | `wcm/widget/wdg_app_abertura_vagas/` (WAR pré-compilado em `target/`) | Criação/edição da solicitação, timeline/SLA, acompanhamento |
| Datasets | `datasets/*.js` | Regras de UI, permissões, persistência, contexto, integrações |
| Formulários auxiliares | `forms/519 - Cadastro Centro de Custo - Vagas/`, `forms/520 - Delegações - Vagas/`, `forms/394 - frm_parametros/` | Cadastros de apoio (centro de custo, delegações, parâmetros) |

Observação de build: o WAR do widget já vem compilado em `wcm/widget/.../target/wdg_app_abertura_vagas.war`, porém **não há `pom.xml` no repositório** — o rebuild do widget depende do projeto Maven original fora deste repo.

## 3. Modelo do processo (atividades)

Mapa das atividades conforme `workflowMap` do widget (`resources/js/wdg_app_abertura_vagas.js`) e o `.ecm30.xml`:

| Atividade | Nome | Tipo | Próxima(s) / rotas |
|---|---|---|---|
| 4 | Início | start | 113 |
| 113 | Vaga de Engenharia? | gateway | 115 (engenharia) · 5 (não) |
| 115 | Aprovação Engenharia | userTask | 117 |
| 117 | Aprovado? | gateway | 5 (aprovado) · 121 (cancelado) |
| 5 | Validação de Cargos e Salários | userTask | 7 |
| 7 | Aprovado? | gateway | 11 (aprovado) · 9 (cancelado) |
| 11 | Aprovação Responsável BUL2 | userTask | 21 |
| 21 | Aprovado? | gateway | 26 (aprovado) · 24 (cancelado) |
| 26 | Aprovação Gestão de Pessoas | userTask | 28 |
| 28 | Cargo Gerente ou Diretor? | gateway | 30 (ger/dir) · 37 (demais) |
| 30 | Aprovação Diretoria | userTask | 32 |
| 32 | Aprovado? | gateway | 37 (aprovado) · 39 (cancelado) |
| 37 | Processo Seletivo Preenche Informações | userTask | 42 |
| 42 | Status Solicitação | gateway | 46 (fim) · 48 (carta) · 67 (interno/misto) · 44 (cancelado) |
| 48 | Valida Aceite da Carta Proposta | userTask | 52 |
| 52 | Aprovado? | gateway | 60 (aprovado) · 54 (voltar PS) · 57 (cancelado) |
| 54 / 90 / 110 / 64 | Links de roteamento | linkThrow | 37 / 60 |
| 55 / 86 | Recebe link | linkCatch | 37 / 60 |
| 60 | Admissão Preenche Informações | userTask | 62 |
| 62 | Aprovado? | gateway | 77 (integrar) · 65 (gestor valida) · 64 (voltar PS) |
| 65 | Gestor Valida Informações | userTask | 60 |
| 67 | Integra Processo Interno/Misto | serviceTask | 69 |
| 69 | Sucesso na Integração? | gateway | 90 (sucesso) · 93 (erro) |
| 77 | Processa Integrações de Admissão | serviceTask | 100 |
| 93 | Tratar Erro de Processo Seletivo | userTask | 67 |
| 100 | Sucesso na Integração e Finalizado? | gateway | 17 · 103 (erro) · 110 (voltar admissão) |
| 103 | Tratar Erro de Integração de Admissão | userTask | 77 |
| 74 / 106 | Eventos de erro | errorEvent | 93 / 103 |
| 9 / 24 / 39 / 44 / 57 / 121 | Fim com cancelamento | cancelEnd | — |
| 46 / 108 | Fim | end | — |

O widget também mantém uma **timeline com SLA por etapa** (`workflowTimeline`), agrupando as atividades em: Início, Engenharia (opcional), Cargos e Salários, BUL2, Gestão de Pessoas, Diretoria (opcional), Processo Seletivo, Carta Proposta (opcional), Integração, Admissão, Integrações Admissão, Técnico RH (opcional) e Fim.

## 4. Motor de regras de UI (`ds_workflow_ui_rules`)

Dataset que retorna, **por `PROCESS_ID` + `ATIVIDADE`**, quais painéis e campos devem aparecer. Colunas: `visiblePanels`, `editablePanels`, `visibleFields`, `editableFields`, `requiredFields`, `readonlyFields`, `hiddenFields`, `message`.

- Se não houver regra exata para a atividade, cai na regra curinga `*` (modo consulta/somente leitura).
- Regras principais mapeadas: atividades `0/1/4` (abertura), `5` (Cargos e Salários), `11` (BUL2), `26` (GP), `30` (Diretoria), `37` (resumo PS + criar movimentação), `48` (Aceite Carta Proposta), `60` (Admissão), `115` (Engenharia).
- Os grupos de campos são definidos por painel (Dados Gerais, Dados da Vaga, Dados Adicionais, Kits Admissionais, Perfil do Candidato, Competências, painéis de aprovação, Processo Seletivo, Carta Proposta, Admissão etc.).

Consumidores: widget (`carregarUiRulesInicial`, `aplicarUiRules`), `beforeTaskSave` (validação de obrigatórios) e `ds_start_process_secure` (validação do payload na criação).

## 5. Motor de permissões (`ds_workflow_permission` + `ds_workflow_rules`)

- `ds_workflow_permission` recebe `PROCESS_ID`, `ATIVIDADE`, `USER_CODE` e retorna `canView`, `canEdit`, `canAct`, `message`.
- Ele lê as regras de `ds_workflow_rules` (por atividade: `grupo`, `papel`, `colleague`) e concede permissão se o usuário: for o `colleague` da regra, **ou** pertencer ao `grupo` (dataset nativo `colleagueGroup`), **ou** possuir o `papel` (dataset nativo `workflowColleagueRole`).
- `beforeTaskSave` bloqueia o salvamento quando `canEdit != true` (exceto criação inicial via widget e atividades iniciais 0/1/4).

## 6. Eventos do workflow

### `beforeTaskSave`
- Grava `hd_wk_num_state` / `hd_wk_next_state`.
- Valida permissão (via `ds_workflow_permission`), campos obrigatórios (via `ds_workflow_ui_rules`) e **regras condicionais** (ex.: projeto obrigatório se `rd_info_projeto = sim`; prazo se contrato temporário; justificativas se regime home office/híbrido; profissional substituído se motivo = substituição; mínimo de competências na atividade 120).
- Na atividade 48, converte `hd_decisao_aceite_carta` em `hd_status_vaga` (`CORRECAO_CARTA_PROPOSTA`, `CANDIDATO_RECUSOU_PROPOSTA`, `CARTA_PROPOSTA_ACEITA`).

### `beforeStateEntry`
- Na entrada da 48, limpa `hd_decisao_aceite_carta`.
- Classifica o cargo (`ztxt_cargo_prop`) para definir `hd_tipo_aprovacao_cargo` (`diretoria` para GERENTE/DIRETORIA, senão `gestao_pessoas`).

### `afterTaskSave` — roteamento de e-mails
Dispara e-mails conforme a transição, com **flags anti-duplicação** (campos `hd_email_*` marcados como `ENVIADO`):

| Gatilho | Destino | Flag |
|---|---|---|
| Gateway 113 (rota de aprovação) | Grupo Engenharia **ou** Cargos e Salários (conforme `hd_engenharia`) + e-mail orientativo ao gestor | `hd_email_eng_gateway`, `hd_email_gestor_abertura` |
| 5 → 7 com `rd_aprovacao = aprovada` | Aprovador BUL2 | `hd_email_aprov_bul2` |
| Gateway 28 com GP aprovada, cargo Gerente/Diretor | Grupo Diretoria | `hd_email_gp_diretoria` |
| Gateway 28 com GP aprovada, demais cargos | Grupo Processo Seletivo + TI (equipamentos) | `hd_email_gp_ps`, `hd_email_ti_equipamentos` |
| Gateway 32 com Diretoria aprovada | Grupo Processo Seletivo + TI | `hd_email_diretoria_ps`, `hd_email_ti_equipamentos` |
| 48 com `hd_decisao_aceite_carta = enviar_documentos` | Candidato (e-mail de admissão com ZIP de documentos anexo) | `hd_email_admissao_candidato` |

- Envio SMTP direto via `javax.mail` (classe `Mailer`), com configuração lida do dataset `dts_frm_parametros` (host/port/user/password/from).
- E-mails de grupo resolvidos por `dts_usuarios_grupo` (coluna `EMAIL`).
- **Chave de ambiente:** a variável `ENV` no topo do script controla o envio. Enquanto `ENV != "PROD"`, todos os destinatários são substituídos por `EMAIL_TESTE` (ver §9 e §10).

### `servicetask67` — Processo Interno/Misto
Inicia o processo `solicitacao_movimentacao_pessoal` via `hAPI.startProcess`, copiando dados atuais e propostos do colaborador (cargo, seção, divisão, BUL1, horário etc.) e registrando o número do processo gerado nos comentários da tarefa.

### `servicetask77` — Integração de Admissão com o RM
Monta os dados do funcionário (chapa, nº ficha, tipo de contratação por regime, seção, jornada, função, horário, salário, datas, nome, sexo, CPF) e chama o dataset `dts_rm_save_funcionario` (SOAP DataServer FOPFUNCDATA). Em sucesso, extrai a chapa gerada do XML de retorno e registra nos comentários; em erro, lança exceção para a trilha de tratamento de erro (103/106).

## 7. Widget (`wdg_app_abertura_vagas`)

SuperWidget (FreeMarker + jQuery) responsável por criar/editar a solicitação sem depender do formulário nativo do card.

- **Datasets configurados:** `startDataset = ds_start_process_secure`, `saveDataset = ds_workflow_card_save_secure`, `sendDataset = ds_send_task`, `historyDataset = ds_workflow_history_context`, `loadContextDataset = ds_workflow_load_context`, `formDatasetId = dts_frm_app_abertura_vagas`.
- **Fluxo "Salvar e Enviar":** valida campos → coleta payload (`coletarCampos`) → cria (se novo) via `ds_start_process_secure` **ou** atualiza card via `ds_workflow_card_save_secure` → movimenta via `ds_send_task` (próxima atividade resolvida por `autoNext`).
- **Contexto:** `ds_workflow_load_context` retorna `documentId`, `atividade`, `canView/canEdit`, `cardDataJson` e `uiRulesJson`, aplicados na tela por `aplicarContextoTela` / `aplicarUiRules`.
- **Acompanhamento:** timeline com status/SLA por etapa e histórico detalhado (via `ds_workflow_history_context`).
- **Parâmetros de URL suportados:** `solicitacao` / `processInstanceId` e `documentId` (carregamento automático).
- Todas as chamadas usam o endpoint público `POST /api/public/ecm/dataset/datasets`.

## 8. Datasets (referência)

Datasets versionados neste repositório e usados pelo Vagas (os de Desligamento estão listados à parte):

| Dataset | Função |
|---|---|
| `ds_connector` | Configuração por `ENV` (HML/PROD): `FLUIG_USER`, `FLUIG_PASSWORD`, `COMPANY_ID` e credenciais OAuth |
| `ds_start_process_secure` | Inicia o processo via WS `ECMWorkflowEngineService.startProcessClassic` (usado pelo widget) |
| `ds_start_process_fluig` | Inicia processo via REST (mapeado em `ds_de_para_api` como `ds_001`) |
| `ds_workflow_card_save_secure` | Salva o card com validação opcional de obrigatórios (`VALIDATE_REQUIRED`) |
| `ds_card_save` / `ds_card_get` | Persistência/leitura de campos do card |
| `ds_send_task` | Movimenta a tarefa do workflow |
| `ds_proc_card` | Resolve `documentId` a partir do número do processo |
| `ds_workflow_load_context` | Consolida contexto (card + regras de UI + permissão + atividade) |
| `ds_workflow_history_context` | Histórico de movimentos do processo |
| `ds_workflow_permission` / `ds_workflow_rules` | Permissões por atividade (grupo/papel/colleague) |
| `ds_workflow_ui_rules` | Regras de painéis/campos por atividade |
| `dts_usuarios_grupo` | E-mails dos usuários por grupo |
| `dts_getDocumento` | Busca documento no GED por pasta/nome |
| `ds_get_ged_file_base64` / `ds_get_ged_download_url` | Conteúdo base64 / URL de download de documento do GED |
| `dts_salva_doc_ged` / `dts_salva_doc_ged_ws` | Grava documento no GED |
| `dts_envia_email_com_anexo_base64` | Envia e-mail com anexo via microserviço Spring Boot |
| `dts_getGestoresApp` / `dts_getDelegacoes` | Cadastros de apoio (gestores / delegações) |
| `ds_get_user` | Dados do usuário |
| `ds_de_para_api` | Tabela de-para de datasets/endpoints |
| `dts_param_email` | Parâmetros de e-mail (cadastro auxiliar) |

Datasets de **Desligamento** (fora do escopo deste manual): `dts_consulta_func_rescisao`, `dts_consulta_funcionarios_rescisao`, `dts_rm_save_rescisao`, `dts_motivos_desligamento`, `dts_gera_pdf_desligamento`, `dts_getTerminationLetter`.

### Datasets referenciados mas não presentes neste repositório
Definidos diretamente no servidor Fluig (nativos) ou pendentes de versionamento — verificar na implantação:
- `dts_getSequencialNROFicha`, `dts_rm_save_funcionario` (usados em `servicetask77`).
- `dts_frm_parametros` (lido no `afterTaskSave` para config SMTP) — no repositório existe `dts_param_email`; confirmar qual está publicado.
- `dts_frm_app_abertura_vagas` (dataset do formulário, usado pelo widget).
- `ds_wdg_abertura_vagas_permissao` (referenciado em `consultarPermissao` do widget).
- Nativos do Fluig: `colleagueGroup`, `workflowColleagueRole`.

## 9. Integrações externas

| Integração | Como | Onde |
|---|---|---|
| **TOTVS RM** (admissão) | SOAP DataServer (FOPFUNCDATA) via `dts_rm_save_funcionario` | `servicetask77` |
| **Movimentação de Pessoal** | `hAPI.startProcess("solicitacao_movimentacao_pessoal", ...)` | `servicetask67` |
| **GED/ECM** | Kits de documentos de admissão (ZIP) por regime (CLT/estágio/aprendiz), pasta GED `600` | `afterTaskSave` (`getZipAdmissaoGed`) |
| **E-mail com anexo** | Microserviço Spring Boot (`fluig-integrator` / `API_FLUIG`), base64 | `dts_envia_email_com_anexo_base64` |
| **E-mail (HTML)** | SMTP direto (`javax.mail`), config de `dts_frm_parametros` | `afterTaskSave` (`Mailer`) |

## 10. Configuração e ambiente

- **`ds_connector`** entrega credenciais por `ENV` (HML/PROD). O widget envia `ENV` nas chamadas (`ds_start_process_secure`).
- **`ENV` no `afterTaskSave`**: constante no topo do script. `HML` redireciona todos os e-mails para `EMAIL_TESTE`; `PROD` envia aos destinatários reais.
- **`env` no widget**: definido como `PROD` no `wdg_app_abertura_vagas.js`.
- **SMTP**: host/porta/usuário/senha/remetente lidos de `dts_frm_parametros`.
- **Grupos de e-mail**: `g_engenharia`, `g_cargos_salarios`, `g_diretoria`, `g_processo_seletivo`, `g_ti`.

## 11. Implantação (deploy)

1. Publicar os artefatos via **TOTVS Developer Studio (TDS)** no servidor Fluig: datasets, formulário `516`, definição e scripts do processo, e o WAR do widget.
2. Garantir que os datasets **não versionados** (§8) existam no servidor.
3. Conferir grupos de e-mail, parâmetros SMTP (`dts_frm_parametros`) e credenciais (`ds_connector`) do ambiente alvo.
4. Validar as integrações externas (RM, microserviço Spring Boot, GED) no ambiente alvo.

### Checklist de virada (produção)
- [ ] `ENV = "PROD"` em `wkf_app_abertura_vagas.afterTaskSave.js` (senão os e-mails vão para o endereço de teste).
- [ ] `ds_connector` com credenciais de **produção** para `ENV=PROD`.
- [ ] `dts_frm_parametros` com SMTP de produção.
- [ ] Grupos `g_*` populados com os destinatários corretos.
- [ ] ZIPs de admissão presentes no GED (pasta `600`) com os nomes esperados (`DOCUMENTOS - CLT.zip`, `DOCUMENTOS - ESTAGIÁRIO.zip`, `DOCUMENTOS - APRENDIZ.zip`).
- [ ] Datasets `dts_getSequencialNROFicha`, `dts_rm_save_funcionario`, `dts_frm_app_abertura_vagas`, `ds_wdg_abertura_vagas_permissao` publicados.

## 12. Pendências/observações técnicas conhecidas

> Levantadas na auditoria de código; **ainda não corrigidas** (registradas aqui apenas para rastreio).

- **Data de nascimento na integração RM** (`servicetask77`): `dtNascimento` usa mês/ano de `splitDataAdmissao` (data de admissão) em vez de `splitDtNascimento` — provável copy/paste; envia data de nascimento incorreta ao RM.
- **`ENV = "HML"`** fixo no `afterTaskSave`: é configuração de deploy (item do checklist de virada), não um defeito.
- **Funções duplicadas** no `afterTaskSave`: `montaEmailProcessoSeletivo` (idêntica) e `montaLinhaResumo` (larguras 190px vs 170px) — a segunda definição prevalece; código morto/inconsistência de manutenção.
- **IDs de documento do ZIP de admissão vazios** em `GED_ZIP_ADMISSAO_DOCUMENT_IDS_BY_REGIME`: a busca depende sempre do nome do arquivo no GED — confirmar nomes/pasta em produção.
- **`dts_frm_parametros` vs `dts_param_email`**: o `afterTaskSave` lê `dts_frm_parametros`, mas o repositório contém `dts_param_email` — confirmar qual dataset está publicado.
