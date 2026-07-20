function createDataset(fields, constraints, sortFields) {
    log.info("[ds_start_process_secure] INÍCIO");

    var ds = DatasetBuilder.newDataset();

    ds.addColumn("statusCode");
    ds.addColumn("message");
    ds.addColumn("response");
    ds.addColumn("ProcessId");
    ds.addColumn("instanceId");
    ds.addColumn("processId");

    var logs = [];

    function addLog(msg) {
        logs.push(msg);
        log.info("[ds_start_process_secure] " + msg);
    }

    try {
        var processId = getConstraintValue(constraints, "PROCESS_ID");
        var env = getConstraintValue(constraints, "ENV");

        if (!processId) {
            throw "Constraint PROCESS_ID é obrigatória.";
        }

        if (!fields || fields.length == 0) {
            throw "Payload não informado em fields[0].";
        }

        var payloadJson = String(fields[0] || "{}");
        var payload = JSON.parse(payloadJson);

        var requesterUser = String(getValue("WKUser") || "");

        if (!requesterUser) {
            throw "Não foi possível identificar o usuário logado para criar a solicitação.";
        }

        addLog("processId=" + processId);
        addLog("requesterUser=" + requesterUser);
        addLog("env=" + env);

        var targetState = parseInt(payload.targetState || 0, 10);

        if (isNaN(targetState)) {
            targetState = 0;
        }

        var formFields = payload.formFields || {};

        var atividadeRegra = getAtividadeRegraInicial(processId, payload, formFields, targetState);

        addLog("atividadeRegra=" + atividadeRegra);

        validarPayloadPorUiRules(processId, atividadeRegra, formFields, addLog);

        var cfg = getGlobalConfigs(env);

        var integrationUser = cfg.fluigIntegrationUser;
        var integrationPass = cfg.fluigIntegrationPass;
        var companyId = parseInt(cfg.companyId || "1", 10);

        if (!integrationUser || !integrationPass) {
            throw "Usuário/senha de integração não configurados.";
        }

        var comment = String(
            payload.comment ||
            "Solicitação iniciada automaticamente via widget."
        );

        var completeTask = true;
        var managerMode = false;

        addLog("targetState=" + targetState);
        addLog("comment=" + comment);
        addLog("integrationUser=" + integrationUser);

        formFields.hd_created_by = requesterUser;
        formFields.hd_created_via = "WIDGET";
        formFields.hd_integration_user = integrationUser;
        formFields.hd_wk_num_state = String(targetState || atividadeRegra || "");

        var periodicService = ServiceManager.getServiceInstance("ECMWorkflowEngineService");

        var serviceLocator = periodicService.instantiate(
            "com.totvs.technology.ecm.workflow.ws.ECMWorkflowEngineServiceService"
        );

        var service = serviceLocator.getWorkflowEngineServicePort();
        var serviceHelper = periodicService.getBean();

        var attachments = serviceHelper.instantiate(
            "com.totvs.technology.ecm.workflow.ws.ProcessAttachmentDtoArray"
        );

        var cardData = serviceHelper.instantiate(
            "com.totvs.technology.ecm.workflow.ws.KeyValueDtoArray"
        );

        var colleagueIds = serviceHelper.instantiate(
            "net.java.dev.jaxb.array.StringArray"
        );

        var appointment = serviceHelper.instantiate(
            "com.totvs.technology.ecm.workflow.ws.ProcessTaskAppointmentDtoArray"
        );

        for (var key in formFields) {
            if (!formFields.hasOwnProperty(key)) {
                continue;
            }

            var value = formFields[key];

            if (value == null || value == undefined) {
                value = "";
            }

            var keyValueDto = serviceHelper.instantiate(
                "com.totvs.technology.ecm.workflow.ws.KeyValueDto"
            );

            keyValueDto.setKey(String(key));
            keyValueDto.setValue(String(value));

            cardData.getItem().add(keyValueDto);

            addLog("cardData: " + key + "=" + value);
        }

        addLog("Chamando startProcessClassic...");

        var serviceReturned = service.startProcessClassic(
            integrationUser,
            integrationPass,
            companyId,
            processId,
            targetState,
            colleagueIds,
            comment,
            requesterUser,
            completeTask,
            attachments,
            cardData,
            appointment,
            managerMode
        );

        addLog("startProcessClassic executado.");

        var itemList = serviceReturned.getItem();
        var processInstanceId = "";
        var rawReturn = "";

        for (var i = 0; i < itemList.size(); i++) {
            var retKey = String(itemList.get(i).getKey() || "");
            var retValue = String(itemList.get(i).getValue() || "");

            rawReturn += retKey + "=" + retValue + "; ";

            addLog("Retorno WS: " + retKey + "=" + retValue);

            if (retKey.toLowerCase() == "iprocess") {
                processInstanceId = retValue;
            }
        }

        if (!processInstanceId) {
            throw "startProcessClassic não retornou iProcess. Retorno: " + rawReturn;
        }

        var responseJson = JSON.stringify({
            processInstanceId: processInstanceId,
            processId: processId,
            rawReturn: rawReturn,
            logs: logs
        });

        ds.addRow([
            "200",
            "Processo iniciado com sucesso.",
            responseJson,
            processInstanceId,
            processInstanceId,
            processId
        ]);

        addLog("FIM OK. processInstanceId=" + processInstanceId);

    } catch (e) {
        var errMsg = String((e && e.message) ? e.message : e);

        log.error("[ds_start_process_secure] ERRO: " + errMsg);

        var responseError = JSON.stringify({
            error: errMsg,
            logs: logs
        });

        ds.addRow([
            "400",
            errMsg,
            responseError,
            "",
            "",
            String(getConstraintValue(constraints, "PROCESS_ID") || "")
        ]);
    }

    return ds;
}

function validarPayloadPorUiRules(processId, atividade, formFields, addLog) {
    var regras = consultarUiRules(processId, atividade);

    var requiredFields = splitCsv(regras.requiredFields);

    if (addLog) {
        addLog("requiredFields=" + regras.requiredFields);
    }

    var faltantes = [];

    for (var i = 0; i < requiredFields.length; i++) {
        var field = String(requiredFields[i] || "");

        if (!field) continue;

        if (!isFilled(formFields[field])) {
            faltantes.push(field);
        }
    }

    validarCondicionaisPayload(processId, atividade, formFields, faltantes);

    if (faltantes.length > 0) {
        throw (
            "Preencha os campos obrigatórios antes de abrir a solicitação: " +
            faltantes.join(", ")
        );
    }
}

function validarCondicionaisPayload(processId, atividade, formFields, faltantes) {
    if (String(processId) != "wkf_app_abertura_vagas") {
        return;
    }

    atividade = String(atividade || "");

    if (equalsAny(formFields.rd_info_projeto, ["sim", "s", "true", "1"])) {
        if (!isFilled(formFields.txt_projeto_alocacao)) {
            faltantes.push("txt_projeto_alocacao");
        }
    }

    if (equalsAny(formFields.rd_regime_contrat, ["temporario", "temporário", "prazo_determinado"])) {
        if (!isFilled(formFields.txt_prazo_contrato)) {
            faltantes.push("txt_prazo_contrato");
        }
    }

    if (equalsAny(formFields.rd_horario, ["outro", "diferenciado"])) {
        if (!isFilled(formFields.txt_horario_desc)) {
            faltantes.push("txt_horario_desc");
        }
    }

    if (equalsAny(formFields.sl_regime_trab, ["home_office", "hibrido", "híbrido", "remoto"])) {
        if (!isFilled(formFields.txta_regime_trab)) {
            faltantes.push("txta_regime_trab");
        }

        if (!isFilled(formFields.txta_just_regime)) {
            faltantes.push("txta_just_regime");
        }
    }

    if (equalsAny(formFields.rd_motivo_contrat, ["substituicao", "substituição"])) {
        if (!isFilled(formFields.txt_prof_subst)) {
            faltantes.push("txt_prof_subst");
        }
    }

    if (isCheckedValue(formFields.chk_cond_outros)) {
        if (!isFilled(formFields.txt_cond_vaga_just)) {
            faltantes.push("txt_cond_vaga_just");
        }
    }

    if (atividade == "120") {
        validarCompetenciasPayload(formFields, 70);
    }
}

function validarCompetenciasPayload(formFields, percentualMinimo) {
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
        if (isCheckedValue(formFields[competencias[i]])) {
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

function consultarUiRules(processId, atividade) {
    atividade = normalizarAtividadeParaRegra(processId, atividade);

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

    retorno.processId = String(getDsValue(ds, 0, "processId", "") || "");
    retorno.atividade = String(getDsValue(ds, 0, "atividade", "") || "");
    retorno.visiblePanels = String(getDsValue(ds, 0, "visiblePanels", "") || "");
    retorno.editablePanels = String(getDsValue(ds, 0, "editablePanels", "") || "");
    retorno.visibleFields = String(getDsValue(ds, 0, "visibleFields", "") || "");
    retorno.editableFields = String(getDsValue(ds, 0, "editableFields", "") || "");
    retorno.requiredFields = String(getDsValue(ds, 0, "requiredFields", "") || "");
    retorno.readonlyFields = String(getDsValue(ds, 0, "readonlyFields", "") || "");
    retorno.hiddenFields = String(getDsValue(ds, 0, "hiddenFields", "") || "");
    retorno.message = String(getDsValue(ds, 0, "message", "") || "");

    return retorno;
}

function getAtividadeRegraInicial(processId, payload, formFields, targetState) {
    var atividade = "";

    if (payload && hasOwn(payload, "atividadeRegra")) {
        return normalizarAtividadeParaRegra(processId, payload.atividadeRegra);
    }

    if (payload) {
        atividade = String(
            payload.atividade ||
            payload.activity ||
            ""
        );
    }

    if (!atividade && formFields) {
        atividade = String(
            formFields.hd_wk_num_state ||
            formFields.atividade ||
            ""
        );
    }

    if (!atividade && targetState) {
        atividade = String(targetState || "");
    }

    return normalizarAtividadeParaRegra(processId, atividade);
}

function normalizarAtividadeParaRegra(processId, atividade) {
    return String(atividade == null || atividade == undefined ? "" : atividade)
        .replace(".0", "")
        .replace(/^\s+|\s+$/g, "");
}

function hasOwn(obj, prop) {
    try {
        return obj && Object.prototype.hasOwnProperty.call(obj, prop);
    } catch (e) {
        return false;
    }
}

function getConstraintValue(constraints, fieldName) {
    if (!constraints) {
        return "";
    }

    var fieldUpper = String(fieldName || "").toUpperCase();

    for (var i = 0; i < constraints.length; i++) {
        var constraintName = "";

        if (constraints[i].fieldName) {
            constraintName = constraints[i].fieldName;
        } else if (constraints[i]._field) {
            constraintName = constraints[i]._field;
        } else if (constraints[i].field) {
            constraintName = constraints[i].field;
        }

        if (String(constraintName || "").toUpperCase() == fieldUpper) {
            return String(
                constraints[i].initialValue ||
                constraints[i]._initialValue ||
                ""
            );
        }
    }

    return "";
}

function getGlobalConfigs(env) {
    var cfg = {};
    var constraints = [];

    if (env) {
        var ENV_UP = String(env).toUpperCase();

        constraints.push(
            DatasetFactory.createConstraint(
                "ENV",
                ENV_UP,
                ENV_UP,
                ConstraintType.MUST
            )
        );
    }

    var dsCfg = DatasetFactory.getDataset("ds_connector", null, constraints, null);

    if (!dsCfg || dsCfg.rowsCount == 0) {
        throw "ds_connector não retornou configuração" + (env ? " para ENV=" + env : "") + ".";
    }

    cfg.companyId = getDsValue(dsCfg, 0, "COMPANY_ID", "1");
    cfg.fluigIntegrationUser = getDsValue(dsCfg, 0, "FLUIG_USER", "");
    cfg.fluigIntegrationPass = getDsValue(dsCfg, 0, "FLUIG_PASSWORD", "");

    return cfg;
}

function getDsValue(ds, row, col, defaultValue) {
    try {
        var value = ds.getValue(row, col);

        if (value == null || value == undefined || String(value) == "") {
            return defaultValue;
        }

        return String(value);
    } catch (e) {
        return defaultValue;
    }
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

function isFilled(value) {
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