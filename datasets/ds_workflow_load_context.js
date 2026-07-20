function createDataset(fields, constraints, sortFields) {
    var ds = DatasetBuilder.newDataset();

    ds.addColumn("ok");
    ds.addColumn("message");
    ds.addColumn("userCode");

    ds.addColumn("processId");
    ds.addColumn("processInstanceId");
    ds.addColumn("documentId");
    ds.addColumn("atividade");
    ds.addColumn("nomeAtividade");

    ds.addColumn("canView");
    ds.addColumn("canEdit");
    ds.addColumn("canAct");
    ds.addColumn("permissionMessage");

    ds.addColumn("cardDataJson");
    ds.addColumn("uiRulesJson");

    try {
        var userCode = String(getValue("WKUser") || "");

        if (!userCode) {
            throw "Não foi possível identificar o usuário logado.";
        }

        var documentId = getConstraintAny(constraints, ["DOCUMENT_ID", "documentId"]);
        var numProcesso = getConstraintAny(constraints, ["NUM_PROCESSO", "PROCESS_INSTANCE_ID", "processInstanceId", "numeroProcesso"]);
        var processIdConstraint = getConstraintAny(constraints, ["PROCESS_ID", "processId"]);
        var atividadeConstraint = getConstraintAny(constraints, ["ATIVIDADE", "atividade", "STATE", "state"]);

        if (!documentId && !numProcesso) {
            throw "Informe DOCUMENT_ID ou NUM_PROCESSO.";
        }

        var ctx = buscarDadosProcesso(documentId, numProcesso, processIdConstraint);

        if (!ctx.atividade && atividadeConstraint) {
            ctx.atividade = String(atividadeConstraint);
        }

        if (!ctx.documentId) {
            throw "Não foi possível identificar o documentId da solicitação.";
        }

        if (!ctx.processId) {
            throw "Não foi possível identificar o processId da solicitação.";
        }

        if (!ctx.atividade) {
            throw "Não foi possível identificar a atividade atual da solicitação.";
        }

        var nomeAtividade = buscarNomeAtividade(ctx.processId, ctx.atividade);
        var permissao = consultarPermissao(ctx.processId, ctx.atividade);

        var cardData = buscarCardData(ctx.documentId);

        var uiRules = montarUiRules(
            ctx.processId,
            ctx.atividade,
            nomeAtividade,
            permissao.canEdit,
            permissao.canView,
            permissao.message
        );

        ds.addRow([
            "true",
            "Contexto carregado com sucesso.",
            userCode,

            ctx.processId,
            ctx.processInstanceId,
            ctx.documentId,
            ctx.atividade,
            nomeAtividade,

            permissao.canView,
            permissao.canEdit,
            permissao.canAct,
            permissao.message,

            toJson(cardData),
            toJson(uiRules)
        ]);

    } catch (e) {
        ds.addRow([
            "false",
            String(e.message || e),
            String(getValue("WKUser") || ""),

            "",
            "",
            "",
            "",
            "",

            "false",
            "false",
            "false",
            String(e.message || e),

            "{}",
            "{}"
        ]);
    }

    return ds;
}

function buscarDadosProcesso(documentId, numProcesso, processIdConstraint) {
    var retorno = {
        processId: "",
        processInstanceId: "",
        documentId: "",
        cardVersion: "",
        atividade: ""
    };

    var dsProc = null;

    if (documentId) {
        var cDoc = DatasetFactory.createConstraint(
            "documentId",
            String(documentId),
            String(documentId),
            ConstraintType.MUST
        );

        dsProc = DatasetFactory.getDataset("ds_proc_card", null, [cDoc], null);
    } else {
        var cProc = DatasetFactory.createConstraint(
            "numeroProcesso",
            String(numProcesso),
            String(numProcesso),
            ConstraintType.MUST
        );

        dsProc = DatasetFactory.getDataset("ds_proc_card", null, [cProc], null);

        log.info("[ds_workflow_load_context] ds_proc_card rowsCount=" + dsProc.rowsCount);

        try {
            for (var c = 0; c < dsProc.columnsName.length; c++) {
                var col = String(dsProc.columnsName[c]);
                log.info("[ds_workflow_load_context] ds_proc_card col " + col + "=" + String(getDsValue(dsProc, 0, col) || ""));
            }
        } catch (err) {
            log.info("[ds_workflow_load_context] Não foi possível listar colunas do ds_proc_card: " + err);
        }
    }

    if (!dsProc || dsProc.rowsCount == 0) {
        if (documentId) {
            throw "Não encontrei processo vinculado ao documentId " + documentId + ".";
        }

        throw "Não encontrei processo vinculado à solicitação " + numProcesso + ".";
    }

    retorno.documentId = firstValue(dsProc, 0, [
        "documentId",
        "DOCUMENT_ID",
        "cardDocumentId",
        "nrDocumentId",
        "documentid"
    ]);

    retorno.cardVersion = firstValue(dsProc, 0, [
        "version",
        "VERSION",
        "documentVersion",
        "cardVersion",
        "cardDocumentVersion",
        "documentPK.version",
        "metadata#version"
    ]);

    retorno.processInstanceId = firstValue(dsProc, 0, [
        "processInstanceId",
        "numeroProcesso",
        "NUM_PROCES",
        "numProces",
        "numProcesso",
        "workflowProcessPK.processInstanceId"
    ]);

    retorno.atividade = firstValue(dsProc, 0, [
        "state",
        "atividade",
        "ATIVIDADE",
        "NUM_SEQ",
        "numState",
        "estado",
        "currentState",
        "currentMovementSequence"
    ]);

    retorno.processId = firstValue(dsProc, 0, [
        "processId",
        "PROCESS_ID",
        "COD_DEF_PROCES",
        "codDefProces",
        "process"
    ]);

    if (!retorno.documentId && documentId) {
        retorno.documentId = String(documentId);
    }

    if (!retorno.processInstanceId && numProcesso) {
        retorno.processInstanceId = String(numProcesso);
    }

    if (!retorno.processId && processIdConstraint) {
        retorno.processId = String(processIdConstraint);
    }

    if (!retorno.processId) {
        retorno.processId = "wkf_app_abertura_vagas";
    }

    if (!retorno.cardVersion && retorno.documentId) {
        retorno.cardVersion = buscarVersaoAtualDocumento(retorno.documentId);
    }

    if (!retorno.atividade && retorno.documentId) {
        var cardData = buscarCardData(retorno.documentId);

        log.info("[ds_workflow_load_context] Tentando atividade pelo card");
        log.info("[ds_workflow_load_context] hd_wk_next_state=" + String(cardData.hd_wk_next_state || ""));
        log.info("[ds_workflow_load_context] hd_wk_num_state=" + String(cardData.hd_wk_num_state || ""));
        log.info("[ds_workflow_load_context] WKNumState=" + String(cardData.WKNumState || ""));
        log.info("[ds_workflow_load_context] metadata_version=" + String(cardData.__metadata_version__ || ""));

        if (cardData.hd_wk_next_state) {
            retorno.atividade = String(cardData.hd_wk_next_state || "");
        } else if (cardData.hd_wk_num_state) {
            retorno.atividade = String(cardData.hd_wk_num_state || "");
        } else if (cardData.WKNumState) {
            retorno.atividade = String(cardData.WKNumState || "");
        }
    }

    log.info("[ds_workflow_load_context] retorno.processId=" + retorno.processId);
    log.info("[ds_workflow_load_context] retorno.processInstanceId=" + retorno.processInstanceId);
    log.info("[ds_workflow_load_context] retorno.documentId=" + retorno.documentId);
    log.info("[ds_workflow_load_context] retorno.atividade=" + retorno.atividade);

    return retorno;
}

function buscarVersaoAtualDocumento(documentId) {
    try {
        var cDoc = DatasetFactory.createConstraint(
            "documentPK.documentId",
            String(documentId),
            String(documentId),
            ConstraintType.MUST
        );

        var dsDoc = DatasetFactory.getDataset("document", null, [cDoc], null);

        if (!dsDoc || dsDoc.rowsCount == 0) {
            return "";
        }

        var maiorVersao = "";

        for (var i = 0; i < dsDoc.rowsCount; i++) {
            var activeVersion = String(getDsValue(dsDoc, i, "activeVersion") || "");
            var version = String(getDsValue(dsDoc, i, "documentPK.version") || "");

            if (activeVersion == "true" || activeVersion == "1") {
                return version;
            }

            if (version && (!maiorVersao || parseInt(version, 10) > parseInt(maiorVersao, 10))) {
                maiorVersao = version;
            }
        }

        return maiorVersao;

    } catch (e) {
        log.warn("[ds_workflow_load_context] Não foi possível buscar versão atual do documento " + documentId + ": " + e);
        return "";
    }
}

function buscarCardData(documentId) {
    var data = {};

    var constraints = [];

    constraints.push(DatasetFactory.createConstraint(
        "documentId",
        String(documentId),
        String(documentId),
        ConstraintType.MUST
    ));

    var dsCard = DatasetFactory.getDataset("ds_card_get", null, constraints, null);

    if (!dsCard || dsCard.rowsCount == 0) {
        log.warn("[ds_workflow_load_context] ds_card_get não retornou dados para documentId=" + documentId);
        return data;
    }

    for (var i = 0; i < dsCard.rowsCount; i++) {
        var field = String(getDsValue(dsCard, i, "field") || "");
        var value = String(getDsValue(dsCard, i, "value") || "");

        if (field) {
            data[field] = value;
        }
    }

    return data;
}

function consultarPermissao(processId, atividade) {
    var retorno = {
        canView: "true",
        canEdit: "false",
        canAct: "false",
        message: "Sem permissão de edição."
    };

    var c1 = DatasetFactory.createConstraint(
        "PROCESS_ID",
        String(processId),
        String(processId),
        ConstraintType.MUST
    );

    var c2 = DatasetFactory.createConstraint(
        "ATIVIDADE",
        String(atividade),
        String(atividade),
        ConstraintType.MUST
    );

    var dsPerm = DatasetFactory.getDataset("ds_workflow_permission", null, [c1, c2], null);

    if (!dsPerm || dsPerm.rowsCount == 0) {
        return retorno;
    }

    retorno.canView = String(getDsValue(dsPerm, 0, "canView") || "true");
    retorno.canEdit = String(getDsValue(dsPerm, 0, "canEdit") || "false");
    retorno.canAct = String(getDsValue(dsPerm, 0, "canAct") || "false");
    retorno.message = String(getDsValue(dsPerm, 0, "message") || retorno.message);

    return retorno;
}

function buscarNomeAtividade(processId, atividade) {
    try {
        var c1 = DatasetFactory.createConstraint(
            "PROCESS_ID",
            String(processId),
            String(processId),
            ConstraintType.MUST
        );

        var c2 = DatasetFactory.createConstraint(
            "ALL_TASKS",
            "true",
            "true",
            ConstraintType.MUST
        );

        var dsRules = DatasetFactory.getDataset("ds_workflow_rules", null, [c1, c2], null);

        if (!dsRules || dsRules.rowsCount == 0) {
            return "";
        }

        for (var i = 0; i < dsRules.rowsCount; i++) {
            var atv = String(getDsValue(dsRules, i, "atividade") || "");

            if (atv == String(atividade)) {
                return String(getDsValue(dsRules, i, "nomeAtividade") || "");
            }
        }

    } catch (e) {
        log.warn("[ds_workflow_load_context] Não foi possível buscar nome da atividade: " + e);
    }

    return "";
}

function montarUiRules(processId, atividade, nomeAtividade, canEdit, canView, permissionMessage) {
    var isEdit = String(canEdit) == "true";
    var isView = String(canView) == "true";

    var allPanels = [
        "painelDadosGerais",
        "painelDadosVaga",
        "painelDadosAdicionais",
        "painelPerfilCandidato",
        "painelCompetencias"
    ];

    var rules = {
        processId: String(processId || ""),
        atividade: String(atividade || ""),
        nomeAtividade: String(nomeAtividade || ""),

        mode: isEdit ? "EDIT" : "READONLY",

        visiblePanels: isView ? allPanels : [],
        editablePanels: [],

        visibleFields: [],
        editableFields: [],
        requiredFields: [],
        readonlyFields: [],
        hiddenFields: [],

        message: permissionMessage || ""
    };

    if (!isView) {
        rules.mode = "HIDDEN";
        rules.message = permissionMessage || "Usuário sem permissão para visualizar.";
        return rules;
    }

    var ui = consultarUiRules(processId, atividade);

    if (ui.found) {
        if (ui.visiblePanels.length > 0) {
            rules.visiblePanels = ui.visiblePanels;
        }

        if (isEdit && ui.editablePanels.length > 0) {
            rules.editablePanels = ui.editablePanels;
        }

        rules.visibleFields = ui.visibleFields;

        if (isEdit) {
            rules.editableFields = ui.editableFields;
            rules.requiredFields = ui.requiredFields;
        }

        rules.readonlyFields = ui.readonlyFields;
        rules.hiddenFields = ui.hiddenFields;

        if (ui.message) {
            rules.message = ui.message;
        }
    } else {
        rules.visiblePanels = allPanels;
        rules.editablePanels = [];
        rules.visibleFields = [];
        rules.editableFields = [];
        rules.requiredFields = [];
        rules.readonlyFields = [];
        rules.hiddenFields = [];

        rules.mode = "READONLY";
        rules.message =
            permissionMessage ||
            "Regra visual não encontrada para a atividade " +
            atividade +
            ". Solicitação carregada em modo consulta por segurança.";
    }

    if (!isEdit) {
        rules.editablePanels = [];
        rules.editableFields = [];
        rules.requiredFields = [];
        rules.mode = "READONLY";
    }

    return rules;
}

function consultarUiRules(processId, atividade) {
    var retorno = {
        found: false,
        visiblePanels: [],
        editablePanels: [],
        visibleFields: [],
        editableFields: [],
        requiredFields: [],
        readonlyFields: [],
        hiddenFields: [],
        message: ""
    };

    try {
        var c1 = DatasetFactory.createConstraint(
            "PROCESS_ID",
            String(processId || ""),
            String(processId || ""),
            ConstraintType.MUST
        );

        var c2 = DatasetFactory.createConstraint(
            "ATIVIDADE",
            String(atividade || ""),
            String(atividade || ""),
            ConstraintType.MUST
        );

        var dsUi = DatasetFactory.getDataset(
            "ds_workflow_ui_rules",
            null,
            [c1, c2],
            null
        );

        if (!dsUi || dsUi.rowsCount == 0) {
            log.warn("[ds_workflow_load_context] Nenhuma regra encontrada em ds_workflow_ui_rules para processo=" + processId + " atividade=" + atividade);
            return retorno;
        }

        retorno.found = true;

        for (var i = 0; i < dsUi.rowsCount; i++) {
            var visiblePanels = splitCsv(getDsValue(dsUi, i, "visiblePanels"));
            var editablePanels = splitCsv(getDsValue(dsUi, i, "editablePanels"));

            var painel = splitCsv(getDsValue(dsUi, i, "painel"));
            var visible = String(getDsValue(dsUi, i, "visible") || "").toLowerCase();
            var editable = String(getDsValue(dsUi, i, "editable") || "").toLowerCase();

            if (visiblePanels.length == 0 && painel.length > 0 && visible == "true") {
                visiblePanels = painel;
            }

            if (editablePanels.length == 0 && painel.length > 0 && editable == "true") {
                editablePanels = painel;
            }

            retorno.visiblePanels = mergeUnique(retorno.visiblePanels, visiblePanels);
            retorno.editablePanels = mergeUnique(retorno.editablePanels, editablePanels);

            retorno.visibleFields = mergeUnique(
                retorno.visibleFields,
                splitCsv(getDsValue(dsUi, i, "visibleFields"))
            );

            retorno.editableFields = mergeUnique(
                retorno.editableFields,
                splitCsv(getDsValue(dsUi, i, "editableFields"))
            );

            retorno.requiredFields = mergeUnique(
                retorno.requiredFields,
                splitCsv(getDsValue(dsUi, i, "requiredFields"))
            );

            retorno.readonlyFields = mergeUnique(
                retorno.readonlyFields,
                splitCsv(getDsValue(dsUi, i, "readonlyFields"))
            );

            retorno.hiddenFields = mergeUnique(
                retorno.hiddenFields,
                splitCsv(getDsValue(dsUi, i, "hiddenFields"))
            );

            var msg = String(getDsValue(dsUi, i, "message") || "");
            if (msg) {
                retorno.message = msg;
            }
        }

    } catch (e) {
        log.error("[ds_workflow_load_context] Erro ao consultar ds_workflow_ui_rules: " + e);
    }

    return retorno;
}

function splitCsv(value) {
    value = String(value || "").trim();

    if (!value) {
        return [];
    }

    var arr = value.split(",");
    var out = [];

    for (var i = 0; i < arr.length; i++) {
        var item = String(arr[i] || "").trim();

        if (item) {
            out.push(item);
        }
    }

    return out;
}

function mergeUnique(base, add) {
    base = base || [];
    add = add || [];

    var map = {};
    var out = [];

    for (var i = 0; i < base.length; i++) {
        var b = String(base[i] || "").trim();

        if (b && !map[b]) {
            map[b] = true;
            out.push(b);
        }
    }

    for (var j = 0; j < add.length; j++) {
        var a = String(add[j] || "").trim();

        if (a && !map[a]) {
            map[a] = true;
            out.push(a);
        }
    }

    return out;
}

function getConstraintAny(constraints, names) {
    if (!constraints) return "";

    for (var n = 0; n < names.length; n++) {
        var wanted = String(names[n]).toUpperCase();

        for (var i = 0; i < constraints.length; i++) {
            var fieldName = String(constraints[i].fieldName || "").toUpperCase();

            if (fieldName == wanted) {
                return String(constraints[i].initialValue || "");
            }
        }
    }

    return "";
}

function firstValue(ds, row, cols) {
    for (var i = 0; i < cols.length; i++) {
        var value = getDsValue(ds, row, cols[i]);

        if (value != null && value != undefined && String(value) != "") {
            return String(value);
        }
    }

    return "";
}

function getDsValue(ds, row, col) {
    try {
        return ds.getValue(row, col);
    } catch (e) {
        return "";
    }
}

function toJson(obj) {
    try {
        return JSON.stringify(obj);
    } catch (e) {
        try {
            return JSONUtil.toJSON(obj);
        } catch (e2) {
            return "{}";
        }
    }
}