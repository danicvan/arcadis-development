function createDataset(fields, constraints, sortFields) {
    var ds = DatasetBuilder.newDataset();

    ds.addColumn("canView");
    ds.addColumn("canEdit");
    ds.addColumn("canAct");
    ds.addColumn("userCode");
    ds.addColumn("processId");
    ds.addColumn("atividade");
    ds.addColumn("rulesDataset");
    ds.addColumn("message");

    try {
        var processId = getConstraintValue(constraints, "PROCESS_ID");
        var atividade = getConstraintValue(constraints, "ATIVIDADE");
        var userCode = getConstraintValue(constraints, "USER_CODE");
        var processInstanceId = getConstraintValue(constraints, "PROCESS_INSTANCE_ID");

        if (!userCode) {
            userCode = String(getValue("WKUser") || "");
        }

        if (!processInstanceId) {
            processInstanceId = String(getValue("WKNumProces") || "");
        }

        var rulesDataset = "ds_workflow_rules";

        if (!processId) {
            throw "Constraint PROCESS_ID é obrigatória.";
        }

        atividade = normalizarAtividade(atividade);

        var podeEditar = usuarioPodeEditar(
            userCode,
            processId,
            atividade,
            rulesDataset,
            processInstanceId
        );

        ds.addRow([
            "true",
            podeEditar ? "true" : "false",
            podeEditar ? "true" : "false",
            userCode,
            processId,
            atividade,
            rulesDataset,
            podeEditar
                ? "Usuário pode editar/atuar."
                : "Usuário somente leitura. Nenhuma regra de grupo, papel ou usuário bateu com a atividade atual."
        ]);

    } catch (e) {
        ds.addRow([
            "true",
            "false",
            "false",
            String(getValue("WKUser") || ""),
            "",
            "",
            "",
            String(e)
        ]);
    }

    return ds;
}

function usuarioPodeEditar(userCode, processId, atividade, rulesDataset, processInstanceId) {
    log.info("[ds_workflow_permission] usuarioPodeEditar INÍCIO");
    log.info("[ds_workflow_permission] userCode=" + userCode);
    log.info("[ds_workflow_permission] processId=" + processId);
    log.info("[ds_workflow_permission] atividade=" + atividade);
    log.info("[ds_workflow_permission] processInstanceId=" + processInstanceId);
    log.info("[ds_workflow_permission] rulesDataset=" + rulesDataset);

    if (
        processInstanceId &&
        usuarioResponsavelTarefaProcesso(userCode, processInstanceId, atividade, processId)
    ) {
        log.info("[ds_workflow_permission] Permissão concedida por responsável da tarefa aberta.");
        return true;
    }

    var c1 = DatasetFactory.createConstraint(
        "PROCESS_ID",
        processId,
        processId,
        ConstraintType.MUST
    );

    var ds = DatasetFactory.getDataset(
        rulesDataset,
        null,
        [c1],
        null
    );

    if (!ds || ds.rowsCount == 0) {
        log.info("[ds_workflow_permission] Nenhuma regra encontrada no dataset " + rulesDataset);
        return false;
    }

    log.info("[ds_workflow_permission] Total de regras retornadas: " + ds.rowsCount);

    for (var i = 0; i < ds.rowsCount; i++) {
        var regraAtividade = normalizarAtividade(ds.getValue(i, "atividade"));
        var grupo = String(ds.getValue(i, "grupo") || "").trim();
        var papel = String(ds.getValue(i, "papel") || "").trim();
        var colleague = String(ds.getValue(i, "colleague") || "").trim();

        log.info(
            "[ds_workflow_permission] Regra #" + i +
            " atividade=" + regraAtividade +
            " grupo=" + grupo +
            " papel=" + papel +
            " colleague=" + colleague
        );

        if (!regraCompativelComAtividade(regraAtividade, atividade, processId)) {
            log.info("[ds_workflow_permission] Regra ignorada por atividade diferente.");
            continue;
        }

        log.info("[ds_workflow_permission] Regra compatível com a atividade atual.");

        if (colleague && equalsIgnoreCase(colleague, userCode)) {
            log.info("[ds_workflow_permission] Permissão concedida por colleague=" + colleague);
            return true;
        }

        if (grupo) {
            var estaNoGrupo = usuarioEstaNoGrupo(userCode, grupo);
            log.info(
                "[ds_workflow_permission] Verificando grupo=" + grupo +
                " resultado=" + estaNoGrupo
            );

            if (estaNoGrupo) {
                log.info("[ds_workflow_permission] Permissão concedida por grupo=" + grupo);
                return true;
            }
        }

        if (papel) {
            var temPapel = usuarioTemPapel(userCode, papel);
            log.info(
                "[ds_workflow_permission] Verificando papel=" + papel +
                " resultado=" + temPapel
            );

            if (temPapel) {
                log.info("[ds_workflow_permission] Permissão concedida por papel=" + papel);
                return true;
            }
        }
    }

    log.info("[ds_workflow_permission] Nenhuma regra concedeu permissão.");
    return false;
}

function regraCompativelComAtividade(regraAtividade, atividadeAtual, processId) {
    regraAtividade = normalizarAtividade(regraAtividade);
    atividadeAtual = normalizarAtividade(atividadeAtual);

    if (!regraAtividade || regraAtividade == "*") {
        return true;
    }

    if (regraAtividade == atividadeAtual) {
        return true;
    }

    var equivalentes = listarAtividadesEquivalentes(processId, atividadeAtual);

    for (var i = 0; i < equivalentes.length; i++) {
        if (regraAtividade == equivalentes[i]) {
            return true;
        }
    }

    return false;
}

function listarAtividadesEquivalentes(processId, atividade) {
    var lista = [];
    var vistos = {};
    var fila = [normalizarAtividade(atividade)];
    var aliases = getMapaAliasesAtividade(processId);

    while (fila.length > 0) {
        var atual = fila.shift();

        if (!atual || vistos[atual]) {
            continue;
        }

        vistos[atual] = true;
        lista.push(atual);

        if (aliases[atual] && !vistos[aliases[atual]]) {
            fila.push(aliases[atual]);
        }
    }

    return lista;
}

function getMapaAliasesAtividade(processId) {
    if (String(processId) != "wkf_app_abertura_vagas") {
        return {};
    }

    return {
        "7": "5",
        "21": "11",
        "28": "26",
        "32": "30",
        "42": "37",
        "52": "48",
        "62": "60",
        "117": "115"
    };
}

function usuarioResponsavelTarefaProcesso(userCode, processInstanceId, atividade, processId) {
    userCode = String(userCode || "").trim();
    processInstanceId = String(processInstanceId || "").trim();
    atividade = normalizarAtividade(atividade);

    if (!userCode || !processInstanceId) {
        return false;
    }

    var equivalentes = listarAtividadesEquivalentes(processId, atividade);
    var c1 = DatasetFactory.createConstraint(
        "processTaskPK.processInstanceId",
        processInstanceId,
        processInstanceId,
        ConstraintType.MUST
    );
    var c2 = DatasetFactory.createConstraint(
        "processTaskPK.colleagueId",
        userCode,
        userCode,
        ConstraintType.MUST
    );
    var c3 = DatasetFactory.createConstraint(
        "active",
        true,
        true,
        ConstraintType.MUST
    );

    var ds = DatasetFactory.getDataset("processTask", null, [c1, c2, c3], null);

    if (!ds || ds.rowsCount == 0) {
        log.info("[ds_workflow_permission] Nenhuma tarefa ativa para o usuário na solicitação " + processInstanceId);
        return false;
    }

    for (var i = 0; i < ds.rowsCount; i++) {
        var state = normalizarAtividade(ds.getValue(i, "stateSequence"));

        for (var j = 0; j < equivalentes.length; j++) {
            if (state == equivalentes[j]) {
                log.info(
                    "[ds_workflow_permission] Tarefa ativa encontrada stateSequence=" +
                    state +
                    " para atividade=" + atividade
                );
                return true;
            }
        }
    }

    log.info("[ds_workflow_permission] Usuário tem tarefa aberta, mas em atividade diferente da atual.");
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

function normalizarAtividade(atividade) {
    return String(atividade == null || atividade == undefined ? "" : atividade)
        .replace(/\.0+$/, "")
        .replace(/^\s+|\s+$/g, "");
}

function getConstraintValue(constraints, field) {
    if (!constraints) {
        return "";
    }

    for (var i = 0; i < constraints.length; i++) {
        if (String(constraints[i].fieldName).toUpperCase() == String(field).toUpperCase()) {
            return String(constraints[i].initialValue || "");
        }
    }

    return "";
}

function equalsIgnoreCase(a, b) {
    return String(a || "").toLowerCase() == String(b || "").toLowerCase();
}
