function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("ok");
    dataset.addColumn("message");
    dataset.addColumn("userCode");
    dataset.addColumn("processId");
    dataset.addColumn("processInstanceId");
    dataset.addColumn("documentId");
    dataset.addColumn("atividade");
    dataset.addColumn("savedFields");
    dataset.addColumn("ignoredFields");

    try {
        var documentId = getConstraintAny(constraints, ["DOCUMENT_ID", "documentId"]);
        var payloadText = getConstraintAny(constraints, ["PAYLOAD", "payload"]);
        var processIdConstraint = getConstraintAny(constraints, ["PROCESS_ID", "processId"]);
        var validateRequired = getConstraintAny(constraints, ["VALIDATE_REQUIRED", "validateRequired"]);

        validateRequired = String(validateRequired || "false").toLowerCase() == "true";

        if (!documentId) {
            throw "Informe a constraint DOCUMENT_ID.";
        }

        if (!payloadText) {
            throw "Informe a constraint PAYLOAD.";
        }

        var userCode = String(getValue("WKUser") || "");

        if (!userCode) {
            throw "Não foi possível identificar o usuário logado.";
        }

        var dadosProcesso = buscarDadosProcessoPorDocumentId(documentId, processIdConstraint);

        var processId = dadosProcesso.processId;
        var atividade = dadosProcesso.atividade;

        if (!processId) {
            throw "Não foi possível identificar o processo do card.";
        }

        if (!atividade) {
            throw "Não foi possível identificar a atividade atual.";
        }

        var permissao = consultarPermissao(processId, atividade, dadosProcesso.processInstanceId);

        if (String(permissao.canEdit) != "true") {
            throw "Usuário " + userCode + " não possui permissão para editar este card na atividade " + atividade + ".";
        }

        var payload = JSON.parse(payloadText);

        var uiRules = consultarUiRulesDataset(processId, atividade);

        var editableFields = splitCsv(uiRules.editableFields);
        var hiddenFields = splitCsv(uiRules.hiddenFields);
        var readonlyFields = splitCsv(uiRules.readonlyFields);

        if (editableFields.length == 0) {
            throw "Nenhum campo editável configurado para esta atividade.";
        }

        var cardDataAtual = buscarCardData(documentId);
        var cardDataMesclado = mergeCardData(cardDataAtual, payload);

        if (validateRequired) {
            validarObrigatoriosDataset(uiRules, cardDataMesclado);
            validarCondicionaisDataset(processId, atividade, cardDataMesclado);
        }

        var cardData = [];
        var saved = [];
        var ignored = [];

        for (var field in payload) {
            if (!payload.hasOwnProperty(field)) continue;

            field = String(field || "");

            if (!field) continue;

            if (isSensitiveField(field)) {
                ignored.push(field);
                continue;
            }

            if (arrayContains(hiddenFields, field)) {
                ignored.push(field);
                continue;
            }

            if (arrayContains(readonlyFields, field)) {
                ignored.push(field);
                continue;
            }

            if (!arrayContains(editableFields, field)) {
                ignored.push(field);
                continue;
            }

            cardData.push({
                field: field,
                value: stringifyValue(payload[field])
            });

            saved.push(field);
        }

        if (cardData.length == 0) {
            throw "Nenhum campo permitido para salvar.";
        }

        var updateCardId = "";

        if (cardDataAtual.__metadata_card_index_id__) {
            updateCardId = String(cardDataAtual.__metadata_card_index_id__);
        } else if (cardDataAtual.__metadata_id__) {
            updateCardId = String(cardDataAtual.__metadata_id__);
        } else {
            updateCardId = String(documentId);
        }

        log.info("[ds_workflow_card_save_secure] documentId recebido=" + documentId);
        log.info("[ds_workflow_card_save_secure] updateCardId final=" + updateCardId);
        log.info("[ds_workflow_card_save_secure] validateRequired=" + validateRequired);

        atualizarCardDataSoap(documentId, cardData);

        dataset.addRow([
            "true",
            "Card atualizado com sucesso via SOAP. updateCardId=" + updateCardId,
            userCode,
            processId,
            dadosProcesso.processInstanceId,
            documentId,
            atividade,
            saved.join(","),
            ignored.join(",")
        ]);

    } catch (e) {
        dataset.addRow([
            "false",
            String(e.message || e),
            String(getValue("WKUser") || ""),
            "",
            "",
            String(getConstraintAny(constraints, ["DOCUMENT_ID", "documentId"]) || ""),
            "",
            "",
            ""
        ]);
    }

    return dataset;
}

function buscarDadosProcessoPorDocumentId(documentId, processIdConstraint) {
    var retorno = {
        processId: "",
        atividade: "",
        processInstanceId: ""
    };

    var c1 = DatasetFactory.createConstraint(
        "documentId",
        String(documentId),
        String(documentId),
        ConstraintType.MUST
    );

    var ds = DatasetFactory.getDataset("ds_proc_card", null, [c1], null);

    if (!ds || ds.rowsCount == 0) {
        throw "Não encontrei processo vinculado ao documentId " + documentId + ".";
    }

    retorno.processInstanceId = firstValue(ds, 0, [
        "processInstanceId",
        "numeroProcesso",
        "NUM_PROCES",
        "numProces",
        "numProcesso",
        "workflowProcessPK.processInstanceId"
    ]);

    retorno.atividade = firstValue(ds, 0, [
        "state",
        "atividade",
        "ATIVIDADE",
        "NUM_SEQ",
        "numState",
        "estado",
        "currentState",
        "currentMovementSequence"
    ]);

    retorno.processId = firstValue(ds, 0, [
        "processId",
        "PROCESS_ID",
        "COD_DEF_PROCES",
        "codDefProces",
        "process"
    ]);

    if (!retorno.processId && processIdConstraint) {
        retorno.processId = String(processIdConstraint);
    }

    if (!retorno.processId) {
        retorno.processId = "wkf_app_abertura_vagas";
    }

    if (!retorno.atividade) {
        var cardData = buscarCardData(documentId);

        if (cardData.hd_wk_next_state) {
            retorno.atividade = String(cardData.hd_wk_next_state || "");
        } else if (cardData.hd_wk_num_state) {
            retorno.atividade = String(cardData.hd_wk_num_state || "");
        }
    }

    return retorno;
}

function buscarCardData(documentId) {
    var data = {};

    var c1 = DatasetFactory.createConstraint(
        "documentId",
        String(documentId),
        String(documentId),
        ConstraintType.MUST
    );

    var dsCard = DatasetFactory.getDataset("ds_card_get", null, [c1], null);

    if (!dsCard || dsCard.rowsCount == 0) {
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

function consultarPermissao(processId, atividade, processInstanceId) {
    var retorno = {
        canView: "true",
        canEdit: "false",
        canAct: "false",
        message: "Sem permissão de edição."
    };

    atividade = String(atividade || "").replace(/\.0+$/, "").replace(/^\s+|\s+$/g, "");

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

    var c3 = DatasetFactory.createConstraint(
        "PROCESS_INSTANCE_ID",
        String(processInstanceId || ""),
        String(processInstanceId || ""),
        ConstraintType.MUST
    );

    var dsPerm = DatasetFactory.getDataset("ds_workflow_permission", null, [c1, c2, c3], null);

    if (!dsPerm || dsPerm.rowsCount == 0) {
        return retorno;
    }

    retorno.canView = String(getDsValue(dsPerm, 0, "canView") || "true");
    retorno.canEdit = String(getDsValue(dsPerm, 0, "canEdit") || "false");
    retorno.canAct = String(getDsValue(dsPerm, 0, "canAct") || "false");
    retorno.message = String(getDsValue(dsPerm, 0, "message") || retorno.message);

    return retorno;
}

function atualizarCardData(documentId, cardData) {
    var clientService = fluigAPI.getAuthorizeClientService();

    var data = {
        companyId: String(getValue("WKCompany")),
        serviceCode: "API_FLUIG",
        endpoint: "/api/public/2.0/cards/updateCardData/" + documentId,
        method: "put",
        timeoutService: "100",
        params: {
            cardData: cardData
        },
        headers: {
            "Content-Type": "application/json"
        }
    };

    var vo = clientService.invoke(JSONUtil.toJSON(data));
    var result = vo.getResult();

    if (!result) {
        throw "Retorno vazio ao atualizar card.";
    }

    var resultLower = String(result).toLowerCase();

    if (resultLower.indexOf("error") >= 0 || resultLower.indexOf("exception") >= 0) {
        throw result;
    }

    return result;
}

function atualizarCardDataSoap(cardId, cardData) {
    var SERVICE_CODE = "ECMCardService";

    var CONN = DatasetFactory.getDataset("ds_connector", null, null, null);
    var USER = String(firstValue(CONN, 0, ["FLUIG_USER"]) || "");
    var PASS = String(firstValue(CONN, 0, ["FLUIG_PASSWORD"]) || "");

    var companyId = parseInt(String(getValue("WKCompany") || "1"), 10);

    log.info("[ds_workflow_card_save_secure] Atualizando via SOAP ECMCardService");
    log.info("[ds_workflow_card_save_secure] companyId=" + companyId);
    log.info("[ds_workflow_card_save_secure] cardId=" + cardId);
    log.info("[ds_workflow_card_save_secure] qtdCampos=" + cardData.length);

    var serviceProvider = ServiceManager.getServiceInstance(SERVICE_CODE);

    var serviceLocator = serviceProvider.instantiate(
        "com.totvs.technology.ecm.dm.ws.ECMCardServiceService"
    );

    var cardService = serviceLocator.getCardServicePort();

    var cardFieldDtoArray = serviceProvider.instantiate(
        "com.totvs.technology.ecm.dm.ws.CardFieldDtoArray"
    );

    for (var i = 0; i < cardData.length; i++) {
        var item = cardData[i];

        var cardField = serviceProvider.instantiate(
            "com.totvs.technology.ecm.dm.ws.CardFieldDto"
        );

        cardField.setField(String(item.field || ""));
        cardField.setValue(String(item.value == null ? "" : item.value));

        cardFieldDtoArray.getItem().add(cardField);

        log.info(
            "[ds_workflow_card_save_secure] Campo SOAP: " +
            item.field +
            "=" +
            item.value
        );
    }

    var result = cardService.updateCardData(
        companyId,
        USER,
        PASS,
        parseInt(String(cardId), 10),
        cardFieldDtoArray
    );

    var resultText = String(result || "");

    log.info("[ds_workflow_card_save_secure] Resultado SOAP updateCardData=" + resultText);

    if (
        resultText.toLowerCase().indexOf("erro") >= 0 ||
        resultText.toLowerCase().indexOf("error") >= 0 ||
        resultText.toLowerCase().indexOf("exception") >= 0 ||
        resultText.toLowerCase().indexOf("não é uma ficha") >= 0 ||
        resultText.toLowerCase().indexOf("nao e uma ficha") >= 0
    ) {
        throw resultText;
    }

    return resultText;
}

function isSensitiveField(field) {
    var sensitive = [
        "WKUser",
        "WKCompany",
        "WKNumProces",
        "WKNumState",
        "WKDef",
        "PROCESS_ID",
        "ATIVIDADE",
        "USER_CODE",
        "canEdit",
        "canAct",
        "canView",
        "rulesDataset",
        "documentId",
        "processId",
        "processInstanceId",
        "atividade",
        "userCode",

        "hd_aprovador_atual",
        "hd_grupo_atual",
        "hd_WKUser",
        "hd_WKCompany",
        "hd_WKNumProces",
        "hd_WKNumState",
        "hd_WKDef"
    ];

    return arrayContains(sensitive, field);
}

function stringifyValue(value) {
    if (value == null || value == undefined) {
        return "";
    }

    if (typeof value == "object") {
        try {
            return JSON.stringify(value);
        } catch (e) {
            return String(value);
        }
    }

    return String(value);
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

function arrayContains(arr, value) {
    value = String(value || "");

    for (var i = 0; i < arr.length; i++) {
        if (String(arr[i]) == value) {
            return true;
        }
    }

    return false;
}

function consultarUiRulesDataset(processId, atividade) {
    var retorno = {
        processId: "",
        atividade: "",
        visiblePanels: "",
        editablePanels: "",
        visibleFields: "",
        editableFields: "",
        requiredFields: "",
        readonlyFields: "",
        hiddenFields: "",
        message: ""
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

    var ds = DatasetFactory.getDataset(
        "ds_workflow_ui_rules",
        null,
        [c1, c2],
        null
    );

    if (!ds || ds.rowsCount == 0) {
        throw "Não foram encontradas regras de UI para o processo " + processId + " na atividade " + atividade + ".";
    }

    retorno.processId = String(getDsValue(ds, 0, "processId") || "");
    retorno.atividade = String(getDsValue(ds, 0, "atividade") || "");
    retorno.visiblePanels = String(getDsValue(ds, 0, "visiblePanels") || "");
    retorno.editablePanels = String(getDsValue(ds, 0, "editablePanels") || "");
    retorno.visibleFields = String(getDsValue(ds, 0, "visibleFields") || "");
    retorno.editableFields = String(getDsValue(ds, 0, "editableFields") || "");
    retorno.requiredFields = String(getDsValue(ds, 0, "requiredFields") || "");
    retorno.readonlyFields = String(getDsValue(ds, 0, "readonlyFields") || "");
    retorno.hiddenFields = String(getDsValue(ds, 0, "hiddenFields") || "");
    retorno.message = String(getDsValue(ds, 0, "message") || "");

    return retorno;
}

function validarObrigatoriosDataset(uiRules, cardData) {
    var requiredFields = splitCsv(uiRules.requiredFields);

    if (requiredFields.length == 0) {
        return;
    }

    var faltantes = [];

    for (var i = 0; i < requiredFields.length; i++) {
        var field = String(requiredFields[i] || "");

        if (!field) continue;

        if (!isFilledValue(cardData[field])) {
            faltantes.push(field);
        }
    }

    if (faltantes.length > 0) {
        throw "Preencha os campos obrigatórios: " + faltantes.join(", ");
    }
}

function validarCondicionaisDataset(processId, atividade, cardData) {
    if (String(processId) != "wkf_app_abertura_vagas") {
        return;
    }

    var faltantes = [];

    if (equalsAny(cardData.rd_info_projeto, ["sim", "S", "s", "true", "1"])) {
        if (!isFilledValue(cardData.txt_projeto_alocacao)) {
            faltantes.push("txt_projeto_alocacao");
        }
    }

    if (equalsAny(cardData.rd_regime_contrat, ["temporario", "temporário", "prazo_determinado", "PRAZO_DETERMINADO"])) {
        if (!isFilledValue(cardData.txt_prazo_contrato)) {
            faltantes.push("txt_prazo_contrato");
        }
    }

    if (equalsAny(cardData.rd_horario, ["outro", "OUTRO", "diferenciado", "DIFERENCIADO"])) {
        if (!isFilledValue(cardData.txt_horario_desc)) {
            faltantes.push("txt_horario_desc");
        }
    }

    if (equalsAny(cardData.sl_regime_trab, ["home_office", "hibrido", "híbrido", "remoto", "HOME_OFFICE", "HIBRIDO", "REMOTO"])) {
        if (!isFilledValue(cardData.txta_regime_trab)) {
            faltantes.push("txta_regime_trab");
        }

        if (!isFilledValue(cardData.txta_just_regime)) {
            faltantes.push("txta_just_regime");
        }
    }

    if (equalsAny(cardData.rd_motivo_contrat, ["substituicao", "substituição", "SUBSTITUICAO", "SUBSTITUIÇÃO"])) {
        if (!isFilledValue(cardData.txt_prof_subst)) {
            faltantes.push("txt_prof_subst");
        }
    }

    if (isCheckedValue(cardData.chk_cond_outros)) {
        if (!isFilledValue(cardData.txt_cond_vaga_just)) {
            faltantes.push("txt_cond_vaga_just");
        }
    }

    if (String(atividade) == "120") {
        validarCompetenciasDataset(cardData, 70);
    }

    if (faltantes.length > 0) {
        throw "Preencha os campos obrigatórios condicionais: " + faltantes.join(", ");
    }
}

function validarCompetenciasDataset(cardData, percentualMinimo) {
    var competencias = [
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
        "chk_rel_interp"
    ];

    var total = competencias.length;
    var selecionadas = 0;

    for (var i = 0; i < competencias.length; i++) {
        if (isCheckedValue(cardData[competencias[i]])) {
            selecionadas++;
        }
    }

    var minimo = Math.ceil(total * (Number(percentualMinimo) / 100));

    if (selecionadas < minimo) {
        throw (
            "Selecione pelo menos " +
            minimo +
            " competências. Atualmente foram selecionadas " +
            selecionadas +
            " de " +
            total +
            "."
        );
    }
}

function mergeCardData(cardDataAtual, payload) {
    var out = {};

    for (var fieldAtual in cardDataAtual) {
        if (cardDataAtual.hasOwnProperty(fieldAtual)) {
            out[fieldAtual] = cardDataAtual[fieldAtual];
        }
    }

    for (var fieldPayload in payload) {
        if (payload.hasOwnProperty(fieldPayload)) {
            out[fieldPayload] = stringifyValue(payload[fieldPayload]);
        }
    }

    return out;
}

function splitCsv(text) {
    var out = [];

    text = String(text || "");

    if (!text) return out;

    var parts = text.split(",");

    for (var i = 0; i < parts.length; i++) {
        var item = String(parts[i] || "").replace(/^\s+|\s+$/g, "");

        if (item) {
            out.push(item);
        }
    }

    return out;
}

function isFilledValue(value) {
    if (value == null || value == undefined) {
        return false;
    }

    value = String(value).replace(/^\s+|\s+$/g, "");

    return value != "";
}

function equalsAny(value, options) {
    value = normalizeValue(value);

    for (var i = 0; i < options.length; i++) {
        if (value == normalizeValue(options[i])) {
            return true;
        }
    }

    return false;
}

function normalizeValue(value) {
    return String(value || "")
        .replace(/^\s+|\s+$/g, "")
        .toLowerCase();
}

function isCheckedValue(value) {
    value = normalizeValue(value);

    return (
        value == "on" ||
        value == "sim" ||
        value == "s" ||
        value == "true" ||
        value == "1" ||
        value == "checked" ||
        value == "yes" ||
        value == "y"
    );
}