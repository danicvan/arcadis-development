# Documento de Cutover — Arcadis Fluig RH

**Projeto:** Customizações Fluig ECM (Desligamento + Abertura de Vagas)  
**Cliente:** Arcadis  
**Versão do documento:** 1.0  
**Data:** 23/07/2026  
**Ambiente origem:** Homologação (`arcadislogos187305.fluig.cloudtotvs.com.br`)  
**Ambiente destino:** Produção (a confirmar)

---

## 1. Objetivo

Este documento descreve o plano de cutover para publicação em **produção** das customizações Fluig de RH da Arcadis:

| Processo | Código | Formulário | Status em HML |
|----------|--------|------------|---------------|
| Solicitação de Rescisão (Desligamento) | `wkf_app_desligamento` | 391 — `frm_app_desligamento` | Publicado e validado |
| Solicitação de Vagas e Processo Seletivo | `wkf_app_abertura_vagas` | 516 — `frm_app_abertura_vagas` | Em homologação |

O cutover envolve publicação de artefatos no Fluig, configuração de integrações (RM, GED, API fluig-integrator), ajuste de parâmetros de ambiente e validação funcional ponta a ponta.

---

## 2. Escopo

### 2.1 Dentro do escopo

- Workflows BPM (`wkf_app_desligamento`, `wkf_app_abertura_vagas`)
- Formulários (391, 394, 516, 519, 520)
- Datasets de integração (31 datasets no repositório)
- Widget WCM `wdg_app_abertura_vagas` (arquivo `target/wdg_app_abertura_vagas.war`)
- Configuração de pastas GED, listas de metadados, grupos Fluig e parâmetros SMTP
- Integração com TOTVS RM (`wsDataServer`, `wsConsultaSQL`)
- API auxiliar `fluig-integrator` (geração DOCX/PDF)

### 2.2 Fora do escopo (dependências externas)

| Item | Observação |
|------|------------|
| Processo `solicitacao_movimentacao_pessoal` | Iniciado automaticamente pelo `wkf_app_abertura_vagas` (servicetask67); deve existir em PROD |
| Datasets não versionados neste repositório | `dts_rm_save_funcionario`, `dts_getSequencialNROFicha`, `dts_frm_app_abertura_vagas`, `dts_frm_app_desligamento`, `ds_wdg_abertura_vagas_permissao`, `ds_wdg_abertura_vagas_regras` |
| Infraestrutura Fluig Cloud / RM Cloud | Provisionamento e credenciais gerenciados pela TOTVS/Arcadis |
| Suporte i18n Peru/Chile | Levantamento concluído; implementação não incluída neste cutover |

---

## 3. Arquitetura de integração

```
┌─────────────────────────────────────────────────────────────────┐
│                     Fluig Cloud (Arcadis)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐ │
│  │  Workflows   │  │   Widget     │  │       GED / ECM      │ │
│  │  Desligamento│  │  Abertura    │  │  Templates, cartas,  │ │
│  │  Abertura    │  │  de Vagas    │  │  ZIPs admissão       │ │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬───────────┘ │
│         │                 │                      │             │
│         └────────┬────────┴──────────────────────┘             │
│                  │ Datasets (Rhino JS)                         │
└──────────────────┼─────────────────────────────────────────────┘
                   │
     ┌─────────────┼─────────────┬──────────────────────┐
     ▼             ▼             ▼                      ▼
┌─────────┐  ┌───────────┐  ┌──────────┐  ┌────────────────────┐
│ RM SOAP │  │ RM SQL    │  │ fluig-   │  │ SMTP / E-mail      │
│ wsData  │  │ wsConsulta│  │integrator│  │ (form 394)         │
│ Server  │  │ SQL       │  │ API      │  │                    │
└─────────┘  └───────────┘  └──────────┘  └────────────────────┘
```

### 3.1 Endpoints da API fluig-integrator

| Endpoint | Uso |
|----------|-----|
| `/fluig-integrator/word-base64/generate` | Geração de cartas DOCX (modo legado) e formulário desligamento |
| `/fluig-integrator/html-pdf/generate` | Geração de PDF a partir de HTML (modo atual de carta de rescisão) |

A API deve estar implantada no mesmo domínio do Fluig de produção (mesmo padrão de HML: `https://<dominio-fluig-prod>/fluig-integrator/...`).

### 3.2 Integrações RM

| Dataset | Serviço RM | Operação |
|---------|------------|----------|
| `dts_rm_save_rescisao` | `wsDataServer` — `FopRescisaoData` | Grava rescisão no RM |
| `dts_consulta_funcionarios_rescisao` | `wsConsultaSQL` — sentença `RX.003` | Consulta funcionários |
| `dts_consulta_func_rescisao` | `wsConsultaSQL` | Consulta dados de rescisão |
| `dts_rm_save_funcionario` *(servidor)* | `wsDataServer` | Grava admissão no RM |

**HML atual (a substituir em PROD):**

- RM: `https://arcadis-teste.rm.cloudtotvs.com.br:8051/wsDataServer/IwsDataServer`
- Usuário RM: `moove` (credenciais hardcoded nos datasets — ver seção 6)

---

## 4. Inventário de artefatos

### 4.1 Workflows

| Código | Scripts de evento |
|--------|-------------------|
| `wkf_app_desligamento` | `beforeTaskSave.js`, `afterTaskSave.js`, `servicetask23.js` (RM rescisão), `servicetask33.js` (carta/GED/e-mail) |
| `wkf_app_abertura_vagas` | `beforeStateEntry.js`, `beforeTaskSave.js`, `afterTaskSave.js`, `servicetask67.js` (movimentação), `servicetask77.js` (RM funcionário) |

### 4.2 Formulários

| ID | Nome | Finalidade |
|----|------|------------|
| 391 | `frm_app_desligamento` | Formulário do processo de desligamento |
| 394 | `frm_parametros` | Parâmetros SMTP de e-mail |
| 516 | `frm_app_abertura_vagas` | Formulário de abertura de vagas |
| 519 | Cadastro Centro de Custo - Vagas | Tabela auxiliar de centros de custo |
| 520 | Delegações - Vagas | Tabela auxiliar de delegações |

### 4.3 Datasets (repositório)

```
ds_card_get.js                    ds_card_save.js
ds_connector.js                   ds_de_para_api.js
ds_get_ged_download_url.js        ds_get_ged_file_base64.js
ds_get_user.js                    ds_proc_card.js
ds_send_task.js                   ds_start_process_fluig.js
ds_start_process_secure.js        ds_workflow_card_save_secure.js
ds_workflow_history_context.js    ds_workflow_load_context.js
ds_workflow_permission.js         ds_workflow_rules.js
ds_workflow_ui_rules.js           dts_consulta_func_rescisao.js
dts_consulta_funcionarios_rescisao.js   dts_envia_email_com_anexo_base64.js
dts_gera_pdf_desligamento.js      dts_getDelegacoes.js
dts_getDocumento.js               dts_getGestoresApp.js
dts_getTerminationLetter.js       dts_motivos_desligamento.js
dts_param_email.js                dts_rm_save_rescisao.js
dts_salva_doc_ged.js              dts_salva_doc_ged_ws.js
dts_usuarios_grupo.js
```

### 4.4 Widget

| Código | Artefato | Dataset de formulário |
|--------|----------|----------------------|
| `wdg_app_abertura_vagas` | `wcm/widget/wdg_app_abertura_vagas/target/wdg_app_abertura_vagas.war` | `dts_frm_app_abertura_vagas` |

---

## 5. Mapeamento de ambiente (HML → PROD)

### 5.1 URLs e configuração central (`ds_connector`)

O dataset `ds_connector` centraliza a configuração OAuth e URL base do Fluig. Atualmente possui **apenas a linha HML**:

| Campo | Valor HML (atual) | Valor PROD (preencher) |
|-------|-------------------|------------------------|
| `ENV` | `HML` | `PROD` |
| `FLUIG_BASE_URL` | `https://arcadislogos187305.fluig.cloudtotvs.com.br` | `https://<dominio-prod>` |
| `FLUIG_START_PROCESS_ENDPOINT` | `/process-management/api/v2/processes/{processId}/start` | *(mesmo)* |
| `FLUIG_API_CONSUMER_KEY` | `arcadis-oauth` | *(registrar app OAuth PROD)* |
| `FLUIG_API_CONSUMER_SECRET` | `arcadis-oauth` | *(PROD)* |
| `FLUIG_API_ACCESS_TOKEN` | *(token HML)* | *(PROD)* |
| `FLUIG_API_TOKEN_SECRET` | *(secret HML)* | *(PROD)* |
| `FLUIG_USER` | `jean.carlos` | *(usuário integração PROD)* |
| `FLUIG_PASSWORD` | *(senha HML)* | *(PROD)* |

**Ação:** adicionar linha `PROD` no dataset **após** registrar aplicação OAuth no Fluig de produção.

### 5.2 Flags de ambiente nos scripts de workflow

| Arquivo | Variável | Valor HML | Valor PROD |
|---------|----------|-----------|------------|
| `wkf_app_desligamento.servicetask33.js` | `ENV` | `"HML"` | `"PROD"` |
| `wkf_app_abertura_vagas.afterTaskSave.js` | `ENV` | `"HML"` | `"PROD"` |

Quando `ENV != "PROD"`, os e-mails são redirecionados para endereços de teste:

| Processo | E-mail de teste (não-PROD) |
|----------|---------------------------|
| Desligamento | `daniel.camilo@arcadis.com` |
| Abertura de vagas | `jean.carlos@arcadis.com` |

A função `isProd()` retorna `true` somente quando `ENV === "PROD"`. **Validar após cutover que e-mails reais estão sendo enviados.**

### 5.3 URLs hardcoded em scripts (abertura de vagas)

Atualizar em `wkf_app_abertura_vagas.afterTaskSave.js`:

| Variável | Substituir domínio HML por PROD |
|----------|--------------------------------|
| `LINK_PORTAL_ABERTURA_VAGAS` | URL base do portal PROD |
| `LINK_SOLICITACAO_ABERTURA_VAGAS` | URL de detalhe do processo PROD |
| `LINK_APP_ABERTURA_VAGAS` | URL da página do widget PROD |

### 5.4 Pastas GED — Desligamento

IDs configurados em `wkf_app_desligamento.servicetask33.js` (HML):

| ID HML | Finalidade |
|--------|------------|
| 36761 | Documentos gerados (PDFs de carta) |
| 36762 | Templates de cartas DOCX |
| 36763 | Templates de e-mail DOCX |
| 36764 | Templates de cartas HTML *(opcional)* |
| 36765 | Templates de e-mail HTML *(opcional)* |

**Ação:** criar estrutura equivalente em PROD, documentar novos IDs e atualizar as constantes no script antes da publicação final.

### 5.5 Pastas GED — Abertura de vagas

| ID HML | Finalidade |
|--------|------------|
| 600 | Pasta com ZIPs de documentos de admissão por regime (CLT, Estágio, Aprendiz) |

Documentos esperados na pasta:

- `DOCUMENTOS - CLT.zip`
- `DOCUMENTOS - ESTAGIÁRIO.zip`
- `DOCUMENTOS - APRENDIZ.zip`

Atualizar `GED_ZIP_ADMISSAO_FOLDER_ID` e `GED_ZIP_ADMISSAO_DOCUMENT_IDS_BY_REGIME` se os IDs mudarem em PROD.

### 5.6 Listas de metadados

| Lista | Uso | ID HML |
|-------|-----|--------|
| `ML001061` | Delegações (`dts_getDelegacoes.js`) | `ML001061` |

**Ação:** confirmar ID da lista em PROD (pode diferir de HML) e atualizar `dts_getDelegacoes.js`.

### 5.7 Grupos Fluig necessários

**Desligamento (`wkf_app_desligamento`):**

| Grupo | Atividade |
|-------|-----------|
| `g_app_desligamento` | Início do processo |
| `g_dp` | Equipe de rescisão |
| `g_acervo_tecnico` | Acervo técnico |
| `g_financeiro` | Financeiro |
| `g_telefonia` | Telefonia |
| `g_administrativo` | Administrativo |
| `g_ti` | T.I. / tratamento de erros |

**Abertura de vagas (`wkf_app_abertura_vagas`):**

| Grupo | Atividade |
|-------|-----------|
| `g_ti` | Início / erros |
| `g_cargos_salarios` | Validação de cargos e salários |
| `g_tecnico_rh` | Técnico RH |
| `GestaoDePessoas` | Aprovação GP |
| `g_diretoria` | Aprovação diretoria |
| `g_engenharia` | Aprovação engenharia |
| `g_processo_seletivo` | Processo seletivo |
| `g_admisao` | Admissão |

Grupos adicionais referenciados em e-mails: `g_engenharia`, `g_cargos_salarios`, `g_diretoria`, `g_processo_seletivo`.

---

## 6. Pré-requisitos (checklist)

### 6.1 Infraestrutura e acessos

- [ ] URL de produção Fluig confirmada e acessível
- [ ] Usuário de integração Fluig criado em PROD com permissões adequadas
- [ ] Aplicação OAuth registrada em PROD (consumer key/secret, access token)
- [ ] Endpoint RM de produção disponível (`wsDataServer` e `wsConsultaSQL`)
- [ ] Credenciais RM de produção obtidas (substituir usuário `moove` de teste)
- [ ] API `fluig-integrator` implantada em PROD e endpoints testados
- [ ] Serviços Fluig `wsConsultaSQL` e `wsDataServer` configurados apontando para RM PROD
- [ ] SMTP configurado (formulário 394 / dataset `dts_param_email`)

### 6.2 Conteúdo e cadastros

- [ ] Pastas GED criadas em PROD com templates e ZIPs de admissão
- [ ] Tabela de mapeamento HML → PROD de IDs GED preenchida
- [ ] Lista de delegações (`ML001061` ou equivalente PROD) populada
- [ ] Formulários 519 (centro de custo) e 520 (delegações) com dados iniciais
- [ ] Todos os grupos Fluig listados na seção 5.7 existem em PROD com membros
- [ ] Processo `solicitacao_movimentacao_pessoal` publicado em PROD
- [ ] Datasets externos ao repositório verificados no servidor PROD:
  - [ ] `dts_rm_save_funcionario`
  - [ ] `dts_getSequencialNROFicha`
  - [ ] `dts_frm_app_abertura_vagas`
  - [ ] `dts_frm_app_desligamento`
  - [ ] `ds_wdg_abertura_vagas_permissao`
  - [ ] `ds_wdg_abertura_vagas_regras`

### 6.3 Código e configuração

- [ ] Linha `PROD` adicionada em `ds_connector.js`
- [ ] Credenciais RM atualizadas em `dts_rm_save_rescisao.js` e datasets de consulta
- [ ] `ENV` alterado para `"PROD"` nos scripts de workflow
- [ ] URLs de portal atualizadas em `wkf_app_abertura_vagas.afterTaskSave.js`
- [ ] IDs de pastas GED atualizados nos scripts
- [ ] ID da lista de delegações atualizado em `dts_getDelegacoes.js`
- [ ] Snapshot/export dos artefatos atuais de HML realizado (backup)

### 6.4 Governança

- [ ] Janela de cutover aprovada (data/hora, participantes)
- [ ] Responsáveis definidos: Fluig, RM, negócio (RH), TI
- [ ] Plano de comunicação para usuários finais
- [ ] Ambiente HML congelado durante janela de publicação final

---

## 7. Sequência de deploy

A ordem abaixo respeita dependências entre artefatos. Publicar via **Fluig Studio** (import/publish) salvo indicação contrária.

| Etapa | Artefato | Responsável | Observação |
|-------|----------|-------------|------------|
| 1 | API `fluig-integrator` | TI | Smoke test dos endpoints DOCX e HTML→PDF |
| 2 | Serviços RM no Fluig (`wsConsultaSQL`, `wsDataServer`) | TI/Fluig | Apontar para RM PROD |
| 3 | Datasets de integração (exceto `ds_connector`) | Dev/Fluig | Incluir datasets externos ao repo se necessário |
| 4 | Formulários auxiliares (394, 519, 520) | Dev/Fluig | Dados mestres antes dos processos |
| 5 | Formulários principais (391, 516) | Dev/Fluig | Vincular aos datasets de formulário |
| 6 | Workflows (`wkf_app_desligamento`, `wkf_app_abertura_vagas`) | Dev/Fluig | Publicar com scripts já ajustados para PROD |
| 7 | `ds_connector` com linha PROD | Dev/Fluig | **Último dataset** — ativa integrações OAuth |
| 8 | Widget `wdg_app_abertura_vagas.war` | Dev/Fluig | Registrar no WCM e vincular à página do portal |
| 9 | Permissões de processo e grupos | Fluig Admin | Validar pool de grupos em cada atividade |
| 10 | Testes de fumaça | QA/Negócio | Ver seção 9 |

---

## 8. Plano de execução do cutover

### 8.1 T-7 dias (preparação)

1. Completar checklist da seção 6
2. Executar deploy em ambiente espelho ou PROD fora do horário comercial (se disponível)
3. Documentar todos os IDs de GED e metadados de PROD
4. Validar credenciais RM com chamada de teste (`RX.003` retornando dados)

### 8.2 T-1 dia

1. Congelar alterações no repositório Git
2. Exportar versões atuais dos workflows e formulários de HML
3. Confirmar participantes da janela de cutover
4. Preparar pacote final (branch/tag de release)

### 8.3 Dia D — janela de cutover

| Horário relativo | Atividade |
|------------------|-----------|
| T+0 | Comunicar início da janela; congelar HML |
| T+15min | Executar sequência de deploy (seção 7) |
| T+45min | Atualizar `ds_connector` PROD e flags `ENV` |
| T+60min | Executar testes de fumaça (seção 9) |
| T+90min | Go/No-Go com stakeholders |
| T+120min | Liberar ambiente para usuários piloto ou geral |

### 8.4 T+1 dia (estabilização)

1. Monitorar logs Fluig (`RM_SAVE_RESCISAO`, chamadas integrator, envio de e-mail)
2. Acompanhar primeiras solicitações reais de desligamento e abertura de vagas
3. Registrar incidentes e ajustes necessários

---

## 9. Testes de validação pós-cutover

### 9.1 Desligamento (`wkf_app_desligamento`)

| # | Cenário | Resultado esperado | OK |
|---|---------|-------------------|-----|
| 1 | Iniciar solicitação pelo grupo `g_app_desligamento` | Processo criado com formulário 391 | ☐ |
| 2 | Buscar funcionário por nome/chapa | Dataset `dts_consulta_funcionarios_rescisao` retorna dados RM | ☐ |
| 3 | Completar checklist (DP, Financeiro, TI, etc.) | Tarefas roteadas aos grupos corretos | ☐ |
| 4 | Integração RM rescisão (servicetask23) | Registro gravado no RM sem erro | ☐ |
| 5 | Geração de carta PDF (servicetask33) | PDF gerado via `html-pdf` e salvo no GED | ☐ |
| 6 | Envio de e-mail com anexo | E-mail enviado ao destinatário **real** (não teste) | ☐ |
| 7 | Tratamento de erro de integração | Tarefa encaminhada ao grupo `g_ti` | ☐ |

### 9.2 Abertura de vagas (`wkf_app_abertura_vagas`)

| # | Cenário | Resultado esperado | OK |
|---|---------|-------------------|-----|
| 1 | Abrir widget no portal e iniciar solicitação | Processo criado via `ds_start_process_secure` | ☐ |
| 2 | Fluxo de aprovações (engenharia, C&S, GP, diretoria) | E-mails de notificação aos grupos corretos | ☐ |
| 3 | Processo seletivo e aceite de proposta | E-mails com links corretos (domínio PROD) | ☐ |
| 4 | Início de `solicitacao_movimentacao_pessoal` | Subprocesso criado (servicetask67) | ☐ |
| 5 | Integração RM admissão (servicetask77) | Funcionário gravado no RM | ☐ |
| 6 | Envio de ZIP de admissão por regime | Arquivo correto baixado do GED pasta 600 | ☐ |
| 7 | E-mail de admissão ao candidato | Enviado para e-mail real do candidato | ☐ |

### 9.3 Integrações transversais

| # | Verificação | OK |
|---|-------------|-----|
| 1 | `ds_connector` retorna linha PROD quando `ENV=PROD` | ☐ |
| 2 | OAuth process start funciona no widget | ☐ |
| 3 | Upload de documentos no GED (`dts_salva_doc_ged`) | ☐ |
| 4 | Parâmetros SMTP (`dts_param_email` / form 394) | ☐ |
| 5 | Delegações carregam da lista correta (`dts_getDelegacoes`) | ☐ |

---

## 10. Plano de rollback

### 10.1 Critérios para rollback

- Falha crítica na integração RM que impeça conclusão de processos
- E-mails sendo enviados para destinatários incorretos em massa
- Widget incapaz de iniciar processos (erro OAuth)
- Erro sistemático na geração de cartas/PDFs

### 10.2 Procedimento

| Passo | Ação |
|-------|------|
| 1 | Comunicar rollback aos stakeholders |
| 2 | Despublicar ou reverter workflows para versão anterior (export pré-cutover) |
| 3 | Reverter `ds_connector` para não expor linha PROD (ou restaurar backup) |
| 4 | Restaurar widget anterior se aplicável |
| 5 | Manter HML intacto como referência |
| 6 | Documentar causa raiz e novo plano de cutover |

### 10.3 Limitações

> **Atenção:** operações de escrita no RM (`dts_rm_save_rescisao`, `dts_rm_save_funcionario`) **não são automaticamente reversíveis**. Em caso de dados incorretos gravados no RM, seguir procedimento manual de correção com equipe de folha/RM.

---

## 11. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| IDs de GED diferentes entre HML e PROD | Alto | Alta | Tabela de mapeamento + testes antes do go-live |
| Credenciais hardcoded apontando para HML/teste | Alto | Média | Checklist seção 6.3; revisão de código pré-deploy |
| Datasets ausentes no repositório | Alto | Média | Validar no servidor PROD antes do cutover |
| E-mails de teste em produção | Médio | Média | Confirmar `ENV = "PROD"` e testar `isProd()` |
| Processo dependente não publicado | Alto | Baixa | Validar `solicitacao_movimentacao_pessoal` em PROD |
| API fluig-integrator indisponível | Alto | Baixa | Smoke test prévio; monitoramento pós-cutover |

---

## 12. Contatos e responsabilidades

| Papel | Responsável | Contato |
|-------|-------------|---------|
| Desenvolvimento Fluig | *(preencher)* | |
| Administração Fluig | *(preencher)* | |
| Integração RM | *(preencher)* | |
| Negócio RH | *(preencher)* | |
| TI / Infraestrutura | *(preencher)* | |

---

## 13. Anexos

### A. Tabela de mapeamento GED (preencher em PROD)

| Finalidade | ID HML | ID PROD | Validado |
|------------|--------|---------|----------|
| Documentos gerados (desligamento) | 36761 | | ☐ |
| Templates cartas DOCX | 36762 | | ☐ |
| Templates e-mail DOCX | 36763 | | ☐ |
| Templates cartas HTML | 36764 | | ☐ |
| Templates e-mail HTML | 36765 | | ☐ |
| ZIPs admissão | 600 | | ☐ |

### B. Tabela de mapeamento RM

| Parâmetro | HML/Teste | PROD |
|-----------|-----------|------|
| Endpoint wsDataServer | `arcadis-teste.rm.cloudtotvs.com.br:8051` | |
| Endpoint wsConsultaSQL | *(via serviço Fluig)* | |
| Usuário | `moove` | |
| CODCOLIGADA | `1` | |
| Sentença consulta funcionários | `RX.003` | |

### C. Referências no repositório

| Caminho | Descrição |
|---------|-----------|
| `docs/pendencias.md` | Tracker de pendências do projeto |
| `datasets/ds_connector.js` | Configuração central de ambiente |
| `workflow/scripts/wkf_app_desligamento.servicetask33.js` | Geração de carta, GED, e-mail desligamento |
| `workflow/scripts/wkf_app_abertura_vagas.afterTaskSave.js` | E-mails e links abertura de vagas |
| `wcm/widget/wdg_app_abertura_vagas/target/wdg_app_abertura_vagas.war` | Widget para deploy |

---

## 14. Histórico de revisões

| Versão | Data | Autor | Descrição |
|--------|------|-------|-----------|
| 1.0 | 23/07/2026 | Cloud Agent | Versão inicial gerada a partir do repositório |
