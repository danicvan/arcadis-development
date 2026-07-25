var wdg_app_abertura_vagas = SuperWidget.extend({
    instanceId: null,
    formId: null,

    processId: "wkf_app_abertura_vagas",
    workflowMap: {
        etapas: [
            {
                id: "inicio",
                nome: "Início / Classificação da Vaga",
                atividades: ["4", "113"],
            },
            {
                id: "engenharia",
                nome: "Aprovação Engenharia",
                atividades: ["115", "117"],
            },
            {
                id: "cargos_salarios",
                nome: "Cargos e Salários",
                atividades: ["5", "7"],
            },
            {
                id: "aprovacoes",
                nome: "Aprovações",
                atividades: ["11", "21", "26", "28", "30", "32"],
            },
            {
                id: "processo_seletivo",
                nome: "Processo Seletivo",
                atividades: ["37", "42", "48", "52"],
            },
            {
                id: "integracao_processo",
                nome: "Integração Processo Interno / Misto",
                atividades: ["67", "69", "74", "93"],
            },
            {
                id: "admissao",
                nome: "Admissão",
                atividades: ["60", "62", "65", "77", "100", "103", "106", "17"],
            },
            {
                id: "finalizacao",
                nome: "Finalização",
                atividades: ["9", "24", "39", "44", "46", "57", "108", "121"],
            },
        ],

        atividades: {
            4: {
                nome: "Início",
                tipo: "start",
                etapa: "inicio",
                proximas: ["113"],
                autoNext: "113",
            },

            113: {
                nome: "Vaga de Engenharia?",
                tipo: "gateway",
                etapa: "inicio",
                proximas: ["115", "5"],
                autoNext: "",
                rotas: {
                    engenharia: "115",
                    naoEngenharia: "5",
                },
            },

            115: {
                nome: "Aprovação Engenharia",
                tipo: "userTask",
                etapa: "engenharia",
                proximas: ["117"],
                autoNext: "117",
            },

            117: {
                nome: "Aprovado?",
                tipo: "gateway",
                etapa: "engenharia",
                proximas: ["5", "121"],
                autoNext: "",
                rotas: {
                    aprovado: "5",
                    cancelado: "121",
                },
            },

            5: {
                nome: "Validação de Cargos e Salários",
                tipo: "userTask",
                etapa: "cargos_salarios",
                proximas: ["7"],
                autoNext: "7",
            },

            7: {
                nome: "Aprovado?",
                tipo: "gateway",
                etapa: "cargos_salarios",
                proximas: ["9", "11"],
                autoNext: "",
                rotas: {
                    cancelado: "9",
                    aprovado: "11",
                },
            },

            9: {
                nome: "Fim com cancelamento de processo",
                tipo: "cancelEnd",
                etapa: "finalizacao",
                proximas: [],
                autoNext: "",
            },

            11: {
                nome: "Aprovação Responsável BUL2",
                tipo: "userTask",
                etapa: "aprovacoes",
                proximas: ["21"],
                autoNext: "21",
            },

            21: {
                nome: "Aprovado?",
                tipo: "gateway",
                etapa: "aprovacoes",
                proximas: ["24", "26"],
                autoNext: "",
                rotas: {
                    cancelado: "24",
                    aprovado: "26",
                },
            },

            24: {
                nome: "Fim com cancelamento de processo",
                tipo: "cancelEnd",
                etapa: "finalizacao",
                proximas: [],
                autoNext: "",
            },

            26: {
                nome: "Aprovação Gestão de Pessoas",
                tipo: "userTask",
                etapa: "aprovacoes",
                proximas: ["28"],
                autoNext: "28",
            },

            28: {
                nome: "Cargo Gerente ou Diretor?",
                tipo: "gateway",
                etapa: "aprovacoes",
                proximas: ["30", "37"],
                autoNext: "",
                rotas: {
                    gerenteOuDiretor: "30",
                    demaisCargos: "37",
                },
            },

            30: {
                nome: "Aprovação Diretoria",
                tipo: "userTask",
                etapa: "aprovacoes",
                proximas: ["32"],
                autoNext: "32",
            },

            32: {
                nome: "Aprovado?",
                tipo: "gateway",
                etapa: "aprovacoes",
                proximas: ["39", "37"],
                autoNext: "",
                rotas: {
                    cancelado: "39",
                    aprovado: "37",
                },
            },

            37: {
                nome: "Processo Seletivo Preenche Informações",
                tipo: "userTask",
                etapa: "processo_seletivo",
                proximas: ["42"],
                autoNext: "42",
            },

            39: {
                nome: "Fim com cancelamento de processo",
                tipo: "cancelEnd",
                etapa: "finalizacao",
                proximas: [],
                autoNext: "",
            },

            42: {
                nome: "Status Solicitação",
                tipo: "gateway",
                etapa: "processo_seletivo",
                proximas: ["44", "46", "48", "67"],
                autoNext: "",
                rotas: {
                    cancelado: "44",
                    finalizado: "46",
                    cartaProposta: "48",
                    processoInternoMisto: "67",
                },
            },

            44: {
                nome: "Fim com cancelamento de processo",
                tipo: "cancelEnd",
                etapa: "finalizacao",
                proximas: [],
                autoNext: "",
            },

            46: {
                nome: "Fim",
                tipo: "end",
                etapa: "finalizacao",
                proximas: [],
                autoNext: "",
            },

            48: {
                nome: "Valida Aceite da Carta Proposta",
                tipo: "userTask",
                etapa: "processo_seletivo",
                proximas: ["52"],
                autoNext: "52",
            },

            52: {
                nome: "Aprovado?",
                tipo: "gateway",
                etapa: "processo_seletivo",
                proximas: ["57", "54", "60"],
                autoNext: "",
                rotas: {
                    cancelado: "57",
                    voltarProcessoSeletivo: "54",
                    aprovado: "60",
                },
            },

            54: {
                nome: "Link para Processo Seletivo Preenche Informações",
                tipo: "linkThrow",
                etapa: "processo_seletivo",
                proximas: ["37"],
                autoNext: "",
                linkResolvePara: "37",
            },

            55: {
                nome: "Recebe Link Processo Seletivo",
                tipo: "linkCatch",
                etapa: "processo_seletivo",
                proximas: ["37"],
                autoNext: "37",
            },

            57: {
                nome: "Fim com cancelamento de processo",
                tipo: "cancelEnd",
                etapa: "finalizacao",
                proximas: [],
                autoNext: "",
            },

            60: {
                nome: "Admissão Preenche Informações",
                tipo: "userTask",
                etapa: "admissao",
                proximas: ["62"],
                autoNext: "62",
            },

            62: {
                nome: "Aprovado?",
                tipo: "gateway",
                etapa: "admissao",
                proximas: ["65", "77", "64"],
                autoNext: "",
                rotas: {
                    gestorValida: "65",
                    integrarAdmissao: "77",
                    voltarProcessoSeletivo: "64",
                },
            },

            64: {
                nome: "Link para Processo Seletivo Preenche Informações",
                tipo: "linkThrow",
                etapa: "processo_seletivo",
                proximas: ["37"],
                autoNext: "",
                linkResolvePara: "37",
            },

            65: {
                nome: "Gestor Valida Informações",
                tipo: "userTask",
                etapa: "admissao",
                proximas: ["60"],
                autoNext: "60",
            },

            67: {
                nome: "Integra Processo Interno / Misto",
                tipo: "serviceTask",
                etapa: "integracao_processo",
                proximas: ["69"],
                autoNext: "69",
            },

            69: {
                nome: "Sucesso na Integração?",
                tipo: "gateway",
                etapa: "integracao_processo",
                proximas: ["90", "93"],
                autoNext: "",
                rotas: {
                    sucesso: "90",
                    erro: "93",
                },
            },

            74: {
                nome: "Erro Integração Processo Interno / Misto",
                tipo: "errorEvent",
                etapa: "integracao_processo",
                proximas: ["93"],
                autoNext: "93",
            },

            77: {
                nome: "Processa Integrações de Admissão",
                tipo: "serviceTask",
                etapa: "admissao",
                proximas: ["100"],
                autoNext: "100",
            },

            86: {
                nome: "Recebe Link Admissão Preenche Informações",
                tipo: "linkCatch",
                etapa: "admissao",
                proximas: ["60"],
                autoNext: "60",
            },

            90: {
                nome: "Link para Processo Seletivo Preenche Informações",
                tipo: "linkThrow",
                etapa: "processo_seletivo",
                proximas: ["37"],
                autoNext: "",
                linkResolvePara: "37",
            },

            93: {
                nome: "Tratar Erro de Processo Seletivo",
                tipo: "userTask",
                etapa: "integracao_processo",
                proximas: ["67"],
                autoNext: "67",
            },

            100: {
                nome: "Sucesso na Integração e Finalizado?",
                tipo: "gateway",
                etapa: "admissao",
                proximas: ["17", "103", "110"],
                autoNext: "",
                rotas: {
                    sucessoFinalizado: "17",
                    erro: "103",
                    voltarAdmissao: "110",
                },
            },

            103: {
                nome: "Tratar Erro de Integração de Admissão",
                tipo: "userTask",
                etapa: "admissao",
                proximas: ["77"],
                autoNext: "77",
            },

            106: {
                nome: "Erro Integração de Admissão",
                tipo: "errorEvent",
                etapa: "admissao",
                proximas: ["103"],
                autoNext: "103",
            },

            108: {
                nome: "Fim",
                tipo: "end",
                etapa: "finalizacao",
                proximas: [],
                autoNext: "",
            },

            110: {
                nome: "Link para Admissão Preenche Informações",
                tipo: "linkThrow",
                etapa: "admissao",
                proximas: ["60"],
                autoNext: "",
                linkResolvePara: "60",
            },

            121: {
                nome: "Fim com cancelamento de processo",
                tipo: "cancelEnd",
                etapa: "finalizacao",
                proximas: [],
                autoNext: "",
            },
        },
    },

    workflowTimeline: [
        {
            id: "inicio",
            nome: "Início",
            atividades: ["4", "113"],
            descricao: "Criação e classificação da vaga",
            slaHoras: 4,
            statusConcluido: "Criada",
        },
        {
            id: "engenharia",
            nome: "Engenharia",
            atividades: ["115", "117"],
            descricao: "Aprovação Engenharia",
            opcional: true,
            slaHoras: 24,
            statusConcluido: "Aprovada",
        },
        {
            id: "cargos",
            nome: "Cargos e Salários",
            atividades: ["5", "7"],
            descricao: "Validação inicial",
            slaHoras: 24,
            statusConcluido: "Aprovada",
        },
        {
            id: "bul2",
            nome: "BUL2",
            atividades: ["11", "21"],
            descricao: "Aprovação responsável BUL2",
            slaHoras: 24,
            statusConcluido: "Aprovada",
        },
        {
            id: "gestao_pessoas",
            nome: "Gestão de Pessoas",
            atividades: ["26", "28"],
            descricao: "Aprovação GP",
            slaHoras: 24,
            statusConcluido: "Aprovada",
        },
        {
            id: "diretoria",
            nome: "Diretoria",
            atividades: ["30", "32"],
            descricao: "Aprovação Diretoria",
            opcional: true,
            slaHoras: 48,
            statusConcluido: "Aprovada",
        },
        {
            id: "processo_seletivo",
            nome: "Processo Seletivo",
            atividades: ["37", "42"],
            descricao: "Preenchimento e status da solicitação",
            slaHoras: 72,
            statusConcluido: "Concluída",
        },
        {
            id: "carta",
            nome: "Carta Proposta",
            atividades: ["48", "52"],
            descricao: "Validação do aceite",
            opcional: true,
            slaHoras: 48,
            statusConcluido: "Aprovada",
        },
        {
            id: "integracao_misto",
            nome: "Integração",
            atividades: ["67", "69", "74", "93"],
            descricao: "Processo interno / misto",
            opcional: true,
            slaHoras: 4,
            statusConcluido: "Integrada",
        },
        {
            id: "admissao",
            nome: "Admissão",
            atividades: ["60", "62", "65"],
            descricao: "Dados e validação de admissão",
            slaHoras: 48,
            statusConcluido: "Concluída",
        },
        {
            id: "integracao_admissao",
            nome: "Integrações Admissão",
            atividades: ["77", "100", "103", "106"],
            descricao: "Processamento das integrações",
            slaHoras: 4,
            statusConcluido: "Integrada",
        },
        {
            id: "rh_final",
            nome: "Técnico RH",
            atividades: ["17"],
            descricao: "Preenchimento final RH",
            opcional: true,
            slaHoras: 24,
            statusConcluido: "Concluída",
        },
        {
            id: "fim",
            nome: "Fim",
            atividades: ["9", "24", "39", "44", "46", "57", "108", "121"],
            descricao: "Finalização ou cancelamento",
            slaHoras: 0,
            statusConcluido: "Finalizada",
        },
    ],
    env: "PROD",

    startDataset: "ds_start_process_secure",
    saveDataset: "ds_workflow_card_save_secure",
    sendDataset: "ds_send_task",
    historyDataset: "ds_workflow_history_context",

    loadContextDataset: "ds_workflow_load_context",

    formDatasetId: "dts_frm_app_abertura_vagas",
    targetStateNovo: 113,
    targetStateEnviar: "",

    requiredFieldsAtual: [],

    atalhosDataset: "ds_wdg_abertura_vagas_atalhos",
    atalhosDisponiveis: [],
    atalhoAtivo: null,
    regraAtalhoAtual: null,
    contextoUiAtual: null,

    fields: [
        "hd_wk_num_state",
        "hd_mat_gestor",
        "hd_email_gestor",
        "hd_cod_ccusto",
        "hd_cod_secao",
        "hd_cod_cargo",
        "hd_status_vaga",
        "hd_payload_vaga",
        "txt_solicitante",
        "ztxt_centro_custo",
        "rd_info_projeto",
        "txt_projeto_alocacao",
        "sl_divisao",
        "sl_bul1",
        "sl_bul2",
        "txt_resp_aprov_bul2",
        "ztxt_secao",
        "txt_endereco",
        "txt_complemento",
        "txt_bairro",
        "txt_cidade",
        "txt_estado",
        "txt_cep",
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
        "sl_regime_trab",
        "txta_regime_trab",
        "txta_just_regime",
        "rd_motivo_contrat",
        "txt_prof_subst",
        "txta_just_pt",
        "txta_just_en",
        "rd_refeicao_local",
        "chk_cond_outros",
        "txt_cond_vaga_just",
        "rd_cand_indicado",
        "chk_disp_avaliacao",
        "txta_info_adic",
        "txta_coment_anexos",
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
        "rd_prioridade",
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
        "txt_outros_req",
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
        "txt_id_oracle",
        "txt_tel_cand_estag",
        "txt_sup_cand_estag",
        "txt_email_sup_cand_estag",
        "txt_cpf_sup_cand_estag",
        "txt_form_sup_cand_estag",
        "txt_cargo_sup_cand_estag",
        "txt_tmp_ctr_cand_estag",
        "dt_data_inicio_estag",
        "txt_atividade_estag",
        "txt_atividade_estag_2",
        "txt_atividade_estag_3",
        "ztxt_colaborador",
        "txt_cargo_aprovado",
        "txt_secao",
        "txt_cidade_estado",
        "txt_horario",
        "txt_obs_movimentacao",
    ],

    bindings: {
        local: {},
        global: {},
    },

    init: function () {
        if (this.isEditMode) return;

        console.log("INIT ABERTURA VAGAS", this.instanceId);

        this.formId = "#frm_wdg_avagas_" + this.instanceId;

        this.bindEventos();
        this.bindEventosAcompanhamento();
        this.aplicarMascaras();
        this.bindCalculoCompetencias();
        this.aplicarPermissaoInicial();
        this.carregarUiRulesInicial();
        this.carregarAtalhosUsuario();
        this.preencherPorParametrosUrl();
    },

    bindEventos: function () {
        var that = this;

        $("#btn_carregar_" + this.instanceId)
            .off("click")
            .on("click", function () {
                console.log("clicou carregar");
                that.carregarSolicitacao();
            });

        $("#btn_salvar_" + this.instanceId)
            .off("click")
            .on("click", function () {
                console.log("clicou salvar");
                that.salvarSolicitacao();
            });

        $("#btn_salvar_enviar_" + this.instanceId)
            .off("click")
            .on("click", function () {
                console.log("clicou salvar e enviar");
                that.salvarEEnviar();
            });

        $("#btn_atalho_voltar_" + this.instanceId)
            .off("click")
            .on("click", function () {
                that.desativarAtalho();
            });
    },

    salvarEEnviar: function () {
        var that = this;

        var $btnSalvar = $("#btn_salvar_" + this.instanceId);
        var $btnSalvarEnviar = $("#btn_salvar_enviar_" + this.instanceId);

        var documentId = $.trim(
            $("#wdg_document_id_" + this.instanceId).val() || "",
        );
        var numProcesso = $.trim(
            $("#wdg_num_processo_" + this.instanceId).val() || "",
        );

        if ($btnSalvarEnviar.is(":disabled")) {
            this.toast(
                "Atenção",
                "Você não possui permissão para enviar esta solicitação.",
                "warning",
            );
            return;
        }

        var erros = this.validarCampos();

        if (erros.length > 0) {
            this.toast("Campos obrigatórios", erros.join("<br>"), "warning");
            return;
        }

        var payload = this.coletarCampos();

        payload.hd_created_via = "WIDGET";
        payload.hd_status_vaga = payload.hd_status_vaga || "ABERTA";
        payload.hd_payload_vaga = JSON.stringify(payload);

        function finalizarComSucesso(rowMov) {
            var mensagem =
                rowMov.MENSAGEM ||
                rowMov.message ||
                "Solicitação salva e enviada com sucesso.";

            that.toast("Sucesso", mensagem, "success");
            that.msg(mensagem, "success");

            // Recarrega contexto para atualizar atividade/permissões após o movimento
            var proc = $.trim($("#wdg_num_processo_" + that.instanceId).val() || "");
            var doc = $.trim($("#wdg_document_id_" + that.instanceId).val() || "");

            if (proc || doc) {
                that.carregarSolicitacao();
            }
        }

        function salvarDepoisEnviar(docId) {
            return that
                .atualizarCardData(docId, payload, true)
                .then(function () {
                    return that.enviarSolicitacao(docId, payload);
                })
                .then(function (rowsMov) {
                    var rowMov = rowsMov && rowsMov[0] ? rowsMov[0] : {};

                    if (!that.isDatasetOk(rowMov, "STATUSMOV")) {
                        throw (
                            rowMov.MENSAGEM ||
                            rowMov.message ||
                            "Erro ao enviar a solicitação."
                        );
                    }

                    finalizarComSucesso(rowMov);
                });
        }

        this.loading(true);
        $btnSalvar.prop("disabled", true);
        $btnSalvarEnviar.prop("disabled", true);

        if (documentId) {
            salvarDepoisEnviar(documentId)
                .catch(function (err) {
                    var msg = that.getErrorMessage(err);
                    that.toast("Erro", msg, "danger");
                    that.msg(msg, "danger");
                })
                .finally(function () {
                    that.loading(false);
                    that.reabilitarBotaoSalvarSeVisivel();
                });

            return;
        }

        if (numProcesso) {
            this.buscarContextoSolicitacao(numProcesso, "")
                .then(function (ctx) {
                    if (!ctx || ctx.ok !== "true" || !ctx.documentId) {
                        throw "Foi informado um número de solicitação, mas não foi possível localizar o documentId. Clique em Carregar ou revise a solicitação.";
                    }

                    $("#wdg_document_id_" + that.instanceId).val(ctx.documentId || "");
                    $("#wdg_atividade_" + that.instanceId).val(ctx.atividade || "");

                    that.carregarAcompanhamentoWorkflow(
                        ctx.processInstanceId || instanceId || "",
                        ctx.atividade || "",
                        false,
                    );

                    return salvarDepoisEnviar(ctx.documentId);
                })
                .catch(function (err) {
                    var msg = that.getErrorMessage(err);
                    that.toast("Erro", msg, "danger");
                    that.msg(msg, "danger");
                })
                .finally(function () {
                    that.loading(false);
                    that.reabilitarBotaoSalvarSeVisivel();
                });

            return;
        }

        this.criarSolicitacaoERetornarContexto(payload)
            .then(function (ctx) {
                if (!ctx || !ctx.documentId) {
                    throw "Solicitação criada, mas não foi possível carregar o contexto/documentId.";
                }

                $("#wdg_document_id_" + that.instanceId).val(ctx.documentId || "");
                $("#wdg_num_processo_" + that.instanceId).val(ctx.processInstanceId || "");
                $("#wdg_atividade_" + that.instanceId).val(ctx.atividade || "");

                that.carregarAcompanhamentoWorkflow(
                    ctx.processInstanceId || "",
                    ctx.atividade || "",
                    false
                );

                var cardData = that.parseJsonSafe(ctx.cardDataJson, {});
                var uiRules = that.parseJsonSafe(ctx.uiRulesJson, {});

                that.preencherCampos(cardData);
                that.aplicarContextoTela(ctx, uiRules);

                var mensagem =
                    "Solicitação <strong>" +
                    (ctx.processInstanceId || "") +
                    "</strong> criada com sucesso. ";

                that.toast("Sucesso", mensagem, "success");
                that.msg(mensagem, "success");
            })
            .catch(function (err) {
                var msg = that.getErrorMessage(err);
                that.toast("Erro", msg, "danger");
                that.msg(msg, "danger");
            })
            .finally(function () {
                that.loading(false);
                that.reabilitarBotaoSalvarSeVisivel();
            });
    },

    criarSolicitacaoERetornarContexto: function (payload) {
        var that = this;

        return new Promise(function (resolve, reject) {
            that
                .iniciarPrimeiroRegistro(payload)
                .done(function (res) {
                    try {
                        var row = that.extrairPrimeiraLinhaDataset(res);

                        if (!row) {
                            throw "Dataset de criação não retornou dados.";
                        }

                        var statusCode = String(row.statusCode || row.result || "").replace(
                            ".0",
                            "",
                        );

                        var instanceId =
                            row.instanceId ||
                            row.processId ||
                            row.ProcessId ||
                            row.processInstanceId ||
                            "";

                        instanceId = String(instanceId || "").replace(".0", "");

                        if (
                            statusCode &&
                            statusCode != "200" &&
                            statusCode != "201" &&
                            statusCode.toLowerCase() != "ok"
                        ) {
                            throw row.message || row.response || "Erro ao iniciar processo.";
                        }

                        if (!instanceId) {
                            throw (
                                row.message ||
                                row.response ||
                                "Erro ao iniciar processo. Processo não retornado."
                            );
                        }

                        $("#wdg_num_processo_" + that.instanceId).val(instanceId);

                        that
                            .buscarContextoSolicitacao(instanceId, "")
                            .then(function (ctx) {
                                if (!ctx || ctx.ok !== "true" || !ctx.documentId) {
                                    throw "Processo criado, mas não foi possível carregar o contexto/documentId.";
                                }

                                resolve(ctx);
                            })
                            .catch(reject);
                    } catch (e) {
                        reject(e);
                    }
                })
                .fail(function (xhr) {
                    reject(xhr);
                });
        });
    },

    salvarCardSeguro: function (documentId, payload) {
        return this.chamarDataset(this.saveDataset, [
            this.constraint("DOCUMENT_ID", documentId),
            this.constraint("PAYLOAD", JSON.stringify(payload)),
            this.constraint("PROCESS_ID", this.processId),
            this.constraint("ENV", this.env),
        ]);
    },

    carregarSolicitacao: function () {
        var that = this;
        var numProcesso = $.trim(
            $("#wdg_num_processo_" + this.instanceId).val() || "",
        );
        var documentId = $.trim(
            $("#wdg_document_id_" + this.instanceId).val() || "",
        );

        if (!numProcesso && !documentId) {
            this.toast(
                "Atenção",
                "Informe o número da solicitação ou o documentId do card.",
                "warning",
            );
            return;
        }

        this.loading(true);

        this.buscarContextoSolicitacao(numProcesso, documentId)
            .then(function (ctx) {
                if (!ctx || ctx.ok !== "true") {
                    throw ctx && ctx.message
                        ? ctx.message
                        : "Falha ao carregar contexto da solicitação.";
                }

                $("#wdg_document_id_" + that.instanceId).val(ctx.documentId || "");
                $("#wdg_num_processo_" + that.instanceId).val(
                    ctx.processInstanceId || numProcesso || "",
                );
                $("#wdg_atividade_" + that.instanceId).val(ctx.atividade || "");

                that.carregarAcompanhamentoWorkflow(
                    ctx.processInstanceId || numProcesso || "",
                    ctx.atividade || "",
                    false,
                );

                $("#wdg_etapa_workflow_controle_" + that.instanceId).hide();
                $("#row_etapa_workflow_" + that.instanceId).hide();

                that.atualizarResumoWorkflow(ctx.atividade || "");

                var cardData = that.parseJsonSafe(ctx.cardDataJson, {});
                var uiRules = that.parseJsonSafe(ctx.uiRulesJson, {});

                that.preencherCampos(cardData);
                that.aplicarContextoTela(ctx, uiRules);

                if (ctx.canEdit === "true" || ctx.canEdit === true) {
                    that.msg(
                        "Dados carregados. Você pode editar esta solicitação. Atividade: " +
                        (ctx.atividade || "") +
                        (ctx.nomeAtividade ? " - " + ctx.nomeAtividade : ""),
                        "success",
                    );
                } else {
                    that.msg(
                        "Dados carregados em modo somente leitura. Atividade: " +
                        (ctx.atividade || "") +
                        (ctx.nomeAtividade ? " - " + ctx.nomeAtividade : ""),
                        "info",
                    );
                }
            })
            .catch(function (err) {
                that.toast("Erro", that.getErrorMessage(err), "danger");
                that.msg(that.getErrorMessage(err), "danger");
            })
            .finally(function () {
                that.loading(false);
                that.reabilitarBotaoSalvarSeVisivel();
            });
    },

    buscarContextoSolicitacao: function (numProcesso, documentId) {
        var constraints = [];

        if (numProcesso) {
            constraints.push({
                _field: "NUM_PROCESSO",
                _initialValue: numProcesso,
                _finalValue: numProcesso,
                _type: 1,
            });
        }

        if (documentId) {
            constraints.push({
                _field: "DOCUMENT_ID",
                _initialValue: documentId,
                _finalValue: documentId,
                _type: 1,
            });
        }

        constraints.push({
            _field: "PROCESS_ID",
            _initialValue: this.processId,
            _finalValue: this.processId,
            _type: 1,
        });

        return this.chamarDataset(this.loadContextDataset, constraints).then(
            function (rows) {
                return rows && rows[0] ? rows[0] : null;
            },
        );
    },

    salvarSolicitacao: function () {
        var that = this;

        var documentId = $.trim(
            $("#wdg_document_id_" + this.instanceId).val() || "",
        );
        var numProcesso = $.trim(
            $("#wdg_num_processo_" + this.instanceId).val() || "",
        );

        if ($("#btn_salvar_" + this.instanceId).is(":disabled")) {
            this.toast(
                "Atenção",
                "Você não possui permissão para editar esta solicitação.",
                "warning",
            );
            return;
        }

        $("#btn_salvar_" + this.instanceId).prop("disabled", true);

        var erros = this.validarCampos();

        if (erros.length > 0) {
            $("#btn_salvar_" + this.instanceId).prop("disabled", false);

            this.toast("Campos obrigatórios", erros.join("<br>"), "warning");
            return;
        }

        var payload = this.atalhoAtivo ? this.coletarCamposAtalho() : this.coletarCampos();

        if (!this.atalhoAtivo) {
            payload.hd_created_via = "WIDGET";
            payload.hd_status_vaga = payload.hd_status_vaga || "ABERTA";
            payload.hd_payload_vaga = JSON.stringify(payload);
        }

        this.loading(true);

        if (!documentId) {
            if (numProcesso) {
                this.buscarContextoSolicitacao(numProcesso, "")
                    .then(function (ctx) {
                        if (!ctx || ctx.ok !== "true" || !ctx.documentId) {
                            throw "Foi informado um número de solicitação, mas não foi possível localizar o documentId. Clique em Carregar ou limpe o número para criar uma nova.";
                        }

                        $("#wdg_document_id_" + that.instanceId).val(ctx.documentId || "");
                        $("#wdg_atividade_" + that.instanceId).val(ctx.atividade || "");

                        that.carregarAcompanhamentoWorkflow(
                            ctx.processInstanceId || instanceId || "",
                            ctx.atividade || "",
                            false,
                        );

                        return that.atualizarCardData(ctx.documentId, payload, false);
                    })
                    .then(function () {
                        that.toast(
                            "Sucesso",
                            "Informações salvas no formulário do processo.",
                            "success",
                        );
                        that.msg("Último salvamento realizado com sucesso.", "success");
                    })
                    .catch(function (err) {
                        that.toast("Erro", that.getErrorMessage(err), "danger");
                        that.msg(that.getErrorMessage(err), "danger");
                    })
                    .finally(function () {
                        that.loading(false);
                        that.reabilitarBotaoSalvarSeVisivel();
                    });
                return;
            }

            this.iniciarPrimeiroRegistro(payload)
                .done(function (res) {
                    console.log("Retorno startProcess:", res);

                    try {
                        var row = that.extrairPrimeiraLinhaDataset(res);

                        if (!row) {
                            throw "Dataset de criação não retornou dados.";
                        }

                        var statusCode = String(row.statusCode || row.result || "").replace(
                            ".0",
                            "",
                        );

                        var instanceId =
                            row.instanceId ||
                            row.processId ||
                            row.ProcessId ||
                            row.processInstanceId ||
                            "";

                        instanceId = String(instanceId || "").replace(".0", "");

                        if (
                            statusCode &&
                            statusCode != "200" &&
                            statusCode != "201" &&
                            statusCode.toLowerCase() != "ok"
                        ) {
                            throw row.message || row.response || "Erro ao iniciar processo.";
                        }

                        if (!instanceId) {
                            throw (
                                row.message ||
                                row.response ||
                                "Erro ao iniciar processo. Processo não retornado."
                            );
                        }

                        $("#wdg_num_processo_" + that.instanceId).val(instanceId);

                        that.toast(
                            "Sucesso",
                            "Solicitação criada com sucesso: " + instanceId,
                            "success",
                        );

                        that.msg(
                            "Solicitação criada com sucesso: " +
                            instanceId +
                            ". Carregando contexto...",
                            "success",
                        );

                        that
                            .buscarContextoSolicitacao(instanceId, "")
                            .then(function (ctx) {
                                if (ctx && ctx.ok === "true") {
                                    $("#wdg_document_id_" + that.instanceId).val(
                                        ctx.documentId || "",
                                    );
                                    $("#wdg_num_processo_" + that.instanceId).val(
                                        ctx.processInstanceId || instanceId,
                                    );
                                    $("#wdg_atividade_" + that.instanceId).val(
                                        ctx.atividade || "",
                                    );

                                    var cardData = that.parseJsonSafe(ctx.cardDataJson, {});
                                    var uiRules = that.parseJsonSafe(ctx.uiRulesJson, {});

                                    that.preencherCampos(cardData);
                                    that.aplicarContextoTela(ctx, uiRules);

                                    that.msg(
                                        "Solicitação criada e carregada com sucesso: " + instanceId,
                                        "success",
                                    );
                                } else {
                                    that.msg(
                                        "Solicitação criada com sucesso: " +
                                        instanceId +
                                        ". Se precisar editar depois, clique em Carregar.",
                                        "success",
                                    );
                                }
                            })
                            .catch(function (e) {
                                console.warn(
                                    "Processo criado, mas não foi possível carregar contexto:",
                                    e,
                                );

                                that.msg(
                                    "Solicitação criada com sucesso: " +
                                    instanceId +
                                    ". Se precisar editar depois, clique em Carregar.",
                                    "success",
                                );
                            })
                            .finally(function () {
                                that.loading(false);
                                that.reabilitarBotaoSalvarSeVisivel();
                            });
                    } catch (e) {
                        $("#btn_salvar_" + that.instanceId).prop("disabled", false);

                        that.toast("Erro", that.getErrorMessage(e), "danger");
                        that.msg(that.getErrorMessage(e), "danger");
                        that.loading(false);
                    }
                })
                .fail(function (xhr) {
                    $("#btn_salvar_" + that.instanceId).prop("disabled", false);

                    that.toast("Erro", that.getErrorMessage(xhr), "danger");
                    that.msg(that.getErrorMessage(xhr), "danger");
                    that.loading(false);
                });

            return;
        }

        this.atualizarCardData(documentId, payload, false)
            .then(function () {
                that.toast(
                    "Sucesso",
                    "Informações salvas no formulário do processo.",
                    "success",
                );
                that.msg("Último salvamento realizado com sucesso.", "success");
            })
            .catch(function (err) {
                that.toast("Erro", that.getErrorMessage(err), "danger");
                that.msg(that.getErrorMessage(err), "danger");
            })
            .finally(function () {
                that.loading(false);
                that.reabilitarBotaoSalvarSeVisivel();
            });
    },

    enviarSolicitacao: function (documentId, payload) {
        var userCode = WCMAPI.userCode || "";

        var atividadeAtual = $.trim(
            $("#wdg_atividade_" + this.instanceId).val() || "",
        );

        var movsol = this.resolverProximaAtividadeWidget();

        var alteracoes = {
            CAMPOS: payload || {},
        };

        return this.chamarDataset(this.sendDataset, [
            this.constraint("DOCUMENTID", documentId),
            this.constraint("DATASETID", this.formDatasetId),
            this.constraint("PROCESS_ID", this.processId),
            this.constraint("ATIVIDADE_ATUAL", atividadeAtual),
            this.constraint("MATUSER", userCode),
            this.constraint("NEXTUSER", ""),
            this.constraint("MOVSOL", movsol),
            this.constraint("COMMENTS", "Solicitação movimentada pela widget."),
            this.constraint("ALTERACAMPOS", JSON.stringify(alteracoes)),
        ]);
    },

    reabilitarBotaoSalvarSeVisivel: function () {
        var btnSalvar = $("#btn_salvar_" + this.instanceId);
        var btnSalvarEnviar = $("#btn_salvar_enviar_" + this.instanceId);

        if (!btnSalvar.is(":hidden")) {
            btnSalvar.prop("disabled", false);
        }

        if (!btnSalvarEnviar.is(":hidden")) {
            btnSalvarEnviar.prop("disabled", false);
        }
    },

    consultarPermissao: function (documentId, atividade) {
        return this.chamarDataset("ds_wdg_abertura_vagas_permissao", [
            {
                _field: "processId",
                _initialValue: this.processId,
                _finalValue: this.processId,
                _type: 1,
            },
            {
                _field: "documentId",
                _initialValue: documentId || "",
                _finalValue: documentId || "",
                _type: 1,
            },
            {
                _field: "atividade",
                _initialValue: atividade || "",
                _finalValue: atividade || "",
                _type: 1,
            },
        ]).then(function (rows) {
            return rows && rows[0]
                ? rows[0]
                : {
                    canView: "true",
                    canEdit: "false",
                    canAct: "false",
                    message: "Sem permissão de edição.",
                };
        });
    },

    aplicarPermissaoUsuario: function (permissao) {
        var canEdit = permissao.canEdit === "true" || permissao.canEdit === true;

        if (canEdit) {
            this.habilitarTudo();
            $("#btn_salvar_" + this.instanceId)
                .show()
                .prop("disabled", false);
            return;
        }

        this.bloquearTudo();
        $("#btn_salvar_" + this.instanceId)
            .hide()
            .prop("disabled", true);
    },

    iniciarPrimeiroRegistro: function (payload) {
        console.log("Payload startProcess seguro:", payload);

        var atividadeRegra = $.trim(
            $("#wdg_atividade_" + this.instanceId).val() || "",
        );

        var startPayload = {
            targetState: this.targetStateNovo,
            atividadeRegra: atividadeRegra,
            subProcessTargetState: 0,
            comment: "Solicitação criada via widget.",
            formFields: payload,
        };

        console.log("Payload final ds_start_process_secure:", startPayload);

        return $.ajax({
            url: "/api/public/ecm/dataset/datasets",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify({
                name: this.startDataset,
                fields: [JSON.stringify(startPayload)],
                constraints: [
                    {
                        _field: "ENV",
                        _initialValue: this.env,
                        _finalValue: this.env,
                        _type: 1,
                        _likeSearch: false,
                    },
                    {
                        _field: "PROCESS_ID",
                        _initialValue: this.processId,
                        _finalValue: this.processId,
                        _type: 1,
                        _likeSearch: false,
                    },
                ],
                order: [],
            }),
        });
    },

    extrairPrimeiraLinhaDataset: function (res) {
        if (!res) return null;

        if (typeof res === "string") {
            try {
                res = JSON.parse(res);
            } catch (e) {
                return null;
            }
        }

        if (res.content && res.content.values && res.content.values.length > 0) {
            return res.content.values[0];
        }

        if (res.values && res.values.length > 0) {
            return res.values[0];
        }

        if (res.content && res.content.length > 0) {
            return res.content[0];
        }

        return null;
    },

    resolverDocumento: function (numProcesso, documentId) {
        if (documentId) {
            return Promise.resolve({ documentId: documentId, state: "" });
        }

        return this.chamarDataset("ds_proc_card", [
            {
                _field: "numeroProcesso",
                _initialValue: numProcesso,
                _finalValue: numProcesso,
                _type: 1,
            },
        ]).then(function (rows) {
            var row = rows && rows[0] ? rows[0] : null;
            if (!row || !row.documentId) {
                throw "Não encontrei o card desta solicitação.";
            }
            return row;
        });
    },

    buscarCardData: function (documentId) {
        return this.chamarDataset("ds_card_get", [
            {
                _field: "documentId",
                _initialValue: documentId,
                _finalValue: documentId,
                _type: 1,
            },
        ]).then(function (rows) {
            var data = {};

            for (var i = 0; rows && i < rows.length; i++) {
                data[rows[i].field] = rows[i].value;
            }

            return data;
        });
    },

    atualizarCardData: function (documentId, payload, validateRequired) {
        if (this.atalhoAtivo) {
            return this.salvarPorAtalho(documentId, payload);
        }

        validateRequired =
            validateRequired === true ||
            String(validateRequired || "").toLowerCase() === "true";

        return this.chamarDataset(this.saveDataset, [
            {
                _field: "DOCUMENT_ID",
                _initialValue: documentId,
                _finalValue: documentId,
                _type: 1,
            },
            {
                _field: "PAYLOAD",
                _initialValue: JSON.stringify(payload),
                _finalValue: JSON.stringify(payload),
                _type: 1,
            },
            {
                _field: "PROCESS_ID",
                _initialValue: this.processId,
                _finalValue: this.processId,
                _type: 1,
            },
            {
                _field: "VALIDATE_REQUIRED",
                _initialValue: validateRequired ? "true" : "false",
                _finalValue: validateRequired ? "true" : "false",
                _type: 1,
            },
        ]).then(function (rows) {
            var row = rows && rows[0] ? rows[0] : {};

            if (row.ok !== "true" && row.ok !== true) {
                throw row.message || "Falha ao salvar dados no card.";
            }

            console.log("Save seguro OK:", row);
            return row;
        });
    },

    aplicarContextoTela: function (ctx, uiRules) {
        var canView = ctx.canView === "true" || ctx.canView === true;
        var canEdit = ctx.canEdit === "true" || ctx.canEdit === true;

        this.contextoUiAtual = {
            ctx: ctx,
            uiRules: uiRules || {},
            canEdit: canEdit,
        };

        this.requiredFieldsAtual = (uiRules && uiRules.requiredFields) ? uiRules.requiredFields : [];

        if (!canView) {
            this.bloquearTudo();

            $("#btn_salvar_" + this.instanceId)
                .hide()
                .prop("disabled", true);

            this.msg(
                ctx.permissionMessage ||
                "Você não possui permissão para visualizar esta solicitação.",
                "warning",
            );
            this.renderizarBarraAtalhos();
            return;
        }

        if (this.atalhoAtivo) {
            this.aplicarModoAtalho();
        } else {
            this.aplicarUiRules(uiRules, canEdit);
        }

        this.renderizarBarraAtalhos();
    },

    aplicarUiRules: function (uiRules, canEdit) {
        var allPanels = this.getAllPanelIds();
        var visiblePanels = uiRules.visiblePanels || allPanels;
        var editablePanels = uiRules.editablePanels || [];

        for (var i = 0; i < allPanels.length; i++) {
            $("#" + allPanels[i]).show();
        }

        for (var j = 0; j < allPanels.length; j++) {
            if (!this.arrayContains(visiblePanels, allPanels[j])) {
                $("#" + allPanels[j]).hide();
            }
        }

        this.bloquearTudo();

        $("#wdg_num_processo_" + this.instanceId).prop("disabled", false);
        $("#wdg_document_id_" + this.instanceId).prop("disabled", false);

        $("#btn_carregar_" + this.instanceId)
            .prop("disabled", false)
            .show();

        if (!canEdit) {
            $(
                "#btn_salvar_" +
                this.instanceId +
                ", #btn_salvar_enviar_" +
                this.instanceId,
            )
                .hide()
                .prop("disabled", true);
            return;
        }

        for (var k = 0; k < editablePanels.length; k++) {
            this.habilitarPainelPorId(editablePanels[k]);
        }

        this.aplicarReadonlyFields(uiRules.readonlyFields || []);
        this.aplicarHiddenFields(uiRules.hiddenFields || []);

        $(
            "#btn_salvar_" +
            this.instanceId +
            ", #btn_salvar_enviar_" +
            this.instanceId,
        )
            .show()
            .prop("disabled", false);
    },

    coletarCampos: function () {
        var data = {};
        var root = $(this.formId);

        for (var i = 0; i < this.fields.length; i++) {
            var name = this.fields[i];
            var el = root.find('[name="' + name + '"]');

            if (!el.length) continue;

            var type = (el.first().attr("type") || "").toLowerCase();

            if (type === "radio") {
                data[name] = root.find('[name="' + name + '"]:checked').val() || "";
            } else if (type === "checkbox") {
                data[name] = el.is(":checked") ? "S" : "N";
            } else {
                data[name] = el.val() || "";
            }
        }

        return data;
    },

    preencherCampos: function (data) {
        var root = $(this.formId);

        for (var i = 0; i < this.fields.length; i++) {
            var name = this.fields[i];
            var value = data[name];

            if (value === undefined || value === null) value = "";

            var el = root.find('[name="' + name + '"]');

            if (!el.length) continue;

            var type = (el.first().attr("type") || "").toLowerCase();

            if (type === "radio") {
                root.find('[name="' + name + '"]').prop("checked", false);

                if (value !== "") {
                    root
                        .find('[name="' + name + '"][value="' + value + '"]')
                        .prop("checked", true);
                }
            } else if (type === "checkbox") {
                el.prop(
                    "checked",
                    value === "S" || value === "true" || value === true || value === "on",
                );
            } else {
                el.val(value);
            }
        }

        this.atualizarPercentuais();
    },

    validarCampos: function () {
        var erros = [];
        var data = this.coletarCampos();
        var required = this.requiredFieldsAtual || [];

        for (var i = 0; i < required.length; i++) {
            var field = required[i];

            if (!data[field]) {
                erros.push(field);
            }
        }

        return erros;
    },

    aplicarRegraPorAtividade: function (atividade) {
        this.habilitarTudo();

        if (atividade === "40" || atividade === "finalizado") {
            this.bloquearTudo();
            return;
        }

        if (atividade === "20") {
            this.bloquearPaineis(["#divDadosGerais", "#divDadosVaga"]);
            this.habilitarPaineis(["#divPerfilCandidato", "#divCompetencias"]);
        }
    },

    aplicarPermissaoInicial: function () {
        $("#wdg_atividade_" + this.instanceId).val("");
    },

    habilitarTudo: function () {
        $(this.formId)
            .find("input, select, textarea")
            .not("[readonly]")
            .prop("disabled", false);
    },

    bloquearTudo: function () {
        $(this.formId).find("input, select, textarea").prop("disabled", true);

        $(
            "#wdg_num_processo_" +
            this.instanceId +
            ", #wdg_document_id_" +
            this.instanceId,
        ).prop("disabled", false);
    },

    bloquearPaineis: function (ids) {
        for (var i = 0; i < ids.length; i++) {
            $(this.formId)
                .find(ids[i])
                .find("input, select, textarea")
                .prop("disabled", true);
        }
    },

    habilitarPaineis: function (ids) {
        for (var i = 0; i < ids.length; i++) {
            $(this.formId)
                .find(ids[i])
                .find("input, select, textarea")
                .not("[readonly]")
                .prop("disabled", false);
        }
    },

    bindCalculoCompetencias: function () {
        var that = this;

        $(this.formId).on("change", 'input[type="checkbox"]', function () {
            that.atualizarPercentuais();
        });
    },

    atualizarPercentuais: function () {
        var comp = [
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
        ];

        var req = ["chk_form_acad_req", "chk_exp_especifica", "chk_conh_tec_req"];

        $("#sp_perc_comp").text(this.calcularPercentual(comp) + "%");
        $("#sp_perc_req").text(this.calcularPercentual(req) + "%");
    },

    calcularPercentual: function (campos) {
        if (!campos.length) return 0;

        var marcados = 0;

        for (var i = 0; i < campos.length; i++) {
            if ($("#" + campos[i]).is(":checked")) {
                marcados++;
            }
        }

        return Math.round((marcados / campos.length) * 100);
    },

    aplicarMascaras: function () {
        var root = $(this.formId);

        root.find("#txt_cep").on("input", function () {
            var v = (this.value || "").replace(/\D/g, "").slice(0, 8);

            if (v.length > 5) {
                v = v.slice(0, 5) + "-" + v.slice(5);
            }

            this.value = v;
        });

        root.find("#txt_salario_prop").on("input", function () {
            var v = (this.value || "").replace(/\D/g, "");

            if (!v) {
                this.value = "";
                return;
            }

            v = (parseInt(v, 10) / 100).toFixed(2).replace(".", ",");
            this.value = "R$ " + v.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        });
    },

    preencherPorParametrosUrl: function () {
        var params = new URLSearchParams(window.location.search);
        var processo = params.get("solicitacao") || params.get("processInstanceId");
        var documentId = params.get("documentId");

        if (processo) {
            $("#wdg_num_processo_" + this.instanceId).val(processo);
        }

        if (documentId) {
            $("#wdg_document_id_" + this.instanceId).val(documentId);
        }

        if (processo || documentId) {
            this.carregarSolicitacao();
        }
    },

    chamarDataset: function (datasetId, constraints) {
        return new Promise(function (resolve, reject) {
            $.ajax({
                url: "/api/public/ecm/dataset/datasets",
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify({
                    name: datasetId,
                    fields: null,
                    constraints: constraints || [],
                    order: null,
                }),
                success: function (res) {
                    if (res && res.content && res.content.values) {
                        resolve(res.content.values);
                    } else if (res && res.values) {
                        resolve(res.values);
                    } else {
                        resolve([]);
                    }
                },
                error: function (xhr) {
                    reject(
                        xhr.responseText ||
                        xhr.statusText ||
                        "Erro ao chamar dataset " + datasetId,
                    );
                },
            });
        });
    },

    constraint: function (field, value) {
        value = value == null || value == undefined ? "" : String(value);

        return {
            _field: field,
            _initialValue: value,
            _finalValue: value,
            _type: 1,
            _likeSearch: false,
        };
    },

    loading: function (show) {
        if (!this._loading) {
            this._loading = FLUIGC.loading(
                "#wdg_app_abertura_vagas_" + this.instanceId,
            );
        }

        if (show) {
            this._loading.show();
        } else {
            this._loading.hide();
        }
    },

    msg: function (message, type) {
        $("#wdg_msg_" + this.instanceId)
            .removeClass("alert-info alert-success alert-warning alert-danger")
            .addClass("alert-" + (type || "info"))
            .html(message);
    },

    toast: function (title, message, type) {
        FLUIGC.toast({
            title: title + ": ",
            message: message,
            type: type || "info",
        });
    },

    isDatasetOk: function (row, statusField) {
        if (!row) return false;

        var v = "";

        if (statusField && row[statusField] != null) {
            v = String(row[statusField]).toUpperCase();
        } else if (row.ok != null) {
            v = String(row.ok).toUpperCase();
        } else if (row.STATUSMOV != null) {
            v = String(row.STATUSMOV).toUpperCase();
        }

        return v == "TRUE" || v == "OK" || v == "SUCESSO" || v == "SUCCESS";
    },

    getDocumentIdAtual: function () {
        return String(
            this.documentId ||
            $("#wdg_document_id_" + this.instanceId).val() ||
            $("#documentId_" + this.instanceId).val() ||
            $("#hd_documentid_" + this.instanceId).val() ||
            $("#hd_documentid").val() ||
            "",
        ).trim();
    },

    getCampo: function (fieldName) {
        var $el = $("#" + fieldName + "_" + this.instanceId);

        if ($el.length) {
            return $el;
        }

        return $("#" + fieldName);
    },

    montarPayloadCard: function () {
        var payload = {};

        for (var i = 0; i < this.fields.length; i++) {
            var fieldName = this.fields[i];
            var $el = this.getCampo(fieldName);

            if ($el && $el.length) {
                payload[fieldName] = $el.val();
            }
        }

        return payload;
    },

    getErrorMessage: function (err) {
        if (!err) return "Erro não identificado.";

        if (typeof err === "string") {
            return err;
        }

        if (err.responseText) {
            try {
                var obj = JSON.parse(err.responseText);

                if (obj && obj.message) {
                    return obj.message;
                }

                if (
                    obj &&
                    obj.content &&
                    obj.content.values &&
                    obj.content.values[0] &&
                    obj.content.values[0].message
                ) {
                    return obj.content.values[0].message;
                }
            } catch (e) {
                return err.responseText;
            }

            return err.responseText;
        }

        if (err.message) return err.message;

        try {
            return JSON.stringify(err);
        } catch (e2) {
            return String(err);
        }
    },

    getAllPanelIds: function () {
        return [
            "painelDadosGerais",
            "painelDadosVaga",
            "painelDadosAdicionais",
            "painelPerfilCandidato",
            "painelCompetencias",
            "painelProcessoSeletivo",
        ];
    },

    habilitarPainelPorId: function (panelId) {
        $("#" + panelId)
            .find("input, select, textarea")
            .not("[readonly]")
            .prop("disabled", false);
    },

    aplicarReadonlyFields: function (fields) {
        var root = $(this.formId);

        for (var i = 0; i < fields.length; i++) {
            root.find('[name="' + fields[i] + '"]').prop("disabled", true);
        }
    },

    aplicarHiddenFields: function (fields) {
        var root = $(this.formId);

        for (var i = 0; i < fields.length; i++) {
            root
                .find('[name="' + fields[i] + '"]')
                .closest(".form-group")
                .hide();
        }
    },

    arrayContains: function (arr, value) {
        value = String(value || "");

        for (var i = 0; i < arr.length; i++) {
            if (String(arr[i]) === value) {
                return true;
            }
        }

        return false;
    },

    parseJsonSafe: function (text, defaultValue) {
        if (!text) return defaultValue;

        try {
            return JSON.parse(text);
        } catch (e) {
            return defaultValue;
        }
    },

    getWorkflowAtividade: function (atividade) {
        atividade = String(atividade || "")
            .replace(".0", "")
            .trim();

        if (!atividade) return null;

        return this.workflowMap &&
            this.workflowMap.atividades &&
            this.workflowMap.atividades[atividade]
            ? this.workflowMap.atividades[atividade]
            : null;
    },

    getWorkflowEtapa: function (atividade) {
        var info = this.getWorkflowAtividade(atividade);

        if (!info || !info.etapa) {
            return {
                id: "",
                nome: "Etapa não identificada",
            };
        }

        var etapas = this.workflowMap.etapas || [];

        for (var i = 0; i < etapas.length; i++) {
            if (etapas[i].id === info.etapa) {
                return etapas[i];
            }
        }

        return {
            id: info.etapa,
            nome: info.etapa,
        };
    },

    getWorkflowProximas: function (atividade) {
        var info = this.getWorkflowAtividade(atividade);

        if (!info || !info.proximas || !info.proximas.length) {
            return [];
        }

        var result = [];

        for (var i = 0; i < info.proximas.length; i++) {
            var cod = String(info.proximas[i]);
            var prox = this.getWorkflowAtividade(cod);

            result.push({
                atividade: cod,
                nome: prox ? prox.nome : cod,
                tipo: prox ? prox.tipo : "",
            });
        }

        return result;
    },

    resolverProximaAtividadeWidget: function () {
        var atividadeAtual = $.trim(
            $("#wdg_atividade_" + this.instanceId).val() || "",
        );

        var info = this.getWorkflowAtividade(atividadeAtual);

        if (info && info.autoNext) {
            return String(info.autoNext);
        }

        if (this.targetStateEnviar != null && this.targetStateEnviar != undefined) {
            return String(this.targetStateEnviar || "").trim();
        }

        return "";
    },

    getWorkflowStatusAtual: function (atividade) {
        atividade = String(atividade || "")
            .replace(".0", "")
            .trim();

        var info = this.getWorkflowAtividade(atividade);
        var etapa = this.getWorkflowEtapa(atividade);
        var proximas = this.getWorkflowProximas(atividade);

        return {
            atividade: atividade,
            nomeAtividade: info ? info.nome : "Atividade não identificada",
            tipo: info ? info.tipo : "",
            etapaId: etapa.id,
            etapaNome: etapa.nome,
            proximas: proximas,
        };
    },

    atualizarResumoWorkflow: function (atividade) {
        var status = this.getWorkflowStatusAtual(atividade);

        var html = "";

        html += "<strong>Etapa atual:</strong> " + status.etapaNome + "<br>";
        html +=
            "<strong>Atividade:</strong> " +
            status.atividade +
            " - " +
            status.nomeAtividade;

        if (status.proximas && status.proximas.length > 0) {
            var nomes = [];

            for (var i = 0; i < status.proximas.length; i++) {
                nomes.push(
                    status.proximas[i].atividade + " - " + status.proximas[i].nome,
                );
            }

            html += "<br><strong>Próxima(s):</strong> " + nomes.join(" / ");
        }

        $("#wdg_etapa_workflow_" + this.instanceId).html(html);
    },

    bindEventosAcompanhamento: function () {
        var that = this;

        $("#btn_atualizar_historico_" + this.instanceId)
            .off("click")
            .on("click", function () {
                var numProcesso = $.trim(
                    $("#wdg_num_processo_" + that.instanceId).val() || "",
                );

                var atividade = $.trim(
                    $("#wdg_atividade_" + that.instanceId).val() || "",
                );

                if (!numProcesso) {
                    that.toast(
                        "Atenção",
                        "Carregue uma solicitação primeiro.",
                        "warning",
                    );
                    return;
                }

                that.carregarAcompanhamentoWorkflow(numProcesso, atividade, true);
            });

        $("#btn_toggle_historico_" + this.instanceId)
            .off("click")
            .on("click", function () {
                var $hist = $("#wdg_workflow_history_" + that.instanceId);

                $hist.toggleClass("fs-display-none");

                if ($hist.hasClass("fs-display-none")) {
                    $(this).text("Ver histórico detalhado");
                } else {
                    $(this).text("Ocultar histórico detalhado");
                }
            });
    },

    carregarAcompanhamentoWorkflow: function (
        numProcesso,
        atividadeAtual,
        mostrarLoading,
    ) {
        var that = this;

        atividadeAtual = String(atividadeAtual || "")
            .replace(".0", "")
            .trim();

        this.renderizarResumoWorkflow(atividadeAtual);
        this.renderizarTimelineWorkflow(atividadeAtual, []);

        if (!numProcesso) {
            return;
        }

        if (mostrarLoading) {
            $("#wdg_workflow_history_" + this.instanceId).html(
                '<div class="alert alert-info">Carregando histórico...</div>',
            );
        }

        this.buscarHistoricoWorkflow(numProcesso)
            .then(function (historico) {
                that.renderizarTimelineWorkflow(atividadeAtual, historico);
                that.renderizarHistoricoWorkflow(historico);
            })
            .catch(function (err) {
                var msg = that.getErrorMessage(err);

                $("#wdg_workflow_history_" + that.instanceId).html(
                    '<div class="alert alert-danger">' + that.escapeHtml(msg) + "</div>",
                );
            });
    },

    buscarHistoricoWorkflow: function (numProcesso) {
        var that = this;

        return this.chamarDataset(this.historyDataset, [
            this.constraint("PROCESS_INSTANCE_ID", numProcesso),
        ]).then(function (rows) {
            var row = rows && rows[0] ? rows[0] : {};

            if (row.ok !== "true" && row.ok !== true) {
                throw row.message || "Não foi possível carregar o histórico.";
            }

            return that.parseJsonSafe(row.historyJson, []);
        });
    },

    renderizarResumoWorkflow: function (atividadeAtual) {
        var status = this.getWorkflowStatusAtual(atividadeAtual);

        var html = "";

        html += '<div class="wdg-current-title">';
        html += this.escapeHtml(status.etapaNome || "Etapa não identificada");
        html += "</div>";

        html += '<div class="wdg-current-subtitle">';
        html += "Atividade atual: ";
        html += "<strong>";
        html += this.escapeHtml(status.atividade || "-");
        html += " - ";
        html += this.escapeHtml(
            status.nomeAtividade || "Atividade não identificada",
        );
        html += "</strong>";
        html += "</div>";

        if (status.proximas && status.proximas.length > 0) {
            var nomes = [];

            for (var i = 0; i < status.proximas.length; i++) {
                nomes.push(
                    status.proximas[i].atividade + " - " + status.proximas[i].nome,
                );
            }

            html += '<div class="wdg-current-subtitle">';
            html += "Próxima(s): ";
            html += this.escapeHtml(nomes.join(" / "));
            html += "</div>";
        }

        $("#wdg_etapa_workflow_" + this.instanceId).html(html);
    },

    renderizarTimelineWorkflow: function (atividadeAtual, historico) {
        atividadeAtual = String(atividadeAtual || "")
            .replace(".0", "")
            .trim();

        historico = historico || [];

        var atividadesPassadas = this.getAtividadesPassadasPorHistorico(historico);
        var resumoPorEtapa = this.getResumoHistoricoPorEtapa(historico);

        var timeline = this.workflowTimeline || [];
        var html = "";

        if (!timeline.length) {
            $("#wdg_workflow_timeline_" + this.instanceId).html(
                '<div class="wdg-timeline-empty">Timeline não configurada.</div>',
            );
            return;
        }

        var currentIndex = this.getTimelineIndexByAtividade(atividadeAtual);

        html += '<div class="wdg-timeline-track">';

        for (var i = 0; i < timeline.length; i++) {
            var etapa = timeline[i];

            var isCurrent = this.arrayContains(
                etapa.atividades || [],
                atividadeAtual,
            );

            var resumoEtapa = resumoPorEtapa[etapa.id] || null;

            var touched =
                !!resumoEtapa || this.timelineEtapaJaPassou(etapa, atividadesPassadas);

            var isDone =
                !isCurrent && (touched || (currentIndex >= 0 && i < currentIndex));

            var css = "wdg-timeline-step";

            if (isCurrent) {
                css += " is-active";
            } else if (isDone) {
                css += " is-done";
            } else {
                css += " is-future";
            }

            if (etapa.opcional) {
                css += " is-optional";
            }

            var badge = "Pendente";

            if (isCurrent) {
                badge = "Atual";
            } else if (isDone) {
                badge = this.getStatusConclusaoEtapa(etapa, resumoEtapa);
            } else if (etapa.opcional) {
                badge = "Opcional";
            }

            var detalheConclusao = this.getTextoConclusaoEtapa(
                etapa,
                resumoEtapa,
                isCurrent,
                isDone,
            );

            var sla = this.calcularSlaEtapa(etapa, resumoEtapa, isCurrent, isDone);

            html += '<div class="' + css + '">';

            html += '   <div class="wdg-timeline-circle">' + (i + 1) + "</div>";

            html += '   <div class="wdg-timeline-label">';
            html += this.escapeHtml(etapa.nome);
            html += "   </div>";

            html += '   <div class="wdg-timeline-detail">';
            html += this.escapeHtml(etapa.descricao || "");
            html += "   </div>";

            html += '   <div class="wdg-timeline-status-area">';

            html += '       <div class="wdg-timeline-badge">';
            html += this.escapeHtml(badge);
            html += "       </div>";

            html += '       <div class="wdg-timeline-meta">';
            html += this.escapeHtml(this.compactarTextoTimeline(detalheConclusao));
            html += "       </div>";

            if (sla && sla.texto) {
                html += '       <div class="wdg-timeline-sla ' + sla.css + '">';
                html += this.escapeHtml(sla.texto);
                html += "       </div>";
            }

            if (sla && sla.vencimentoTexto) {
                html += '       <div class="wdg-timeline-sla-due">';
                html += this.escapeHtml(
                    this.compactarTextoTimeline(sla.vencimentoTexto),
                );
                html += "       </div>";
            }

            html += "   </div>";
            html += "</div>";
        }

        html += "</div>";

        $("#wdg_workflow_timeline_" + this.instanceId).html(html);
        $("#row_etapa_workflow_" + this.instanceId).hide();
    },

    renderizarHistoricoWorkflow: function (historico) {
        historico = historico || [];

        if (!historico.length) {
            $("#wdg_workflow_history_" + this.instanceId).html(
                '<div class="alert alert-info">Nenhum histórico encontrado para esta solicitação.</div>',
            );
            return;
        }

        var html = "";

        html += '<div class="wdg-history-list">';

        for (var i = historico.length - 1; i >= 0; i--) {
            var h = historico[i];

            var atividade = String(h.stateSequence || "")
                .replace(".0", "")
                .trim();
            var info = this.getWorkflowAtividade(atividade);

            var nomeAtividade = info ? info.nome : "Atividade " + atividade;

            html += '<div class="wdg-history-item">';
            html += '   <div class="wdg-history-title">';
            html += this.escapeHtml(
                atividade
                    ? atividade + " - " + nomeAtividade
                    : "Movimento " + (h.movementSequence || ""),
            );
            html += "   </div>";

            html += '   <div class="wdg-history-meta">';
            html += "Movimento: " + this.escapeHtml(h.movementSequence || "-");

            if (h.colleagueName || h.colleagueId) {
                html += " &nbsp; | &nbsp; Usuário: ";
                html += this.escapeHtml(h.colleagueName || h.colleagueId);
            }

            if (h.movementDate || h.movementHour) {
                html += " &nbsp; | &nbsp; Data: ";
                html += this.escapeHtml(
                    this.formatarDataHistorico(h.movementDate, h.movementHour),
                );
            }

            html += "   </div>";

            if (h.observation) {
                html += '   <div class="wdg-history-comment">';
                html += this.escapeHtml(h.observation);
                html += "   </div>";
            }

            html += "</div>";
        }

        html += "</div>";

        $("#wdg_workflow_history_" + this.instanceId).html(html);
    },

    getAtividadesPassadasPorHistorico: function (historico) {
        var map = {};

        for (var i = 0; i < historico.length; i++) {
            var atividade = String(historico[i].stateSequence || "")
                .replace(".0", "")
                .trim();

            if (atividade) {
                map[atividade] = true;
            }
        }

        return map;
    },

    timelineEtapaJaPassou: function (etapa, atividadesPassadas) {
        var atividades = etapa.atividades || [];

        for (var i = 0; i < atividades.length; i++) {
            if (atividadesPassadas[String(atividades[i])]) {
                return true;
            }
        }

        return false;
    },

    getTimelineIndexByAtividade: function (atividade) {
        atividade = String(atividade || "")
            .replace(".0", "")
            .trim();

        var timeline = this.workflowTimeline || [];

        for (var i = 0; i < timeline.length; i++) {
            if (this.arrayContains(timeline[i].atividades || [], atividade)) {
                return i;
            }
        }

        return -1;
    },

    formatarDataHistorico: function (data, hora) {
        var texto = "";

        if (data) {
            texto += String(data);
        }

        if (hora) {
            texto += texto ? " " + String(hora) : String(hora);
        }

        return texto || "-";
    },

    getResumoHistoricoPorEtapa: function (historico) {
        var map = {};

        historico = historico || [];

        for (var i = 0; i < historico.length; i++) {
            var h = historico[i] || {};

            var atividade = String(h.stateSequence || "")
                .replace(".0", "")
                .trim();

            if (!atividade) continue;

            var etapa = this.getWorkflowEtapa(atividade);

            if (!etapa || !etapa.id) continue;

            var dt = this.normalizarDataHoraHistorico(h.movementDate, h.movementHour);

            if (!map[etapa.id]) {
                map[etapa.id] = {
                    etapaId: etapa.id,
                    first: h,
                    last: h,
                    firstDate: dt,
                    lastDate: dt,
                    firstText: this.formatarDataHistorico(h.movementDate, h.movementHour),
                    lastText: this.formatarDataHistorico(h.movementDate, h.movementHour),
                    lastUser: h.colleagueName || h.colleagueId || "",
                    lastObservation: h.observation || "",
                    movimentos: [],
                };
            }

            map[etapa.id].last = h;
            map[etapa.id].lastDate = dt || map[etapa.id].lastDate;
            map[etapa.id].lastText = this.formatarDataHistorico(
                h.movementDate,
                h.movementHour,
            );
            map[etapa.id].lastUser = h.colleagueName || h.colleagueId || "";
            map[etapa.id].lastObservation = h.observation || "";
            map[etapa.id].movimentos.push(h);
        }

        return map;
    },

    getStatusConclusaoEtapa: function (etapa, resumoEtapa) {
        var obs =
            resumoEtapa && resumoEtapa.lastObservation
                ? String(resumoEtapa.lastObservation).toLowerCase()
                : "";

        if (obs.indexOf("cancel") >= 0 || obs.indexOf("cancelad") >= 0) {
            return "Cancelada";
        }

        if (
            obs.indexOf("reprov") >= 0 ||
            obs.indexOf("recus") >= 0 ||
            obs.indexOf("não aprovado") >= 0 ||
            obs.indexOf("nao aprovado") >= 0
        ) {
            return "Reprovada";
        }

        return etapa.statusConcluido || "Concluída";
    },

    getTextoConclusaoEtapa: function (etapa, resumoEtapa, isCurrent, isDone) {
        if (isDone && resumoEtapa) {
            var status = this.getStatusConclusaoEtapa(etapa, resumoEtapa);
            var texto = status + " em " + (resumoEtapa.lastText || "-");

            if (resumoEtapa.lastUser) {
                texto += " por " + resumoEtapa.lastUser;
            }

            return texto;
        }

        if (isCurrent && resumoEtapa) {
            var textoAtual = "Em andamento desde " + (resumoEtapa.firstText || "-");

            if (resumoEtapa.lastUser) {
                textoAtual += " por " + resumoEtapa.lastUser;
            }

            return textoAtual;
        }

        if (etapa.opcional) {
            return "Etapa opcional ainda não acionada";
        }

        return "Ainda não iniciou";
    },

    calcularSlaEtapa: function (etapa, resumoEtapa, isCurrent, isDone) {
        var slaHoras = parseInt(etapa.slaHoras || 0, 10);

        if (!slaHoras || slaHoras <= 0) {
            return {
                texto: "",
                css: "is-neutral",
                vencimentoTexto: "",
            };
        }

        if (!resumoEtapa || !resumoEtapa.firstDate) {
            return {
                texto: "SLA fictício: " + this.formatarSlaHoras(slaHoras),
                css: "is-neutral",
                vencimentoTexto: "",
            };
        }

        var inicio = resumoEtapa.firstDate;
        var vencimento = this.adicionarHorasData(inicio, slaHoras);

        var fim;

        if (isDone && resumoEtapa.lastDate) {
            fim = resumoEtapa.lastDate;
        } else {
            fim = new Date();
        }

        var atrasou = fim.getTime() > vencimento.getTime();

        if (atrasou) {
            return {
                texto:
                    "SLA estourado há " +
                    this.formatarDuracaoHoras(this.diffHoras(vencimento, fim)),
                css: "is-late",
                vencimentoTexto: "Vencia em " + this.formatarDateObj(vencimento),
            };
        }

        if (isDone) {
            return {
                texto: "Dentro do SLA",
                css: "is-ok",
                vencimentoTexto: "Vencia em " + this.formatarDateObj(vencimento),
            };
        }

        return {
            texto:
                "No prazo: restam " +
                this.formatarDuracaoHoras(this.diffHoras(fim, vencimento)),
            css: "is-ok",
            vencimentoTexto: "Vence em " + this.formatarDateObj(vencimento),
        };
    },

    normalizarDataHoraHistorico: function (data, hora) {
        var d = $.trim(String(data || ""));
        var h = $.trim(String(hora || ""));

        if (!d) return null;

        if (h && /^\d{4}$/.test(h)) {
            h = h.substring(0, 2) + ":" + h.substring(2, 4);
        }

        var texto = d;

        if (h && texto.indexOf(":") < 0) {
            texto += " " + h;
        }

        var m;

        m = texto.match(
            /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):?(\d{2})?:?(\d{2})?)?/,
        );

        if (m) {
            return new Date(
                parseInt(m[1], 10),
                parseInt(m[2], 10) - 1,
                parseInt(m[3], 10),
                parseInt(m[4] || "0", 10),
                parseInt(m[5] || "0", 10),
                parseInt(m[6] || "0", 10),
            );
        }

        m = texto.match(
            /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):?(\d{2})?:?(\d{2})?)?/,
        );

        if (m) {
            return new Date(
                parseInt(m[3], 10),
                parseInt(m[2], 10) - 1,
                parseInt(m[1], 10),
                parseInt(m[4] || "0", 10),
                parseInt(m[5] || "0", 10),
                parseInt(m[6] || "0", 10),
            );
        }

        var dt = new Date(texto);

        if (!isNaN(dt.getTime())) {
            return dt;
        }

        return null;
    },

    formatarDataHistorico: function (data, hora) {
        var dt = this.normalizarDataHoraHistorico(data, hora);

        if (dt) {
            return this.formatarDateObj(dt);
        }

        var texto = "";

        if (data) {
            texto += String(data);
        }

        if (hora) {
            texto += texto ? " " + String(hora) : String(hora);
        }

        return texto || "-";
    },

    formatarDateObj: function (dt) {
        if (!dt || isNaN(dt.getTime())) return "-";

        function pad(n) {
            return n < 10 ? "0" + n : String(n);
        }

        return (
            pad(dt.getDate()) +
            "/" +
            pad(dt.getMonth() + 1) +
            "/" +
            dt.getFullYear() +
            " " +
            pad(dt.getHours()) +
            ":" +
            pad(dt.getMinutes())
        );
    },

    compactarTextoTimeline: function (texto) {
        texto = String(texto || "");

        texto = texto.replace(
            /(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}:\d{2})/g,
            "$1/$2 $4",
        );

        texto = texto.replace(/^Criada em /i, "Criada: ");
        texto = texto.replace(/^Aprovada em /i, "Aprov.: ");
        texto = texto.replace(/^Concluída em /i, "Concl.: ");
        texto = texto.replace(/^Integrada em /i, "Integ.: ");
        texto = texto.replace(/^Finalizada em /i, "Fim: ");
        texto = texto.replace(/^Em andamento desde /i, "Desde: ");
        texto = texto.replace(/^Vencia em /i, "Vencia: ");
        texto = texto.replace(/^Vence em /i, "Vence: ");

        var posPor = texto.indexOf(" por ");
        if (posPor >= 0) {
            texto = texto.substring(0, posPor);
        }

        return texto;
    },

    adicionarHorasData: function (dt, horas) {
        return new Date(dt.getTime() + horas * 60 * 60 * 1000);
    },

    diffHoras: function (dtIni, dtFim) {
        if (!dtIni || !dtFim) return 0;

        return Math.max(
            0,
            Math.ceil((dtFim.getTime() - dtIni.getTime()) / 1000 / 60 / 60),
        );
    },

    formatarSlaHoras: function (horas) {
        horas = parseInt(horas || 0, 10);

        if (!horas) return "";

        if (horas % 24 === 0) {
            var dias = horas / 24;
            return dias + (dias === 1 ? " dia" : " dias");
        }

        return horas + "h";
    },

    formatarDuracaoHoras: function (horas) {
        horas = parseInt(horas || 0, 10);

        if (horas <= 0) return "menos de 1h";

        if (horas < 24) {
            return horas + "h";
        }

        var dias = Math.floor(horas / 24);
        var resto = horas % 24;

        if (!resto) {
            return dias + (dias === 1 ? " dia" : " dias");
        }

        return dias + "d " + resto + "h";
    },

    escapeHtml: function (text) {
        return String(text == null || text == undefined ? "" : text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    },

    carregarAtalhosUsuario: function () {
        var that = this;

        return this.chamarDataset(this.atalhosDataset, [
            {
                _field: "SOMENTE_USUARIO",
                _initialValue: "true",
                _finalValue: "true",
                _type: 1,
            },
        ])
            .then(function (rows) {
                that.atalhosDisponiveis = rows || [];
                that.renderizarBarraAtalhos();
                return that.atalhosDisponiveis;
            })
            .catch(function () {
                that.atalhosDisponiveis = [];
                that.renderizarBarraAtalhos();
                return [];
            });
    },

    renderizarBarraAtalhos: function () {
        var atalhos = this.atalhosDisponiveis || [];
        var $bar = $("#wdg_atalhos_bar_" + this.instanceId);
        var $itens = $("#wdg_atalhos_itens_" + this.instanceId);
        var $voltar = $("#btn_atalho_voltar_" + this.instanceId);
        var that = this;

        $itens.empty();

        if (!atalhos.length) {
            $bar.addClass("fs-display-none");
            $voltar.addClass("fs-display-none");
            return;
        }

        $bar.removeClass("fs-display-none");

        for (var i = 0; i < atalhos.length; i++) {
            (function (atalho) {
                var icone = atalho.icone || "flaticon-settings";
                var $btn = $(
                    '<button type="button" class="wdg-atalho-btn" title="' +
                    that.escapeHtml(atalho.descricao || atalho.titulo || "") +
                    '"><i class="flaticon ' +
                    icone +
                    '"></i><span>' +
                    that.escapeHtml(atalho.titulo || atalho.atalhoId || "") +
                    "</span></button>",
                );

                if (that.atalhoAtivo && that.atalhoAtivo.atalhoId === atalho.atalhoId) {
                    $btn.addClass("is-active");
                }

                $btn.on("click", function () {
                    that.ativarAtalho(atalho.atalhoId);
                });

                $itens.append($btn);
            })(atalhos[i]);
        }

        if (this.atalhoAtivo) {
            $voltar.removeClass("fs-display-none");
        } else {
            $voltar.addClass("fs-display-none");
        }
    },

    ativarAtalho: function (atalhoId) {
        var that = this;
        var documentId = $.trim($("#wdg_document_id_" + this.instanceId).val() || "");
        var numProcesso = $.trim($("#wdg_num_processo_" + this.instanceId).val() || "");

        if (!documentId && !numProcesso) {
            this.toast(
                "Atenção",
                "Carregue uma solicitação antes de usar os atalhos.",
                "warning",
            );
            return;
        }

        var atalho = null;

        for (var i = 0; i < this.atalhosDisponiveis.length; i++) {
            if (String(this.atalhosDisponiveis[i].atalhoId) === String(atalhoId)) {
                atalho = this.atalhosDisponiveis[i];
                break;
            }
        }

        if (!atalho) {
            this.toast("Erro", "Atalho não disponível para seu usuário.", "danger");
            return;
        }

        this.chamarDataset("ds_workflow_ui_rules", [
            this.constraint("PROCESS_ID", this.processId),
            this.constraint("ATIVIDADE", atalho.atividadeRegra),
        ])
            .then(function (rows) {
                var row = rows && rows[0] ? rows[0] : null;

                if (!row) {
                    throw "Regra UI não encontrada para atividade " + atalho.atividadeRegra;
                }

                that.atalhoAtivo = atalho;
                that.regraAtalhoAtual = that.normalizarUiRulesRow(row);
                that.aplicarModoAtalho();
                that.renderizarBarraAtalhos();

                that.msg(
                    "Modo atalho: " +
                    atalho.titulo +
                    ". Regra da atividade " +
                    atalho.atividadeRegra +
                    ".",
                    "info",
                );

                var $painel = $("#painelProcessoSeletivo");
                if ($painel.length && $painel.offset()) {
                    $("html, body").animate(
                        {
                            scrollTop: $painel.offset().top - 80,
                        },
                        300,
                    );
                }
            })
            .catch(function (err) {
                that.toast("Erro", that.getErrorMessage(err), "danger");
            });
    },

    desativarAtalho: function () {
        this.atalhoAtivo = null;
        this.regraAtalhoAtual = null;

        if (this.contextoUiAtual) {
            this.aplicarUiRules(
                this.contextoUiAtual.uiRules,
                this.contextoUiAtual.canEdit,
            );
        } else {
            this.bloquearTudo();
        }

        this.renderizarBarraAtalhos();
        this.msg("Visualização completa da solicitação restaurada.", "info");
    },

    aplicarModoAtalho: function () {
        var atalho = this.atalhoAtivo;
        var uiRules = this.regraAtalhoAtual;
        var allPanels = this.getAllPanelIds();
        var i;

        if (!atalho || !uiRules) {
            return;
        }

        for (i = 0; i < allPanels.length; i++) {
            $("#" + allPanels[i]).hide();
        }

        $("#painelAcompanhamento_" + this.instanceId).hide();

        var visiblePanels = uiRules.visiblePanels || [];
        var editablePanels = uiRules.editablePanels || [];

        for (i = 0; i < visiblePanels.length; i++) {
            $("#" + visiblePanels[i]).show();
        }

        this.bloquearTudo();

        $("#wdg_num_processo_" + this.instanceId).prop("disabled", false);
        $("#btn_carregar_" + this.instanceId).prop("disabled", false).show();

        for (i = 0; i < editablePanels.length; i++) {
            this.habilitarPainelPorId(editablePanels[i]);
        }

        this.aplicarReadonlyFields(uiRules.readonlyFields || []);
        this.aplicarHiddenFields(uiRules.hiddenFields || []);

        if (atalho.permiteSalvar === "true" || atalho.permiteSalvar === true) {
            $("#btn_salvar_" + this.instanceId).show().prop("disabled", false);
        } else {
            $("#btn_salvar_" + this.instanceId).hide().prop("disabled", true);
        }

        $("#btn_salvar_enviar_" + this.instanceId).hide().prop("disabled", true);
    },

    coletarCamposAtalho: function () {
        var data = {};
        var root = $(this.formId);
        var fields =
            this.regraAtalhoAtual && this.regraAtalhoAtual.editableFields
                ? this.regraAtalhoAtual.editableFields
                : [];
        var i;
        var name;
        var el;
        var type;

        for (i = 0; i < fields.length; i++) {
            name = fields[i];
            el = root.find('[name="' + name + '"]');

            if (!el.length) {
                continue;
            }

            type = (el.first().attr("type") || "").toLowerCase();

            if (type === "radio") {
                data[name] = root.find('[name="' + name + '"]:checked').val() || "";
            } else if (type === "checkbox") {
                data[name] = el.is(":checked") ? "S" : "N";
            } else {
                data[name] = el.val() || "";
            }
        }

        return data;
    },

    salvarPorAtalho: function (documentId, payload) {
        var atalho = this.atalhoAtivo;
        var dados = payload || this.coletarCamposAtalho();

        if (!atalho) {
            return Promise.reject("Nenhum atalho ativo.");
        }

        return this.chamarDataset(this.saveDataset, [
            {
                _field: "DOCUMENT_ID",
                _initialValue: documentId,
                _finalValue: documentId,
                _type: 1,
            },
            {
                _field: "PAYLOAD",
                _initialValue: JSON.stringify(dados),
                _finalValue: JSON.stringify(dados),
                _type: 1,
            },
            {
                _field: "PROCESS_ID",
                _initialValue: this.processId,
                _finalValue: this.processId,
                _type: 1,
            },
            {
                _field: "VALIDATE_REQUIRED",
                _initialValue: "false",
                _finalValue: "false",
                _type: 1,
            },
            {
                _field: "MODO_ATALHO",
                _initialValue: "true",
                _finalValue: "true",
                _type: 1,
            },
            {
                _field: "ATIVIDADE_REGRA",
                _initialValue: atalho.atividadeRegra,
                _finalValue: atalho.atividadeRegra,
                _type: 1,
            },
            {
                _field: "GRUPO_ATALHO",
                _initialValue: atalho.grupo,
                _finalValue: atalho.grupo,
                _type: 1,
            },
        ]).then(function (rows) {
            var row = rows && rows[0] ? rows[0] : {};

            if (row.ok !== "true" && row.ok !== true) {
                throw row.message || "Falha ao salvar via atalho.";
            }

            return row;
        });
    },

    carregarUiRulesInicial: function () {
        var that = this;

        var atividadeInicial = $.trim(
            $("#wdg_atividade_" + this.instanceId).val() || "",
        );

        return this.chamarDataset("ds_workflow_ui_rules", [
            this.constraint("PROCESS_ID", this.processId),
            this.constraint("ATIVIDADE", atividadeInicial),
        ])
            .then(function (rows) {
                var row = rows && rows[0] ? rows[0] : null;

                if (!row) {
                    that.msg(
                        "Regra inicial de tela não encontrada. A tela ficará em modo consulta.",
                        "warning",
                    );
                    that.bloquearTudo();
                    return;
                }

                var uiRules = that.normalizarUiRulesRow(row);

                that.requiredFieldsAtual = uiRules.requiredFields || [];
                that.aplicarUiRules(uiRules, true);
            })
            .catch(function (err) {
                that.msg(that.getErrorMessage(err), "danger");
                that.bloquearTudo();
            });
    },

    normalizarUiRulesRow: function (row) {
        return {
            processId: row.processId || this.processId,
            atividade: row.atividade || "",
            visiblePanels: this.splitCsvWidget(row.visiblePanels),
            editablePanels: this.splitCsvWidget(row.editablePanels),
            visibleFields: this.splitCsvWidget(row.visibleFields),
            editableFields: this.splitCsvWidget(row.editableFields),
            requiredFields: this.splitCsvWidget(row.requiredFields),
            readonlyFields: this.splitCsvWidget(row.readonlyFields),
            hiddenFields: this.splitCsvWidget(row.hiddenFields),
            message: row.message || "",
        };
    },

    splitCsvWidget: function (value) {
        value = $.trim(String(value || ""));

        if (!value) {
            return [];
        }

        var parts = value.split(",");
        var out = [];

        for (var i = 0; i < parts.length; i++) {
            var item = $.trim(String(parts[i] || ""));

            if (item) {
                out.push(item);
            }
        }

        return out;
    },
});
