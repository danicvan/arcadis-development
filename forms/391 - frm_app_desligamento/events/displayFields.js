var ACTIVITIES = {
    INICIO_0: 0,
    INICIO_1: 1,
    INICIO_4: 4,

    CHECKLIST_5: 5,

    ACERVO_TECNICO_9: 9,
    FINANCEIRO_11: 11,
    TELEFONIA_13: 13,

    FORMULARIO_RESCISAO_15: 15,

    EMITIR_CARTA_RESCISAO_21: 21,
    VERIFICACAO_DEVOLUCOES_33: 33,

    ADMINISTRATIVO_41: 41,
    TI_43: 43,

    NOTIFICAR_GESTOR_55: 55,

    FIM_27: 27,

    TRATAMENTO_ERRO_29: 29,
};

var VISIBLE_FIELDS_BY_ACTIVITY = {
    "0": [
        // "painelSolicitacaoRescisao",
        "painelFormularioRescisao",
        "painelAgendamentoASO",
        "painelAgendamentoTI",
        "div_selecionar_colaborador",
        "div_tipo_desligamento",
        "div_dt_previsao_desligamento",
        "div_colaborador_selecionado",
        "div_email_colaborador",
        "div_dados_colaborador",
        "div_area_colaborador",
        "div_regime_colaborador",
    ],

    "1": [
        // "painelSolicitacaoRescisao",
        "painelFormularioRescisao",
        "painelAgendamentoASO",
        "painelAgendamentoTI",
        "div_selecionar_colaborador",
        "div_tipo_desligamento",
        "div_dt_previsao_desligamento",
        "div_colaborador_selecionado",
        "div_email_colaborador",
        "div_dados_colaborador",
        "div_area_colaborador",
        "div_regime_colaborador",
    ],

    "4": [
        // "painelSolicitacaoRescisao",
        "painelFormularioRescisao",
        "painelAgendamentoASO",
        "painelAgendamentoTI",
        "div_selecionar_colaborador",
        "div_tipo_desligamento",
        "div_dt_previsao_desligamento",
        "div_colaborador_selecionado",
        "div_email_colaborador",
        "div_dados_colaborador",
        "div_area_colaborador",
        "div_regime_colaborador",
    ],

    "5": [
        // "painelSolicitacaoRescisao",
        "div_email_colaborador",
        "div_dados_colaborador",
        "div_dados_contr",
        "painelEquipeRescisao"
    ],

    "9": [
        // "painelSolicitacaoRescisao",
        "div_dados_colaborador",
        "div_email_colaborador",
        "div_dados_contr",
        "painelEquipeAcervoTecnico"
    ],

    "11": [
        // "painelSolicitacaoRescisao",
        "div_dados_colaborador",
        "div_email_colaborador",
        "div_dados_contr",
        "painelEquipeFinanceiro"
    ],

    "13": [
        // "painelSolicitacaoRescisao",
        "div_dados_colaborador",
        "div_email_colaborador",
        "div_dados_contr",
        "painelEquipeTelefonia"
    ],

    "15": [
        // "painelSolicitacaoRescisao",
        "div_dados_colaborador",
        "div_dados_contr",
        "painelFormularioRescisao",
        "painelAgendamentoASO",
        "painelAgendamentoTI"
    ],

    "21": [
        // "painelSolicitacaoRescisao",
        "div_selecionar_colaborador",
        "div_tipo_desligamento",
        "div_dados_colaborador",
        "div_email_colaborador",
        "div_dados_contr",
        "painelFormularioRescisao",
        "painelEmissaoCartaRescisao"
    ],

    "27": [
        // "painelSolicitacaoRescisao",
        "painelFormularioRescisao",
        "painelAgendamentoASO",
        "painelAgendamentoTI",
        "painelEmissaoCartaRescisao",
        "painelVerificacaoDevolucoes",

        "div_selecionar_colaborador",
        "div_colaborador_selecionado",
        "div_tipo_desligamento",
        "div_dt_previsao_desligamento",
        "div_dados_colaborador",
        "div_email_colaborador",
        "div_area_colaborador",
        "div_regime_colaborador",
        "div_dados_contr",
        "div_obs_estabilidade",
        "div_msg_estabilidade",

        "painelEquipeRescisao",
        "painelEquipeAcervoTecnico",
        "painelEquipeTelefonia",
        "painelEquipeAdministrativo",
        "painelEquipeFinanceiro",
        "painelEquipeTI"
    ],

    "29": [
        // "painelSolicitacaoRescisao",
        "painelFormularioRescisao",
        "painelAgendamentoASO",
        "painelAgendamentoTI",
        "painelEmissaoCartaRescisao",
        "painelVerificacaoDevolucoes",

        "div_selecionar_colaborador",
        "div_colaborador_selecionado",
        "div_tipo_desligamento",
        "div_dt_previsao_desligamento",
        "div_dados_colaborador",
        "div_email_colaborador",
        "div_area_colaborador",
        "div_regime_colaborador",
        "div_dados_contr",
        "div_obs_estabilidade",
        "div_msg_estabilidade",

        "painelEquipeRescisao",
        "painelEquipeAcervoTecnico",
        "painelEquipeTelefonia",
        "painelEquipeAdministrativo",
        "painelEquipeFinanceiro",
        "painelEquipeTI"
    ],

    "33": [
        // "painelSolicitacaoRescisao",
        "div_dados_colaborador",
        "div_dados_contr",
        "painelVerificacaoDevolucoes"
    ],

    "41": [
        // "painelSolicitacaoRescisao",
        "div_dados_colaborador",
        "div_email_colaborador",
        "div_dados_contr",
        "painelEquipeAdministrativo"
    ],

    "43": [
        // "painelSolicitacaoRescisao",
        "div_dados_colaborador",
        "div_email_colaborador",
        "div_dados_contr",
        "painelEquipeTI"
    ],

    "55": [
        // "painelSolicitacaoRescisao",
        "div_dados_colaborador",
        "div_email_colaborador",
        "div_dados_contr",
        "painelVerificacaoDevolucoes"
    ]
};

var CONTROLLED_FIELDS = [
    // "painelSolicitacaoRescisao",
    "painelFormularioRescisao",
    "painelAgendamentoASO",
    "painelAgendamentoTI",
    "painelEmissaoCartaRescisao",
    "painelVerificacaoDevolucoes",

    "div_selecionar_colaborador",
    "div_colaborador_selecionado",
    "div_tipo_desligamento",
    "div_dt_previsao_desligamento",
    "div_dados_colaborador",
    "div_email_colaborador",
    "div_area_colaborador",
    "div_regime_colaborador",
    "div_dados_contr",
    "div_obs_estabilidade",
    "div_msg_estabilidade",

    "painelEquipeRescisao",
    "painelEquipeAcervoTecnico",
    "painelEquipeTelefonia",
    "painelEquipeAdministrativo",
    "painelEquipeFinanceiro",
    "painelEquipeTI"
];

function displayFields(form, customHTML) {
    var currentActivity = getValue("WKNumState");

    if (currentActivity == 0) {
        var validateUserProcess = validateTypeUser(customHTML)

        if (!validateUserProcess) {
            form.setVisibleById("form_process", false);
            throw "Erro ao gerar processo! Você não tem permissão para acessar o processo de Desligamento."
        }
    }

    setRequesterData(form);
    applyFieldVisibility(form, currentActivity);

    customHTML.append(
        "<script>var dfAtividade = " + currentActivity + ";</script>"
    );
    customHTML.append(
        "<script>var dfUser = '" + getValue("WKUser") + "';</script>"
    );
}


function validateTypeUser(customHTML){
    var isManager = false
    var isDelegation = false
    var user = getValue("WKUser");

    var validateUserManager = validateManager(user)

    if (validateUserManager.rowsCount > 0) {
        isManager = true
    }

    var validateDelegation = validateColab(user)
    
    if (validateDelegation.rowsCount > 0) {
        isDelegation = true
    }

    if (isManager || isDelegation) {
        customHTML.append("<script>var isManager = " + isManager + ";</script>");
        customHTML.append("<script>var isDelegation = " + isDelegation + ";</script>");

        return true
    }

    return false
}

function validateColab(colleagueId){
    var constraint = [
        DatasetFactory.createConstraint("COLAB_DELEGADO", colleagueId, colleagueId, ConstraintType.MUST)
    ]

    var dataset = DatasetFactory.getDataset("dts_getDelegacoes", null, constraint, null)

    return dataset
}

function validateManager(colleagueId){
    var constraint = [
        DatasetFactory.createConstraint("colleagueGroupPK.groupId", "g_gestores", "g_gestores", ConstraintType.MUST),
        DatasetFactory.createConstraint("colleagueGroupPK.colleagueId", colleagueId, colleagueId, ConstraintType.MUST)
    ]

    var dataset = DatasetFactory.getDataset("colleagueGroup", null, constraint, null)

    return dataset
}

function setRequesterData(form) {
    try {
        var user = getValue("WKUser");

        var c1 = DatasetFactory.createConstraint(
            "colleaguePK.colleagueId",
            user,
            user,
            ConstraintType.MUST
        );

        var ds = DatasetFactory.getDataset(
            "colleague",
            ["colleagueName", "mail"],
            [c1],
            null
        );

        if (ds && ds.rowsCount > 0) {
            form.setValue("txt_dados_nome_solicit", ds.getValue(0, "colleagueName"));
            form.setValue("txt_dados_email_solicit", ds.getValue(0, "mail"));
        }

    } catch (e) {
        log.error("Erro ao salvar dados do usuário: " + e);
    }
}

function applyFieldVisibility(form, currentActivity) {
    var visibleFields = VISIBLE_FIELDS_BY_ACTIVITY[String(currentActivity)] || [];

    for (var i = 0; i < CONTROLLED_FIELDS.length; i++) {
        var fieldId = CONTROLLED_FIELDS[i];

        form.setVisibleById(
            fieldId,
            arrayContains(visibleFields, fieldId)
        );
    }
}

function arrayContains(array, value) {
    for (var i = 0; i < array.length; i++) {
        if (array[i] == value) {
            return true;
        }
    }

    return false;
}