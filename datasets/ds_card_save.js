function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("ok");
    dataset.addColumn("message");
    dataset.addColumn("userCode");

    try {
        var documentId = getConstraintValue(constraints, "documentId");
        var payloadText = getConstraintValue(constraints, "payload");

        if (!documentId) throw "Informe a constraint documentId.";
        if (!payloadText) throw "Informe a constraint payload.";

        var userCode = String(getValue("WKUser") || "");

        if (!userCode) {
            throw "Não foi possível identificar o usuário logado.";
        }

        var dadosProcesso = buscarDadosProcessoPorDocumentId(documentId);

        var processId = dadosProcesso.processId;
        var atividade = dadosProcesso.atividade;

        if (!processId) throw "Não foi possível identificar o processo do card.";
        if (!atividade) throw "Não foi possível identificar a atividade atual.";

        var podeEditar = usuarioPodeEditar(userCode, processId, atividade);

        if (!podeEditar) {
            throw "Usuário " + userCode + " não possui permissão para editar este card na atividade " + atividade + ".";
        }

        var payload = JSON.parse(payloadText);
        var cardData = [];

        for (var field in payload) {
            if (!payload.hasOwnProperty(field)) continue;

            // proteção extra: não deixa usuário alterar campos técnicos sensíveis
            if (field == "hd_aprovador_atual" || field == "hd_grupo_atual") {
                continue;
            }

            cardData.push({
                field: field,
                value: String(payload[field] == null ? "" : payload[field])
            });
        }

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

        if (!result || result.indexOf("error") >= 0) {
            throw result || "Retorno vazio ao atualizar card.";
        }

        dataset.addRow(["true", "ok", userCode]);

    } catch (e) {
        dataset.addRow(["false", String(e), String(getValue("WKUser") || "")]);
    }

    return dataset;
}

function buscarDadosProcessoPorDocumentId(documentId) {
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

    retorno.processInstanceId = String(getDsValue(ds, 0, "processInstanceId") || getDsValue(ds, 0, "numeroProcesso") || "");
    retorno.atividade = String(getDsValue(ds, 0, "state") || getDsValue(ds, 0, "atividade") || "");
    retorno.processId = String(getDsValue(ds, 0, "processId") || "wkf_app_abertura_vagas");

    return retorno;
}

function usuarioPodeEditar(userCode, processId, atividade) {
    var ds = DatasetFactory.getDataset("ds_wdg_abertura_vagas_regras", null, null, null);

    if (!ds || ds.rowsCount == 0) {
        throw "Dataset de regras não retornou dados.";
    }

    for (var i = 0; i < ds.rowsCount; i++) {
        var regraProcessId = String(getDsValue(ds, i, "processId") || "");
        var regraAtividade = String(getDsValue(ds, i, "atividade") || "");
        var grupo = String(getDsValue(ds, i, "grupo") || "");
        var papel = String(getDsValue(ds, i, "papel") || "");

        if (regraProcessId != processId) continue;

        if (regraAtividade != "*" && regraAtividade != String(atividade)) {
            continue;
        }

        if (grupo && usuarioEstaNoGrupo(userCode, grupo)) {
            return true;
        }

        if (papel && usuarioTemPapel(userCode, papel)) {
            return true;
        }
    }

    return false;
}

function usuarioEstaNoGrupo(userCode, groupId) {
    var c1 = DatasetFactory.createConstraint(
        "colleagueGroupPK.colleagueId",
        userCode,
        userCode,
        ConstraintType.MUST
    );

    var c2 = DatasetFactory.createConstraint(
        "colleagueGroupPK.groupId",
        groupId,
        groupId,
        ConstraintType.MUST
    );

    var ds = DatasetFactory.getDataset("colleagueGroup", null, [c1, c2], null);

    return ds && ds.rowsCount > 0;
}

function usuarioTemPapel(userCode, roleId) {
    var c1 = DatasetFactory.createConstraint(
        "workflowColleagueRolePK.colleagueId",
        userCode,
        userCode,
        ConstraintType.MUST
    );

    var c2 = DatasetFactory.createConstraint(
        "workflowColleagueRolePK.roleId",
        roleId,
        roleId,
        ConstraintType.MUST
    );

    var ds = DatasetFactory.getDataset("workflowColleagueRole", null, [c1, c2], null);

    return ds && ds.rowsCount > 0;
}

function getConstraintValue(constraints, field) {
    if (!constraints) return "";

    for (var i = 0; i < constraints.length; i++) {
        if (constraints[i].fieldName == field) {
            return constraints[i].initialValue;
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