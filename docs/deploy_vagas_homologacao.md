# Checklist de Deploy — Vagas (Homologação)

Inventário de datasets a subir para a **Solicitação de Abertura de Vagas e Processo Seletivo** (`wkf_app_abertura_vagas`). Marque `[x]` conforme for subindo.

> Progresso na última atualização: **13 de 33** subidos.

## Datasets (33)

- [ ] ds_connector
- [ ] ds_start_process_secure
- [ ] ds_workflow_card_save_secure
- [ ] ds_send_task
- [ ] ds_workflow_history_context
- [x] ds_workflow_load_context
- [ ] ds_workflow_permission
- [x] ds_workflow_rules
- [ ] ds_workflow_ui_rules
- [ ] ds_proc_card
- [ ] ds_card_get
- [ ] ds_card_save
- [ ] dts_usuarios_grupo
- [ ] dts_getDocumento
- [ ] ds_get_ged_file_base64
- [ ] dts_envia_email_com_anexo_base64
- [x] dts_getCadCentrosCustoVagas
- [x] dts_getDelegacoesVagas
- [ ] dts_divisao_rm_vagas
- [x] dts_bul1_vagas
- [x] dts_bul2_vagas
- [x] dts_secao_rm_vagas
- [x] dts_cargos_vagas
- [x] dts_horarios_vagas
- [x] dts_listaKit_vagas
- [x] dts_kits_vagas
- [ ] ds_consulta_colaborador
- [ ] ds_consulta_situacao_colaborador
- [ ] dts_frm_parametros
- [x] dts_getSequencialNROFicha
- [x] dts_rm_save_funcionario
- [ ] ds_wdg_abertura_vagas_permissao
- [ ] ds_wdg_abertura_vagas_regras

## Divergências a conferir

- **`dts_divisao_rm` (subiu) × `dts_divisao_rm_vagas` (o form chama):** nomes diferentes. Confirmar para qual dataset o zoom de divisão no form `516` aponta; senão a combo de divisão não popula.
- **`dts_centro_custo_rm` e `dts_colaboradores` (subiram):** não constam na lista dos 33 (o código do Vagas não os referencia diretamente). Provavelmente são datasets de apoio; não substituem `ds_consulta_colaborador` nem `ds_consulta_situacao_colaborador`, que o form chama pelo nome exato.

## Origem dos datasets

Presentes neste repositório (`datasets/*.js`):
`ds_connector`, `ds_start_process_secure`, `ds_workflow_card_save_secure`, `ds_send_task`, `ds_workflow_history_context`, `ds_workflow_load_context`, `ds_workflow_permission`, `ds_workflow_rules`, `ds_workflow_ui_rules`, `ds_proc_card`, `ds_card_get`, `ds_card_save`, `dts_usuarios_grupo`, `dts_getDocumento`, `ds_get_ged_file_base64`, `dts_envia_email_com_anexo_base64`.

Devem já existir no servidor (não versionados neste repo — zoom/RM/parâmetros/legado da widget):
`dts_getCadCentrosCustoVagas`, `dts_getDelegacoesVagas`, `dts_divisao_rm_vagas`, `dts_bul1_vagas`, `dts_bul2_vagas`, `dts_secao_rm_vagas`, `dts_cargos_vagas`, `dts_horarios_vagas`, `dts_listaKit_vagas`, `dts_kits_vagas`, `ds_consulta_colaborador`, `ds_consulta_situacao_colaborador`, `dts_frm_parametros`, `dts_getSequencialNROFicha`, `dts_rm_save_funcionario`, `ds_wdg_abertura_vagas_permissao`, `ds_wdg_abertura_vagas_regras`.

## Demais artefatos do deploy (além dos datasets)

- **Widget:** `wcm/widget/wdg_app_abertura_vagas/`
- **Forms:** `516 - frm_app_abertura_vagas`, `519 - Cadastro Centro de Custo - Vagas`, `520 - Delegações - Vagas`, `394 - frm_parametros`
- **Processo + scripts:** `workflow/.resources/wkf_app_abertura_vagas.ecm30.xml`, `workflow/diagrams/wkf_app_abertura_vagas.process` e os eventos `workflow/scripts/wkf_app_abertura_vagas.*.js` (`beforeStateEntry`, `beforeTaskSave`, `afterTaskSave`, `servicetask67`, `servicetask77`).

Ordem sugerida: datasets → forms → processo/scripts → widget.

## Observação de ambiente

Em homologação, `ENV = "HML"` no `afterTaskSave` está correto (e-mails vão para o endereço de teste). Trocar para `PROD` somente na virada.
