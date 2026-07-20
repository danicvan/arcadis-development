// Atividades do processo
var ACTIVITIES = {
    INICIO_0: 0,
    INICIO_1: 1,
    INICIO_4: 4
};

var DISMISSAL_TYPES = {
    PEDIDO_DEMISSAO: "pedido_demissao",
    COMUM_ACORDO: "comum_acordo"
};

// Campos obrigatórios por atividade
var REQUIRED_FIELDS_BY_ACTIVITY = {
    "0": [
        {
            name: "txt_colaborador_selecionado",
            label: "Selecione um colaborador"
        },
        {
            name: "sl_tipo_desligamento",
            label: "Tipo de Desligamento"
        },
        {
            name: "dt_previsao_desligamento",
            label: "Previsão de Desligamento"
        }
    ],
    "1": [
        {
            name: "txt_colaborador_selecionado",
            label: "Selecione um colaborador"
        },
        {
            name: "sl_tipo_desligamento",
            label: "Tipo de Desligamento"
        },
        {
            name: "dt_previsao_desligamento",
            label: "Previsão de Desligamento"
        }
    ],
    "4": [
        {
            name: "txt_colaborador_selecionado",
            label: "Selecione um colaborador"
        },
        {
            name: "sl_tipo_desligamento",
            label: "Tipo de Desligamento"
        },
        {
            name: "dt_previsao_desligamento",
            label: "Previsão de Desligamento"
        }
    ]
};

function validateForm(form) {
    var currentActivity = getValue("WKNumState");
     var hasAccess = validateTypeUser()

    if (!hasAccess) {
        throw "Você não tem permissão para iniciar um processo. Entre em contato com o time de TI.";
    }
    
    var requiredFields = REQUIRED_FIELDS_BY_ACTIVITY[String(currentActivity)];

    var isDelegate = validateIsDelegate(currentActivity)

    if (isDelegate) {

        requiredFields.push(isDelegate)
    }

    if (!requiredFields) {
        return;
    }

    var errors = [];

    // Validação de campos obrigatórios
    for (var i = 0; i < requiredFields.length; i++) {
        var field = requiredFields[i];
        var value = form.getValue(field.name);

        if (isEmpty(value)) {
            errors.push("- " + field.label);
        }
    }

    // Validação de ciência do prazo de devolução dos equipamentos
    validateReturnDeadlineAwareness(form, currentActivity, errors);

    // Validação de anexos para estabilidade
    validateAttachmentsForStability(form, currentActivity, errors);

    if (errors.length > 0) {
        throw "\nPreencha os campos obrigatórios antes de continuar:\n\n" + errors.join("\n");
    }
}

function validateTypeUser(){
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

function validateIsDelegate(currentActivity){
    if (
        currentActivity == ACTIVITIES.INICIO_0 ||
        currentActivity == ACTIVITIES.INICIO_1 ||
        currentActivity == ACTIVITIES.INICIO_4
    ) {
    
        var dataset = validateColab(getValue("WKUser"))

        if (dataset.rowsCount > 0) {
            return {
                name: "ztxt_gestor",
                label: "Gestor"
            }
            
        }
    }

    return null
}

function validateReturnDeadlineAwareness(form, currentActivity, errors) {

    // Apenas atividades iniciais
    if (
        currentActivity != ACTIVITIES.INICIO_0 &&
        currentActivity != ACTIVITIES.INICIO_1 &&
        currentActivity != ACTIVITIES.INICIO_4
    ) {
        return;
    }

    var awareness = form.getValue("chk_ciente_prazo_devolucao");

    if (isEmpty(awareness)) {
        errors.push(
            "- Confirme a ciência de que o colaborador desligado possui 48 horas para devolver os equipamentos na localidade mais próxima."
        );
    }
}

function validateAttachmentsForStability(form, currentActivity, errors) {

    // Apenas atividades iniciais
    if (
        currentActivity != ACTIVITIES.INICIO_0 &&
        currentActivity != ACTIVITIES.INICIO_1 &&
        currentActivity != ACTIVITIES.INICIO_4
    ) {
        return;
    }

    var hasStability = !isEmpty(form.getValue("dt_fim_estabilidade"));

    var dismissalType = form.getValue("sl_tipo_desligamento_final");

    var requiresTwoLetters =
        dismissalType == DISMISSAL_TYPES.PEDIDO_DEMISSAO ||
        dismissalType == DISMISSAL_TYPES.COMUM_ACORDO;

    if (!hasStability || !requiresTwoLetters) {
        return;
    }

    var attachments = hAPI.listAttachments();

    if (attachments.size() < 2) {
        errors.push(
            "- Para Pedido de Demissão ou Comum Acordo com estabilidade é obrigatório anexar as 2 cartas."
        );
    }
}

function isEmpty(value) {
    return value == null || String(value).trim() == "";
}