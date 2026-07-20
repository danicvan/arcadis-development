function createDataset(fields, constraints, sortFields) {
    var dsRules = DatasetBuilder.newDataset();
    addColumns(dsRules);

    var PROCESS_ID = "wkf_app_abertura_vagas";

    var processId = getConstraintValue(constraints, "PROCESS_ID");
    var atividade = getConstraintValue(constraints, "ATIVIDADE");
    var allRules = isTrue(getConstraintValue(constraints, "ALL_RULES"));

    processId = normalizeText(processId);
    atividade = normalizeText(atividade);

    if (processId == "") {
        processId = PROCESS_ID;
    }

    var PANELS_BASICOS = [
        "painelDadosGerais",
        "painelDadosVaga",
        "painelDadosAdicionais",
        "painelKitsAdmissionais"
    ];

    var PANELS_ALL = [
        "painelDadosGerais",
        "painelDadosVaga",
        "painelDadosAdicionais",
        "painelKitsAdmissionais",
        "painelPerfilCandidato",
        "painelCompetencias",
        "painelAprovacaoSalarios",
        "painelAprovacaoBUL2",
        "painelAprovacaoGP",
        "painelAprovacaoEngenharia",
        "painelAprovacaoDiretoria",
        "painelProcessoSeletivo",
        "painelResumoProcessoSeletivo",
        "painelCriarMovimentacao",
        "painelAceiteCartaProposta",
        "painelCartaProposta",
        "painelAdmissao",
        "painelAdmissaoDevolucao",
        "painelAdmissaoAsoBradesco",
        "painelAdmissaoChecklist",
        "painelAdmissaoUniformeEpi",
        "painelAdmissaoExportar",
        "painelAdmissaoFinalizar"
    ];

    var HIDDEN_FIELDS = [
        "hd_wk_num_state",
        "hd_wk_next_state",
        "hd_created_via",
        "hd_created_by",
        "hd_integration_user",
        "hd_mat_gestor",
        "hd_email_gestor",
        "hd_cod_ccusto",
        "hd_cod_secao",
        "hd_cod_cargo",
        "hd_status_vaga",
        "hd_payload_vaga",
        "hd_engenharia",
        "hd_aprov_process_seletivo",
        "hd_decisao_aceite_carta",
        "hd_email_admissao_candidato",
        "hd_decisao_admissao",
        "hd_subacao_admissao",
        "hd_status_pedido_aso",
        "hd_msg_pedido_aso",
        "hd_status_carta_bradesco",
        "hd_msg_carta_bradesco",
        "hd_nome_arquivo_carta_bradesco",
        "hd_status_checklist_admissao",
        "hd_msg_checklist_admissao",
        "hd_pedido_compra_uniforme_epi",
        "hd_data_pedido_compra_uniforme_epi",

        "chapaColaborador",
        "cargoAtual",
        "secaoAtual",
        "bul1Atual",
        "bul2Atual",
        "jornadaAtual",
        "horarioAtual",
        "regimeAtual",
        "localidadeAtual",
        "gestorAtual",
        "divisaoAtual",
        "salarioAtual"
    ];

    var READONLY_BASE = [
        "txt_solicitante",
        "txt_resp_aprov_bul2",
        "txt_endereco",
        "txt_complemento",
        "txt_bairro",
        "txt_cidade",
        "txt_estado",
        "txt_cep",
        "txt_valor_total"
    ];

    var FIELDS_DADOS_GERAIS = [
        "ztxt_gestor",
        "txt_solicitante",
        "ztxt_centro_custo",
        "rd_info_projeto",
        "txt_projeto_alocacao",
        "ztxt_divisao",
        "ztxt_bul1",
        "ztxt_bul2",
        "txt_resp_aprov_bul2",
        "ztxt_secao",
        "txt_endereco",
        "txt_complemento",
        "txt_bairro",
        "txt_cidade",
        "txt_estado",
        "txt_cep"
    ];

    var FIELDS_DADOS_VAGA = [
        "sl_exame_rac",
        "rd_local_trab",
        "ztxt_cargo_prop",
        "rd_condutor",
        "txt_salario_prop",
        "sl_adicional",
        "rd_regime_contrat",
        "txt_prazo_contrato",
        "rd_horario",
        "txt_horario_desc",
        "ztxt_outros_horarios",
        "sl_regime_trab",
        "txta_regime_trab",
        "txta_just_regime",
        "rd_motivo_contrat",
        "txt_prof_subst",
        "txta_just_pt",
        "txta_just_en"
    ];

    var FIELDS_DADOS_ADICIONAIS = [
        "rd_refeicao_local",
        "chk_cond_outros",
        "txt_cond_vaga_just",
        "rd_cand_indicado",
        "chk_disp_avaliacao",
        "txta_info_adic",
        "txta_coment_anexos"
    ];

    var FIELDS_KITS = [
        "rd_computador",
        "rd_celular",
        "lista_kit_tecnologia",
        "txt_kit_tecnologia_desc",
        "lista_kit_perifericos",
        "txt_kit_perifericos_desc",
        "lista_kit_ergonomia",
        "txt_kit_ergonomia_desc",
        "lista_kit_uniformes",
        "txt_lista_kit_uniformes_desc",
        "lista_kit_epi",
        "txt_kit_epi_desc",
        "txt_valor_total"
    ];

    var FIELDS_PERFIL_CANDIDATO = [
        "txta_resp_1",
        "txta_resp_2",
        "txta_resp_3",
        "txta_resp_4",
        "txta_resp_5",
        "txta_exp_anterior",
        "txt_tempo_exp_ant",
        "txt_grau_escolar",
        "txt_form_academica",
        "txt_nivel_ingles",
        "txt_nivel_espanhol",
        "txta_softwares",
        "txta_conhec_tec",
        "txta_cursos_comp",
        "txta_perfil_comp",
        "txta_emp_concorr",
        "txta_desc_projeto",
        "txt_regiao_atuacao",
        "txt_aceita_regiao",
        "txt_cond_especiais",
        "txt_disp_viagens",
        "rd_prioridade"
    ];

    var FIELDS_COMPETENCIAS = [
        "chk_gestao_equipe",
        "chk_negociacao",
        "chk_comunicacao",
        "chk_organizacao",
        "chk_inovacao",
        "chk_visao_estrat",
        "chk_gestao_tecnica",
        "chk_visao_sistem",
        "chk_senso_urgencia",
        "chk_foco_result",
        "chk_trab_equipe",
        "chk_foco_solucao",
        "chk_pontualidade",
        "chk_foco_cliente",
        "chk_planejamento",
        "chk_proatividade",
        "chk_rel_interp",
        "chk_form_acad_req",
        "chk_exp_especifica",
        "chk_conh_tec_req",
        "txt_outros_req"
    ];

    var FIELDS_APROV_SALARIOS = [
        "sl_cargo_proposto",
        "txt_salario_proposto",
        "txt_grade_hay",
        "txt_arcadis_level",
        "txt_perc_faixa",
        "txt_salario_aprovado",
        "rd_aprovacao",
        "txta_coment_aprovacao"
    ];

    var FIELDS_APROV_BUL2 = [
        "rd_aprov_bul2"
    ];

    var FIELDS_APROV_GP = [
        "rd_aprov_gp"
    ];

    var FIELDS_APROV_ENGENHARIA = [
        "rd_aprov_engenharia",
        "txta_coment_engenharia"
    ];

    var FIELDS_APROV_DIRETORIA = [
        "rd_aprov_diretoria",
        "txta_coment_diretoria"
    ];

    var FIELDS_PROCESSO_SELETIVO = [
        "dt_inicio_processo",
        "ztxt_resp_processo_sl",
        "sl_tipo_req",
        "nr_curriculos_fem",
        "nr_curriculos_masc",
        "nr_curriculos_total",
        "dt_entrevista_rh",
        "dt_entrevista_gestor",
        "txt_obs_ps",
        "sl_genero_aprovado",
        "dt_fechamento",
        "nr_total_dias",
        "rd_standby",
        "dt_inicio_standby",
        "dt_fim_standby",
        "txt_id_oracle"
    ];

    var FIELDS_ACEITE_CARTA_PROPOSTA = [
        "txta_obs_aceite_carta"
    ];

    var EDITABLE_ACEITE_CARTA_PROPOSTA = [
        "txta_obs_aceite_carta"
    ];

    var FIELDS_CRIAR_MOVIMENTACAO = [
        "ztxt_colaborador",
        "txt_cargo_aprovado",
        "txt_secao",
        "txt_cidade_estado",
        "txt_horario",
        "txt_obs_movimentacao"
    ];

    var FIELDS_ADMISSAO_BASE = [
        "txt_adm_nome_candidato",
        "txt_adm_email_candidato",
        "txt_adm_telefone_candidato",
        "dt_adm_nascimento",
        "txt_adm_rg",
        "txt_adm_cpf",
        "txt_adm_cidade_exame",
        "dt_adm_preferencia_exame",
        "txt_adm_exame_rac",
        "sl_adm_categoria_esocial",
        "dt_adm_envio_documentos",
        "txt_adm_copia_aso",
        "txta_adm_obs_aso"
    ];

    var FIELDS_ADMISSAO_DEVOLUCAO = [
        "rd_devolver_admissao_para",
        "rd_motivo_devolucao_ps",
        "txta_obs_devolucao_admissao"
    ];

    var FIELDS_ADMISSAO_CHECKLIST = [
        "txt_checklist_copia_para",
        "chk_nao_enviar_cobranca_candidato",
        "txta_obs_checklist_admissao"
    ];

    var FIELDS_ADMISSAO_UNIFORME_EPI = [
        "txt_unif_social_tipo",
        "sl_unif_social_genero",
        "sl_unif_social_tamanho",
        "txt_unif_polo_tipo",
        "sl_unif_polo_genero",
        "sl_unif_polo_tamanho",
        "txt_epi_tamanho_botina",
        "txta_obs_uniforme_epi"
    ];

    var FIELDS_ADMISSAO_EXPORTAR = [
        "dt_prev_admissao_export"
    ];

    var FIELDS_ADMISSAO_FINALIZAR = [
        "dt_recebimento_aso_admissao",
        "dt_admissao_final",
        "txt_email_colaborador_copia_final",
        "txt_email_gestor_copia_final",
        "chk_nao_enviar_email_colaborador_final"
    ];

    var FIELDS_ADMISSAO = concatArrays([
        FIELDS_ADMISSAO_BASE,
        FIELDS_ADMISSAO_DEVOLUCAO,
        FIELDS_ADMISSAO_CHECKLIST,
        FIELDS_ADMISSAO_UNIFORME_EPI,
        FIELDS_ADMISSAO_EXPORTAR,
        FIELDS_ADMISSAO_FINALIZAR
    ]);

    var PANELS_DADOS_GERAIS_VAGA = [
        "painelDadosGerais",
        "painelDadosVaga"
    ];

    var FIELDS_DADOS_GERAIS_VAGA = concatArrays([
        FIELDS_DADOS_GERAIS,
        FIELDS_DADOS_VAGA
    ]);

    var FIELDS_BASICOS = concatArrays([
        FIELDS_DADOS_GERAIS,
        FIELDS_DADOS_VAGA,
        FIELDS_DADOS_ADICIONAIS,
        FIELDS_KITS
    ]);

    var ALL_FIELDS = concatArrays([
        FIELDS_DADOS_GERAIS,
        FIELDS_DADOS_VAGA,
        FIELDS_DADOS_ADICIONAIS,
        FIELDS_KITS,
        FIELDS_PERFIL_CANDIDATO,
        FIELDS_COMPETENCIAS,
        FIELDS_APROV_SALARIOS,
        FIELDS_APROV_BUL2,
        FIELDS_APROV_GP,
        FIELDS_APROV_ENGENHARIA,
        FIELDS_APROV_DIRETORIA,
        FIELDS_PROCESSO_SELETIVO,
        FIELDS_ACEITE_CARTA_PROPOSTA,
        FIELDS_CARTA_PROPOSTA,
        FIELDS_CRIAR_MOVIMENTACAO,
        FIELDS_ADMISSAO,
        HIDDEN_FIELDS
    ]);

    var REQUIRED_ABERTURA = [
        "ztxt_centro_custo",
        "rd_info_projeto",
        "ztxt_divisao",
        "ztxt_bul1",
        "ztxt_bul2",
        "ztxt_secao",
        "rd_local_trab",
        "ztxt_cargo_prop",
        "rd_condutor",
        "txt_salario_prop",
        "rd_regime_contrat",
        "rd_horario",
        "sl_regime_trab",
        "rd_motivo_contrat",
        "txta_just_pt",
        "txta_just_en",
        "rd_computador",
        "rd_celular"
    ];

    var EDITABLE_ABERTURA = diffArray(FIELDS_BASICOS, READONLY_BASE);

    var EDITABLE_APROV_SALARIOS = [
        "txt_grade_hay",
        "txt_arcadis_level",
        "txt_perc_faixa",
        "txt_salario_aprovado",
        "rd_aprovacao",
        "txta_coment_aprovacao"
    ];

    var EDITABLE_CRIAR_MOVIMENTACAO = [
        "ztxt_colaborador",
        "txt_obs_movimentacao"
    ];

    var REQUIRED_APROV_SALARIOS = [
        "txt_grade_hay",
        "txt_arcadis_level",
        "txt_perc_faixa",
        "txt_salario_aprovado",
        "rd_aprovacao"
    ];

    var REQUIRED_APROV_BUL2 = [
        "rd_aprov_bul2"
    ];

    var REQUIRED_APROV_GP = [
        "rd_aprov_gp"
    ];

    var REQUIRED_APROV_ENGENHARIA = [
        "rd_aprov_engenharia"
    ];

    var REQUIRED_APROV_DIRETORIA = [
        "rd_aprov_diretoria"
    ];

    var PANELS_ADMISSAO = [
        "painelDadosGerais",
        "painelDadosVaga",
        "painelDadosAdicionais",
        "painelKitsAdmissionais",
        "painelAdmissao",
        "painelAdmissaoDevolucao",
        "painelAdmissaoAsoBradesco",
        "painelAdmissaoChecklist",
        "painelAdmissaoUniformeEpi",
        "painelAdmissaoExportar",
        "painelAdmissaoFinalizar"
    ];

    var EDITABLE_ADMISSAO = FIELDS_ADMISSAO;

    var REQUIRED_ADMISSAO = [
        "txt_adm_nome_candidato",
        "txt_adm_email_candidato",
        "txt_adm_telefone_candidato"
    ];

    var FIELDS_CARTA_PROPOSTA = [
        "txt_nome_candidato_aprovado",
        "txt_email_candidato",
        "txt_telefone_candidato",
        "txt_id_pessoa_oracle",
        "chk_retira_equip_escritorio",
        "chk_enviar_carta_candidato",
        "txta_obs_equipe_admissao"
    ];

    var EDITABLE_CARTA_PROPOSTA = [
        "txt_nome_candidato_aprovado",
        "txt_email_candidato",
        "txt_telefone_candidato",
        "txt_id_pessoa_oracle",
        "chk_retira_equip_escritorio",
        "chk_enviar_carta_candidato",
        "txta_obs_equipe_admissao"
    ];

    addRule(
        dsRules,
        PROCESS_ID,
        "",
        arrToCsv(PANELS_BASICOS),
        arrToCsv(PANELS_BASICOS),
        arrToCsv(FIELDS_BASICOS),
        arrToCsv(EDITABLE_ABERTURA),
        arrToCsv(REQUIRED_ABERTURA),
        arrToCsv(diffArray(ALL_FIELDS, EDITABLE_ABERTURA)),
        arrToCsv(HIDDEN_FIELDS),
        "Nova solicitação em preenchimento - regra inicial vazia."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "0",
        arrToCsv(PANELS_BASICOS),
        arrToCsv(PANELS_BASICOS),
        arrToCsv(FIELDS_BASICOS),
        arrToCsv(EDITABLE_ABERTURA),
        arrToCsv(REQUIRED_ABERTURA),
        arrToCsv(diffArray(ALL_FIELDS, EDITABLE_ABERTURA)),
        arrToCsv(HIDDEN_FIELDS),
        "Nova solicitação em preenchimento - atividade 0."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "1",
        arrToCsv(PANELS_BASICOS),
        arrToCsv(PANELS_BASICOS),
        arrToCsv(FIELDS_BASICOS),
        arrToCsv(EDITABLE_ABERTURA),
        arrToCsv(REQUIRED_ABERTURA),
        arrToCsv(diffArray(ALL_FIELDS, EDITABLE_ABERTURA)),
        arrToCsv(HIDDEN_FIELDS),
        "Nova solicitação em preenchimento - atividade 1."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "4",
        arrToCsv(PANELS_BASICOS),
        arrToCsv(PANELS_BASICOS),
        arrToCsv(FIELDS_BASICOS),
        arrToCsv(EDITABLE_ABERTURA),
        arrToCsv(REQUIRED_ABERTURA),
        arrToCsv(diffArray(ALL_FIELDS, EDITABLE_ABERTURA)),
        arrToCsv(HIDDEN_FIELDS),
        "Nova solicitação em preenchimento - atividade 4."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "5",
        arrToCsv(concatArrays([PANELS_BASICOS, ["painelAprovacaoSalarios"]])),
        "painelAprovacaoSalarios",
        arrToCsv(concatArrays([FIELDS_BASICOS, FIELDS_APROV_SALARIOS])),
        arrToCsv(EDITABLE_APROV_SALARIOS),
        arrToCsv(REQUIRED_APROV_SALARIOS),
        arrToCsv(diffArray(ALL_FIELDS, EDITABLE_APROV_SALARIOS)),
        arrToCsv(HIDDEN_FIELDS),
        "Validação de Cargos e Salários."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "11",
        arrToCsv(concatArrays([PANELS_BASICOS, ["painelAprovacaoBUL2"]])),
        "painelAprovacaoBUL2",
        arrToCsv(concatArrays([FIELDS_BASICOS, FIELDS_APROV_BUL2])),
        arrToCsv(FIELDS_APROV_BUL2),
        arrToCsv(REQUIRED_APROV_BUL2),
        arrToCsv(diffArray(ALL_FIELDS, FIELDS_APROV_BUL2)),
        arrToCsv(HIDDEN_FIELDS),
        "Aprovação BUL2."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "26",
        arrToCsv(concatArrays([PANELS_BASICOS, ["painelAprovacaoGP"]])),
        "painelAprovacaoGP",
        arrToCsv(concatArrays([FIELDS_BASICOS, FIELDS_APROV_GP])),
        arrToCsv(FIELDS_APROV_GP),
        arrToCsv(REQUIRED_APROV_GP),
        arrToCsv(diffArray(ALL_FIELDS, FIELDS_APROV_GP)),
        arrToCsv(HIDDEN_FIELDS),
        "Aprovação Gestão de Pessoas."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "30",
        arrToCsv(concatArrays([PANELS_BASICOS, ["painelAprovacaoDiretoria"]])),
        "painelAprovacaoDiretoria",
        arrToCsv(concatArrays([FIELDS_BASICOS, FIELDS_APROV_DIRETORIA])),
        arrToCsv(FIELDS_APROV_DIRETORIA),
        arrToCsv(REQUIRED_APROV_DIRETORIA),
        arrToCsv(diffArray(ALL_FIELDS, FIELDS_APROV_DIRETORIA)),
        arrToCsv(HIDDEN_FIELDS),
        "Aprovação Diretoria."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "37",
        arrToCsv(['painelResumoProcessoSeletivo']),
        "painelCriarMovimentacao",
        arrToCsv(concatArrays([FIELDS_BASICOS, FIELDS_CRIAR_MOVIMENTACAO])),
        arrToCsv(EDITABLE_CRIAR_MOVIMENTACAO),
        "",
        arrToCsv(diffArray(ALL_FIELDS, EDITABLE_CRIAR_MOVIMENTACAO)),
        arrToCsv(HIDDEN_FIELDS),
        "Criar movimentação."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "115",
        arrToCsv(concatArrays([PANELS_BASICOS, ["painelAprovacaoEngenharia"]])),
        "painelAprovacaoEngenharia",
        arrToCsv(concatArrays([FIELDS_BASICOS, FIELDS_APROV_ENGENHARIA])),
        arrToCsv(FIELDS_APROV_ENGENHARIA),
        arrToCsv(REQUIRED_APROV_ENGENHARIA),
        arrToCsv(diffArray(ALL_FIELDS, FIELDS_APROV_ENGENHARIA)),
        arrToCsv(HIDDEN_FIELDS),
        "Aprovação Engenharia."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "48",
        arrToCsv(concatArrays([
            PANELS_DADOS_GERAIS_VAGA,
            [
                "painelAceiteCartaProposta",
                "painelCartaProposta"
            ]
        ])),
        arrToCsv([
            "painelAceiteCartaProposta",
            "painelCartaProposta"
        ]),
        arrToCsv(concatArrays([
            FIELDS_DADOS_GERAIS_VAGA,
            FIELDS_ACEITE_CARTA_PROPOSTA,
            FIELDS_CARTA_PROPOSTA
        ])),
        arrToCsv(concatArrays([
            EDITABLE_ACEITE_CARTA_PROPOSTA,
            EDITABLE_CARTA_PROPOSTA
        ])),
        "",
        arrToCsv(diffArray(ALL_FIELDS, concatArrays([
            EDITABLE_ACEITE_CARTA_PROPOSTA,
            EDITABLE_CARTA_PROPOSTA
        ]))),
        arrToCsv(HIDDEN_FIELDS),
        "Aceite Carta Proposta."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "60",
        arrToCsv(PANELS_ADMISSAO),
        "painelAdmissao",
        arrToCsv(concatArrays([FIELDS_BASICOS, FIELDS_ADMISSAO])),
        arrToCsv(EDITABLE_ADMISSAO),
        arrToCsv(REQUIRED_ADMISSAO),
        arrToCsv(diffArray(ALL_FIELDS, EDITABLE_ADMISSAO)),
        arrToCsv(HIDDEN_FIELDS),
        "Admissão Preenche Informações."
    );

    addRule(
        dsRules,
        PROCESS_ID,
        "*",
        arrToCsv(PANELS_BASICOS),
        "",
        arrToCsv(FIELDS_BASICOS),
        "",
        "",
        arrToCsv(ALL_FIELDS),
        arrToCsv(HIDDEN_FIELDS),
        "Solicitação em modo consulta."
    );

    return filterRules(dsRules, processId, atividade, allRules);
}

function addColumns(ds) {
    ds.addColumn("processId");
    ds.addColumn("atividade");
    ds.addColumn("visiblePanels");
    ds.addColumn("editablePanels");
    ds.addColumn("visibleFields");
    ds.addColumn("editableFields");
    ds.addColumn("requiredFields");
    ds.addColumn("readonlyFields");
    ds.addColumn("hiddenFields");
    ds.addColumn("message");
}

function addRule(
    ds,
    processId,
    atividade,
    visiblePanels,
    editablePanels,
    visibleFields,
    editableFields,
    requiredFields,
    readonlyFields,
    hiddenFields,
    message
) {
    ds.addRow([
        normalizeText(processId),
        normalizeText(atividade),
        normalizeText(visiblePanels),
        normalizeText(editablePanels),
        normalizeText(visibleFields),
        normalizeText(editableFields),
        normalizeText(requiredFields),
        normalizeText(readonlyFields),
        normalizeText(hiddenFields),
        normalizeText(message)
    ]);
}

function filterRules(originalDs, processId, atividade, allRules) {
    var ds = DatasetBuilder.newDataset();
    addColumns(ds);

    processId = normalizeText(processId);
    atividade = normalizeText(atividade);

    var exactFound = false;
    var fallbackIndex = -1;

    for (var i = 0; i < originalDs.rowsCount; i++) {
        var p = normalizeText(originalDs.getValue(i, "processId"));
        var a = normalizeText(originalDs.getValue(i, "atividade"));

        if (processId && p != processId) {
            continue;
        }

        if (allRules) {
            copyRow(originalDs, ds, i);
            continue;
        }

        if (a == atividade) {
            copyRow(originalDs, ds, i);
            exactFound = true;
            break;
        }

        if (a == "*" && fallbackIndex < 0) {
            fallbackIndex = i;
        }
    }

    if (!allRules && !exactFound && fallbackIndex >= 0) {
        copyRow(originalDs, ds, fallbackIndex);
    }

    return ds;
}

function copyRow(fromDs, toDs, rowIndex) {
    toDs.addRow([
        normalizeText(fromDs.getValue(rowIndex, "processId")),
        normalizeText(fromDs.getValue(rowIndex, "atividade")),
        normalizeText(fromDs.getValue(rowIndex, "visiblePanels")),
        normalizeText(fromDs.getValue(rowIndex, "editablePanels")),
        normalizeText(fromDs.getValue(rowIndex, "visibleFields")),
        normalizeText(fromDs.getValue(rowIndex, "editableFields")),
        normalizeText(fromDs.getValue(rowIndex, "requiredFields")),
        normalizeText(fromDs.getValue(rowIndex, "readonlyFields")),
        normalizeText(fromDs.getValue(rowIndex, "hiddenFields")),
        normalizeText(fromDs.getValue(rowIndex, "message"))
    ]);
}

function getConstraintValue(constraints, field) {
    if (!constraints) return "";

    var fieldUpper = normalizeText(field).toUpperCase();

    for (var i = 0; i < constraints.length; i++) {
        var constraintName = "";

        if (constraints[i].fieldName) {
            constraintName = constraints[i].fieldName;
        } else if (constraints[i]._field) {
            constraintName = constraints[i]._field;
        } else if (constraints[i].field) {
            constraintName = constraints[i].field;
        }

        if (normalizeText(constraintName).toUpperCase() == fieldUpper) {
            if (constraints[i].initialValue != null && constraints[i].initialValue != undefined) {
                return normalizeText(constraints[i].initialValue);
            }

            if (constraints[i]._initialValue != null && constraints[i]._initialValue != undefined) {
                return normalizeText(constraints[i]._initialValue);
            }

            return "";
        }
    }

    return "";
}

function concatArrays(groups) {
    var out = [];

    for (var i = 0; i < groups.length; i++) {
        var arr = groups[i];

        if (!arr) continue;

        for (var j = 0; j < arr.length; j++) {
            if (!contains(out, arr[j])) {
                out.push(arr[j]);
            }
        }
    }

    return out;
}

function diffArray(baseArr, removeArr) {
    var out = [];

    baseArr = baseArr || [];
    removeArr = removeArr || [];

    for (var i = 0; i < baseArr.length; i++) {
        if (!contains(removeArr, baseArr[i])) {
            out.push(baseArr[i]);
        }
    }

    return out;
}

function cloneArray(arr) {
    var out = [];

    arr = arr || [];

    for (var i = 0; i < arr.length; i++) {
        out.push(arr[i]);
    }

    return out;
}

function contains(arr, value) {
    value = normalizeText(value);

    arr = arr || [];

    for (var i = 0; i < arr.length; i++) {
        if (normalizeText(arr[i]) == value) {
            return true;
        }
    }

    return false;
}

function arrToCsv(arr) {
    if (!arr || arr.length == 0) return "";
    return arr.join(",");
}

function normalizeText(value) {
    if (value == null || value == undefined) {
        return "";
    }

    return String(value).replace(/^\s+|\s+$/g, "");
}

function isTrue(value) {
    value = normalizeText(value).toLowerCase();

    return (
        value == "true" ||
        value == "s" ||
        value == "sim" ||
        value == "1" ||
        value == "yes"
    );
}