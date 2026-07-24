function beforeTaskSave(colleagueId, nextSequenceId, userList) {
    log.info("[beforeTaskSave] Início validação permissão/widget/regras");

    var numProces = String(getValue("WKNumProces") || "");
    var numState = String(getValue("WKNumState") || "");
    var nextState = String(nextSequenceId || "");
    var processId = String(getValue("WKDef") || "");
    var userCode = String(colleagueId || getValue("WKUser") || "");

    log.info("[beforeTaskSave] colleagueId=" + colleagueId);
    log.info("[beforeTaskSave] WKUser=" + getValue("WKUser"));
    log.info("[beforeTaskSave] userCode usado=" + userCode);
    log.info("[beforeTaskSave] processId=" + processId);
    log.info("[beforeTaskSave] numProces=" + numProces);
    log.info("[beforeTaskSave] numState=" + numState);
    log.info("[beforeTaskSave] nextState=" + nextState);

    hAPI.setCardValue("hd_wk_num_state", numState);
    hAPI.setCardValue("hd_wk_next_state", nextState);

    if (!processId) {
        throw "Não foi possível identificar o processo atual.";
    }

    if (!userCode) {
        throw "Não foi possível identificar o usuário atual.";
    }

    var atividadeRegra = normalizarAtividadeParaRegra(processId, numState);
    var criacaoViaWidget = isMovimentoCriacaoViaWidget(processId, numState, nextState, numProces);

    if (!criacaoViaWidget && !isAtividadeInicialPadrao(numState)) {
        validarPermissaoUsuario(processId, numState, userCode, colleagueId, numProces, nextState);
    }

    validarCamposObrigatoriosPorRegra(processId, atividadeRegra);
    validarRegrasCondicionaisAberturaVagas(processId, atividadeRegra);

    log.info("[beforeTaskSave] Validações concluídas com sucesso.");

    if (String(numState) == "48") {
		var decisao = String(hAPI.getCardValue("hd_decisao_aceite_carta") || "").trim();

		if (decisao == "voltar_ps") {
			hAPI.setCardValue("hd_status_vaga", "CORRECAO_CARTA_PROPOSTA");
		} else if (decisao == "recusou_proposta") {
			hAPI.setCardValue("hd_status_vaga", "CANDIDATO_RECUSOU_PROPOSTA");
		} else if (decisao == "enviar_documentos") {
			hAPI.setCardValue("hd_status_vaga", "CARTA_PROPOSTA_ACEITA");
		}
	}
}

function validarPermissaoUsuario(processId, numState, userCode, colleagueId, numProces, nextState) {
    var atividadePermissao = normalizarAtividadeParaRegra(processId, numState);

    var c1 = DatasetFactory.createConstraint(
        "PROCESS_ID",
        processId,
        processId,
        ConstraintType.MUST
    );

    var c2 = DatasetFactory.createConstraint(
        "ATIVIDADE",
        atividadePermissao,
        atividadePermissao,
        ConstraintType.MUST
    );

    var c3 = DatasetFactory.createConstraint(
        "USER_CODE",
        userCode,
        userCode,
        ConstraintType.MUST
    );

    var c4 = DatasetFactory.createConstraint(
        "PROCESS_INSTANCE_ID",
        String(numProces || ""),
        String(numProces || ""),
        ConstraintType.MUST
    );

    log.info("[beforeTaskSave] Chamando ds_workflow_permission");
    log.info("[beforeTaskSave] PROCESS_ID=" + processId);
    log.info("[beforeTaskSave] ATIVIDADE=" + atividadePermissao + " (WKNumState=" + numState + ")");
    log.info("[beforeTaskSave] USER_CODE=" + userCode);
    log.info("[beforeTaskSave] PROCESS_INSTANCE_ID=" + numProces);

    var ds = DatasetFactory.getDataset(
        "ds_workflow_permission",
        null,
        [c1, c2, c3, c4],
        null
    );

    if (!ds || ds.rowsCount == 0) {
        throw "Não foi possível validar permissão do usuário. Dataset não retornou linhas.";
    }

    var canEdit = String(ds.getValue(0, "canEdit") || "false").toLowerCase().replace(/^\s+|\s+$/g, "");
    var canAct = String(ds.getValue(0, "canAct") || "false").toLowerCase().replace(/^\s+|\s+$/g, "");
    var message = String(ds.getValue(0, "message") || "");

    log.info("[beforeTaskSave] canEdit=" + canEdit);
    log.info("[beforeTaskSave] canAct=" + canAct);
    log.info("[beforeTaskSave] message=" + message);

    if (canEdit != "true") {
        throw (
            "Usuário sem permissão para salvar/atuar nesta atividade. " +
            message +
            " - userCode=" + userCode +
            " - colleagueId=" + colleagueId +
            " - WKUser=" + getValue("WKUser") +
            " - processId=" + processId +
            " - numProces=" + numProces +
            " - numState=" + numState +
            " - nextState=" + nextState
        );
    }
}

function validarCamposObrigatoriosPorRegra(processId, atividade) {
    var regras = consultarUiRules(processId, atividade);
    var requiredFields = splitCsv(regras.requiredFields);

    if (requiredFields.length == 0) {
        log.info("[beforeTaskSave] Nenhum requiredFields configurado para atividade " + atividade);
        return;
    }

    var faltantes = [];

    for (var i = 0; i < requiredFields.length; i++) {
        var field = String(requiredFields[i] || "");

        if (!field) continue;

        if (!isCampoPreenchido(field)) {
            faltantes.push(field);
        }
    }

    if (faltantes.length > 0) {
        throw (
            "Preencha os campos obrigatórios antes de enviar a solicitação: " +
            faltantes.join(", ")
        );
    }
}

function validarRegrasCondicionaisAberturaVagas(processId, atividade) {
    if (String(processId) != "wkf_app_abertura_vagas") {
        return;
    }

    atividade = String(atividade || "");

    var faltantes = [];

    var rdInfoProjeto = getCardValueSafe("rd_info_projeto");
    if (equalsAny(rdInfoProjeto, ["sim", "s", "true", "1"])) {
        if (!isCampoPreenchido("txt_projeto_alocacao")) {
            faltantes.push("txt_projeto_alocacao");
        }
    }

    var rdRegimeContrat = getCardValueSafe("rd_regime_contrat");
    if (equalsAny(rdRegimeContrat, ["temporario", "temporário", "prazo_determinado"])) {
        if (!isCampoPreenchido("txt_prazo_contrato")) {
            faltantes.push("txt_prazo_contrato");
        }
    }

    var rdHorario = getCardValueSafe("rd_horario");
    if (equalsAny(rdHorario, ["outro", "diferenciado"])) {
        if (!isCampoPreenchido("txt_horario_desc")) {
            faltantes.push("txt_horario_desc");
        }
    }

    var slRegimeTrab = getCardValueSafe("sl_regime_trab");
    if (equalsAny(slRegimeTrab, ["home_office", "hibrido", "híbrido", "remoto"])) {
        if (!isCampoPreenchido("txta_regime_trab")) {
            faltantes.push("txta_regime_trab");
        }

        if (!isCampoPreenchido("txta_just_regime")) {
            faltantes.push("txta_just_regime");
        }
    }

    var rdMotivoContrat = getCardValueSafe("rd_motivo_contrat");
    if (equalsAny(rdMotivoContrat, ["substituicao", "substituição"])) {
        if (!isCampoPreenchido("txt_prof_subst")) {
            faltantes.push("txt_prof_subst");
        }
    }

    var chkCondOutros = getCardValueSafe("chk_cond_outros");
    if (isCheckedValue(chkCondOutros)) {
        if (!isCampoPreenchido("txt_cond_vaga_just")) {
            faltantes.push("txt_cond_vaga_just");
        }
    }

    if (atividade == "120") {
        validarMinimoCompetenciasSelecionadas(70);
    }

    if (faltantes.length > 0) {
        throw (
            "Preencha os campos obrigatórios condicionais antes de enviar: " +
            faltantes.join(", ")
        );
    }
}

function validarMinimoCompetenciasSelecionadas(percentualMinimo) {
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
        var value = getCardValueSafe(competencias[i]);

        if (isCheckedValue(value)) {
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

function isMovimentoCriacaoViaWidget(processId, numState, nextState, numProces) {
    processId = String(processId || "");
    numState = String(numState || "");
    nextState = String(nextState || "");
    numProces = String(numProces || "");

    if (processId != "wkf_app_abertura_vagas") {
        return false;
    }

    if (
        numState == "113" &&
        (
            nextState == "5" ||
            nextState == "117"
        )
    ) {
        return true;
    }

    return false;
}

function isAtividadeInicialPadrao(numState) {
    numState = String(numState || "");

    return (
        !numState ||
        numState == "0" ||
        numState == "1" ||
        numState == "4"
    );
}

function normalizarAtividadeParaRegra(processId, atividade) {
    return String(atividade == null || atividade == undefined ? "" : atividade)
        .replace(".0", "")
        .replace(/^\s+|\s+$/g, "");
}

function isCampoPreenchido(field) {
    var value = getCardValueSafe(field);

    if (value == null || value == undefined) {
        return false;
    }

    value = String(value).replace(/^\s+|\s+$/g, "");

    return value != "";
}

function getCardValueSafe(field) {
    try {
        return String(hAPI.getCardValue(String(field)) || "");
    } catch (e) {
        return "";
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

function getDsValue(ds, row, col) {
    try {
        return ds.getValue(row, col);
    } catch (e) {
        return "";
    }
}