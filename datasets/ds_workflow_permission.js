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
        
        if (!userCode) {
            userCode = String(getValue("WKUser") || "");
        }

        var rulesDataset = "ds_workflow_rules";

        if (!processId) {
            throw "Constraint PROCESS_ID é obrigatória.";
        }

        if (!atividade) {
            atividade = "";
        }

        var podeEditar = usuarioPodeEditar(
            userCode,
            processId,
            atividade,
            rulesDataset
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

function usuarioPodeEditar(userCode, processId, atividade, rulesDataset) {
    log.info("[ds_workflow_permission] usuarioPodeEditar INÍCIO");
    log.info("[ds_workflow_permission] userCode=" + userCode);
    log.info("[ds_workflow_permission] processId=" + processId);
    log.info("[ds_workflow_permission] atividade=" + atividade);
    log.info("[ds_workflow_permission] rulesDataset=" + rulesDataset);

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
        var regraAtividade = String(ds.getValue(i, "atividade") || "").trim();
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

        if (
            regraAtividade != "" &&
            regraAtividade != "*" &&
            regraAtividade != String(atividade)
        ) {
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