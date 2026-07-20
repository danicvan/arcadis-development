function displayFields(form, customHTML) {
    var PROCESS_ID = "wkf_app_abertura_vagas";
    var DS_UI_RULES = "ds_workflow_ui_rules";

    var state = normalizeDisplayText(getValue("WKNumState"));
    var userCode = normalizeDisplayText(getValue("WKUser"));

    var dataFluigAPI = {
        name: fluigAPI.getUserService().getCurrent().getFullName(),
        mail: fluigAPI.getUserService().getCurrent().getEmail(),
        code: fluigAPI.getUserService().getCurrent().getCode(),
        login: fluigAPI.getUserService().getCurrent().getLogin()
    };

    safeSetValue(form, "hd_wk_num_state", state);

    if (state == "0" || state == "1" || state == "4" || state == "") {
        if (normalizeDisplayText(safeGetValue(form, "txt_solicitante")) == "") {
            safeSetValue(form, "txt_solicitante", dataFluigAPI.name);
        }

        if (normalizeDisplayText(safeGetValue(form, "hd_created_by")) == "") {
            safeSetValue(form, "hd_created_by", dataFluigAPI.code);
        }

        if (normalizeDisplayText(safeGetValue(form, "hd_created_via")) == "") {
            safeSetValue(form, "hd_created_via", "FORM");
        }
    }

    syncCamposAprovacaoSalarios(form);

    var uiRule = getUiRule(DS_UI_RULES, PROCESS_ID, state);

    if (uiRule != null) {
        applyUiRuleVisibilityOnly(form, uiRule);
    }

    appendClientContext(customHTML, state, userCode, uiRule);
}

function getUiRule(datasetName, processId, state) {
    try {
        var constraints = [
            DatasetFactory.createConstraint("PROCESS_ID", processId, processId, ConstraintType.MUST),
            DatasetFactory.createConstraint("ATIVIDADE", state, state, ConstraintType.MUST)
        ];

        var ds = DatasetFactory.getDataset(datasetName, null, constraints, null);

        if (!ds || ds.rowsCount == 0) {
            return null;
        }

        return {
            processId: normalizeDisplayText(ds.getValue(0, "processId")),
            atividade: normalizeDisplayText(ds.getValue(0, "atividade")),
            visiblePanels: normalizeDisplayText(ds.getValue(0, "visiblePanels")),
            editablePanels: normalizeDisplayText(ds.getValue(0, "editablePanels")),
            visibleFields: normalizeDisplayText(ds.getValue(0, "visibleFields")),
            editableFields: normalizeDisplayText(ds.getValue(0, "editableFields")),
            requiredFields: normalizeDisplayText(ds.getValue(0, "requiredFields")),
            readonlyFields: normalizeDisplayText(ds.getValue(0, "readonlyFields")),
            hiddenFields: normalizeDisplayText(ds.getValue(0, "hiddenFields")),
            message: normalizeDisplayText(ds.getValue(0, "message"))
        };
    } catch (e) {
        log.info("[displayFields] Erro ao consultar dataset de UI: " + e);
        return null;
    }
}

function applyUiRuleVisibilityOnly(form, rule) {
    var allPanels = [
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
        "painelCriarMovimentacao"
    ];

    var visiblePanels = csvToArrayDisplay(rule.visiblePanels);

    for (var i = 0; i < allPanels.length; i++) {
        safeSetVisibleById(form, allPanels[i], containsDisplay(visiblePanels, allPanels[i]));
    }
}

function syncCamposAprovacaoSalarios(form) {
    var cargoAtual = normalizeDisplayText(safeGetValue(form, "sl_cargo_proposto"));
    var salarioAtual = normalizeDisplayText(safeGetValue(form, "txt_salario_proposto"));

    if (cargoAtual == "") {
        safeSetValue(form, "sl_cargo_proposto", safeGetValue(form, "ztxt_cargo_prop"));
    }

    if (salarioAtual == "") {
        safeSetValue(form, "txt_salario_proposto", safeGetValue(form, "txt_salario_prop"));
    }
}

function appendClientContext(customHTML, state, userCode, rule) {
    var js = "";

    js += "<script>";
    js += "function getWKState(){ return '" + jsEscapeDisplay(state) + "'; }";
    js += "var dfUser = '" + jsEscapeDisplay(userCode) + "';";

    if (rule == null) {
        js += "window.WKF_UI_RULE = null;";
    } else {
        js += "window.WKF_UI_RULE = {";
        js += "processId:'" + jsEscapeDisplay(rule.processId) + "',";
        js += "atividade:'" + jsEscapeDisplay(rule.atividade) + "',";
        js += "visiblePanels:'" + jsEscapeDisplay(rule.visiblePanels) + "',";
        js += "editablePanels:'" + jsEscapeDisplay(rule.editablePanels) + "',";
        js += "visibleFields:'" + jsEscapeDisplay(rule.visibleFields) + "',";
        js += "editableFields:'" + jsEscapeDisplay(rule.editableFields) + "',";
        js += "requiredFields:'" + jsEscapeDisplay(rule.requiredFields) + "',";
        js += "readonlyFields:'" + jsEscapeDisplay(rule.readonlyFields) + "',";
        js += "hiddenFields:'" + jsEscapeDisplay(rule.hiddenFields) + "',";
        js += "message:'" + jsEscapeDisplay(rule.message) + "'";
        js += "};";
    }

    js += "</script>";

    customHTML.append(js);
}

function safeGetValue(form, fieldName) {
    try {
        var value = form.getValue(fieldName);

        if (value == null || value == undefined) {
            return "";
        }

        return value;
    } catch (e) {
        return "";
    }
}

function safeSetValue(form, fieldName, value) {
    try {
        form.setValue(fieldName, value);
    } catch (e) {
    }
}

function safeSetVisibleById(form, id, visible) {
    try {
        form.setVisibleById(id, visible);
    } catch (e) {
    }
}

function csvToArrayDisplay(value) {
    var out = [];

    value = normalizeDisplayText(value);

    if (value == "") {
        return out;
    }

    var parts = value.split(",");

    for (var i = 0; i < parts.length; i++) {
        var item = normalizeDisplayText(parts[i]);

        if (item != "") {
            out.push(item);
        }
    }

    return out;
}

function containsDisplay(arr, value) {
    value = normalizeDisplayText(value);

    arr = arr || [];

    for (var i = 0; i < arr.length; i++) {
        if (normalizeDisplayText(arr[i]) == value) {
            return true;
        }
    }

    return false;
}

function normalizeDisplayText(value) {
    if (value == null || value == undefined) {
        return "";
    }

    return String(value).replace(/^\s+|\s+$/g, "");
}

function jsEscapeDisplay(value) {
    value = normalizeDisplayText(value);

    return value
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, "\\\"")
        .replace(/\r/g, "")
        .replace(/\n/g, "\\n");
}