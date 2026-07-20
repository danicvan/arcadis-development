function createDataset(fields, constraints, sortFields) {
    var execId =
        "EXEC-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    var DEBUG_ROWS = [];
    function safeToString(obj) {
        try {
            if (obj == null || obj == undefined) return String(obj);
            if (typeof obj == "string") return obj;
            return JSONUtil.toJSON(obj);
        } catch (e) {
            try {
                return String(JSONUtil.toJSON(obj));
            } catch (_) {
                try {
                    return String(obj);
                } catch (__){
                    return "[unstringifiable]";
                }
            }
        }
    }
    function dbg(msg, obj) {
        try {
            var line = execId + " " + msg;
            if (obj != undefined) line += " | " + safeToString(obj);
            DEBUG_ROWS.push(line);
            try { log.info(line); } catch (_) {}
        } catch (e) {
            try { log.error(execId + " dbg falhou: " + e); } catch (_) {}
        }
    }
    function flushDebug(dataset) {
        for (var i = 0; i < DEBUG_ROWS.length; i++) {
            dataset.addRow(["DEBUG", DEBUG_ROWS[i]]);
        }
    }

    dbg("Iniciando dataset DTS_MOVIMENTA_APROVACOES_EXT...");

    var dataset = DatasetBuilder.newDataset();
    dataset.addColumn("STATUSMOV");
    dataset.addColumn("MENSAGEM");

    try {
        dbg("[1] Entrando no try...");

        var processId;
        var atividadeAtual;
        var cardId;
        var statusMov;
        var usuarioMatricula;
        var nextUser;
        var jpCampos = "";
        var datasetid;
        var parSolicitacao;
        var comentarios;
        

        dbg("[2] Lendo constraints...");
        if (constraints != null) {
            for (var i = 0; i < constraints.length; i++) {
                dbg("Constraint[" + i + "]", {
                    fieldName: constraints[i].fieldName,
                    initialValue: constraints[i].initialValue
                });

                var campo = String(constraints[i].fieldName || "").toUpperCase();
                var valor = constraints[i].initialValue;

                if (campo == "PROCESS_ID") processId = valor;
                if (campo == "ATIVIDADE_ATUAL") atividadeAtual = valor;
                if (campo == "DOCUMENTID") cardId = valor;
                if (campo == "DATASETID") datasetid = valor;
                if (campo == "STATUSMOV") statusMov = valor;
                if (campo == "MATUSER") usuarioMatricula = valor;
                if (campo == "NEXTUSER") nextUser = valor;
                if (campo == "MOVSOL") parSolicitacao = valor;
                if (campo == "COMMENTS") comentarios = valor;
                if (campo == "ALTERACAMPOS") jpCampos = valor;
            }
        }

        dbg("[2.1] Valores lidos", {
            processId: processId,
            atividadeAtual: atividadeAtual,
            cardId: cardId,
            datasetid: datasetid,
            statusMov: statusMov,
            usuarioMatricula: usuarioMatricula,
            nextUser: nextUser,
            parSolicitacao: parSolicitacao,
            comentarios: comentarios,
            jpCampos: jpCampos
        });

        dbg("[3] Buscando documento...");
        var dsMovimentar = getDocumento(cardId, datasetid, execId, dbg);
        dbg("[3.1] Documento encontrado rowsCount=" + dsMovimentar.rowsCount);

        var campos = [];
        dbg("[4] Parseando JSON de ALTERACAMPOS...");
        var rawAlter =
            jpCampos == null || jpCampos == undefined
                ? "{}"
                : String(jpCampos).trim();
        if (!rawAlter) rawAlter = "{}";

        var jpObj = {};
        try {
            jpObj = JSON.parse(rawAlter);
        } catch (e) {
            dbg("ERRO parse ALTERACAMPOS: " + e, rawAlter);
            jpObj = {};
        }

        if (jpObj && jpObj.CAMPOS && typeof jpObj.CAMPOS == "object") {
            var aCampos = Object.keys(jpObj.CAMPOS);
            for (var x = 0; x < aCampos.length; x++) {
                var nomeCampo = aCampos[x];
                var valorCampo = jpObj.CAMPOS[nomeCampo];
                dbg("Alterar campo", { nomeCampo: nomeCampo, valorCampo: valorCampo });
                campos.push([
                    String(nomeCampo),
                    valorCampo != null ? String(valorCampo) : ""
                ]);
            }
        } else {
            dbg("Nenhum campo para alterar em ALTERACAMPOS.");
        }

        if (campos.length > 0) {
            dbg("[5] Chamando alterarCampos... qtd=" + campos.length);
            alterarCampos(campos, cardId, execId, dbg);
            dbg("[5.1] Campos alterados com sucesso");
        }

        dbg("[6] Obtendo solicitação...");
        var solicitacao = getSolicitacao(cardId, execId, dbg);
        dbg("Solicitação ID=" + solicitacao);

        dbg("[7] Buscando cardData...");
        var cardData = getInstanceCardData(usuarioMatricula, solicitacao, execId, dbg);

        var threadSeq = getThreadSequence(solicitacao, execId, dbg);
        dbg("[THREAD] threadSeq=" + threadSeq);

        var choosedState = resolverMovSolManual(parSolicitacao, execId, dbg);

        if (choosedState != null) {
            dbg("[NEXT] MOVSOL veio preenchido. Pulando getAvailableStates.", {
                parSolicitacao: parSolicitacao,
                choosedState: choosedState
            });
        } else {
            dbg("[8] MOVSOL vazio. Buscando atividades (available states)...");
            var atividades = getAvailableStates(processId || "", solicitacao, execId, threadSeq, dbg);
            dbg("[8.1] available states count=" + (atividades ? atividades.length : 0));

            choosedState = resolverProximaAtividade(
                "",
                atividades,
                atividadeAtual,
                execId,
                dbg
            );
        }

        dbg("[NEXT] choosedState resolvido=" + choosedState);

        dbg("[9.1] Criando colleagueIds...");
        var colleagueIds = getColleagueIds([usuarioMatricula], execId, dbg);

        dbg("[9.2] Criando colleagueIdsDest...");
        var destinos = [];

        if (nextUser && String(nextUser).trim() != "") {
            destinos.push(String(nextUser).trim());
        }

        var colleagueIdsDest = getColleagueIds(destinos, execId, dbg);

        var appointments = getAppointments(execId, dbg);
        var attachments = getAttachments(execId, dbg);

        dbg("[10] Chamando takeProcessTask...");
        var assumeTarefa = takeProcessTask(
            solicitacao,
            choosedState,
            usuarioMatricula,
            execId,
            threadSeq,
            dbg
        );

        dbg("[11] Chamando saveAndSendTask...");
        var retSave = saveAndSendTask(
            solicitacao,
            choosedState,
            colleagueIdsDest,
            comentarios || "",
            usuarioMatricula,
            attachments,
            cardData,
            appointments,
            execId,
            threadSeq,
            dbg
        );

        dataset.addRow(["OK", "A solicitação " + solicitacao + " foi movimentada!"]);
        flushDebug(dataset);
    } catch (e) {
        var msg = (e && e.message) ? e.message : String(e);
        try {
            dbg("### ERRO no dataset: " + msg);
            if (e && e.lineNumber) dbg("Linha: " + e.lineNumber);
            if (e && e.stack) dbg("Stack: " + e.stack);
        } catch (_) {}

        dataset.addRow(["FALHA", msg]);
        flushDebug(dataset);
    }

    dbg("==== FIM do Dataset Movimentar Processo ====");
    return dataset;
}

function getConstraintValue(constraints, name, def) {
    if (!constraints) return def;
    for (var i = 0; i < constraints.length; i++) {
        if (constraints[i].fieldName == name) {
            var v = constraints[i].initialValue;
            return v == null || v == undefined ? def : v;
        }
    }
    return def;
}

function safeParseJSON(maybeJson, fallback) {
    try {
        if (maybeJson == null || maybeJson == undefined) return fallback;
        if (typeof maybeJson == "object") return maybeJson;
        var s = String(maybeJson).trim();
        if (!s) return fallback;
        return JSON.parse(s);
    } catch (e) {
        try { log.error("Falha ao parsear JSON: " + e); } catch (_) { }
        return fallback;
    }
}

function getECMWorkflowEngineService(execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] getECMWorkflowEngineService - INÍCIO");
    try {
        var service = ServiceManager.getService("ECMWorkflowEngineService");
        var serviceBean = service.getBean();
        var ecmWorkflowEngineServiceService = serviceBean.instantiate(
            "com.totvs.technology.ecm.workflow.ws.ECMWorkflowEngineServiceService"
        );
        var ecmWorkflowEngineService =
            ecmWorkflowEngineServiceService.getWorkflowEngineServicePort();
        if (dbg) dbg("[FUNÇÃO] getECMWorkflowEngineService - FIM: " + ecmWorkflowEngineServiceService + " - " + ecmWorkflowEngineService);
        return { bean: serviceBean, workflowService: ecmWorkflowEngineService };
    } catch (e) {
        if (dbg) dbg("[ERRO] getECMWorkflowEngineService: " + (e.message || e));
        throw e;
    }
}

function getAvailableStates(processId, processInstanceId, execId, threadSeq, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] getAvailableStates - INÍCIO", {
        processId: processId,
        processInstanceId: processInstanceId,
        threadSeq: threadSeq
    });
    try {
        var service = getECMWorkflowEngineService(execId, dbg);
        var infoWs = buscaInfo(execId, dbg);
        var atividades = service.workflowService.getAvailableStates(
            infoWs.WS_USER,
            infoWs.WS_PASSWORD,
            infoWs.WS_COMPANY,
            processId,
            processInstanceId,
            threadSeq || 0
        );
        if (dbg) dbg("[FUNÇÃO] getAvailableStates - FIM");
        return atividades.getItem().toArray();
    } catch (e) {
        if (dbg) dbg("[ERRO] getAvailableStates: " + (e.message || e));
        throw e;
    }
}

function getInstanceCardData(userId, processInstanceId, execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] getInstanceCardData - INÍCIO", {
        userId: userId,
        processInstanceId: processInstanceId
    });
    try {
        var service = getECMWorkflowEngineService(execId, dbg);
        var infoWs = buscaInfo(execId, dbg);
        var resp = service.workflowService.getInstanceCardData(
            infoWs.WS_USER,
            infoWs.WS_PASSWORD,
            infoWs.WS_COMPANY,
            userId,
            processInstanceId
        );
        if (dbg) dbg("[FUNÇÃO] getInstanceCardData - FIM");
        return resp;
    } catch (e) {
        if (dbg) dbg("[ERRO] getInstanceCardData: " + (e.message || e));
        throw e;
    }
}

function takeProcessTask(processInstanceId, choosedState, userId, execId, threadSeq, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] takeProcessTask - INÍCIO", {
        processInstanceId: processInstanceId,
        choosedState: choosedState,
        userId: userId,
        threadSeq: threadSeq
    });
    try {
        var service = getECMWorkflowEngineService(execId, dbg);
        var infoWs = buscaInfo(execId, dbg);
        var resp = service.workflowService.takeProcessTask(
            infoWs.WS_USER,
            infoWs.WS_PASSWORD,
            infoWs.WS_COMPANY,
            userId,
            processInstanceId,
            threadSeq || 0
        );
        if (dbg) dbg("[FUNÇÃO] takeProcessTask - FIM");
        return resp;
    } catch (e) {
        if (dbg) dbg("[ERRO] takeProcessTask: " + (e.message || e));
        throw e;
    }
}

function saveAndSendTask(
    processInstanceId,
    choosedState,
    colleagueIds,
    comments,
    userId,
    attachments,
    cardData,
    appointment,
    execId,
    threadSeq,
    dbg
) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] saveAndSendTask - INÍCIO", {
        processInstanceId: processInstanceId,
        choosedState: choosedState,
        userId: userId,
        threadSeq: threadSeq
    });
    try {
        var service = getECMWorkflowEngineService(execId, dbg);
        var infoWs = buscaInfo(execId, dbg);
        var resp = service.workflowService.saveAndSendTask(
            infoWs.WS_USER,
            infoWs.WS_PASSWORD,
            infoWs.WS_COMPANY,
            processInstanceId,
            choosedState,
            colleagueIds,
            comments,
            userId,
            true,
            attachments,
            cardData,
            appointment,
            false,
            threadSeq || 0
        );
        if (dbg) dbg("[FUNÇÃO] saveAndSendTask - FIM");
        return resp;
    } catch (e) {
        if (dbg) dbg("[ERRO] saveAndSendTask: " + (e.message || e));
        throw e;
    }
}

function getColleagueIds(colleagueIds, execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] getColleagueIds - INÍCIO", colleagueIds);
    try {
        var service = getECMWorkflowEngineService(execId, dbg);
        var objColleagueIds = service.bean.instantiate(
            "net.java.dev.jaxb.array.StringArray"
        );
        for (var x = 0; x < colleagueIds.length; x++) {
            objColleagueIds.getItem().add(colleagueIds[x]);
        }
        if (dbg) dbg("[FUNÇÃO] getColleagueIds - FIM");
        return objColleagueIds;
    } catch (e) {
        if (dbg) dbg("[ERRO] getColleagueIds: " + (e.message || e));
        throw e;
    }
}

function getAppointments(execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] getAppointments - INÍCIO");
    try {
        var service = getECMWorkflowEngineService(execId, dbg);
        var appointments = service.bean.instantiate(
            "com.totvs.technology.ecm.workflow.ws.ProcessTaskAppointmentDtoArray"
        );
        if (dbg) dbg("[FUNÇÃO] getAppointments - FIM");
        return appointments;
    } catch (e) {
        if (dbg) dbg("[ERRO] getAppointments: " + (e.message || e));
        throw e;
    }
}

function getAttachments(execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] getAttachments - INÍCIO");
    try {
        var service = getECMWorkflowEngineService(execId, dbg);
        var attachments = service.bean.instantiate(
            "com.totvs.technology.ecm.workflow.ws.ProcessAttachmentDtoArray"
        );
        if (dbg) dbg("[FUNÇÃO] getAttachments - FIM");
        return attachments;
    } catch (e) {
        if (dbg) dbg("[ERRO] getAttachments: " + (e.message || e));
        throw e;
    }
}

function getECMCardService(execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] getECMCardService - INÍCIO");
    try {
        var service = ServiceManager.getService("ECMCardService");
        var serviceBean = service.getBean();
        var ecmCardServiceService = serviceBean.instantiate(
            "com.totvs.technology.ecm.dm.ws.ECMCardServiceService"
        );
        var ecmCardService = ecmCardServiceService.getCardServicePort();
        if (dbg) dbg("[FUNÇÃO] getECMCardService - FIM");
        return { bean: serviceBean, cardService: ecmCardService };
    } catch (e) {
        if (dbg) dbg("[ERRO] getECMCardService: " + (e.message || e));
        throw e;
    }
}

function alterarCampos(campos, cardId, execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] alterarCampos - INÍCIO", { cardId: cardId, campos: campos });
    try {
        var service = getECMCardService(execId, dbg);
        var cardFieldArray = service.bean.instantiate(
            "com.totvs.technology.ecm.dm.ws.CardFieldDtoArray"
        );

        for (var i = 0; i < campos.length; i++) {
            var cardField = service.bean.instantiate(
                "com.totvs.technology.ecm.dm.ws.CardFieldDto"
            );
            cardField.setField(campos[i][0].toString());
            cardField.setValue(campos[i][1].toString());
            cardFieldArray.getItem().add(cardField);
        }

        var infoWs = buscaInfo(execId, dbg);
        var resp = service.cardService.updateCardData(
            infoWs.WS_COMPANY,
            infoWs.WS_USER,
            infoWs.WS_PASSWORD,
            cardId,
            cardFieldArray
        );
        if (dbg) dbg("[FUNÇÃO] alterarCampos - FIM");
        return resp;
    } catch (e) {
        if (dbg) dbg("[ERRO] alterarCampos: " + (e.message || e));
        throw e;
    }
}

function getSolicitacao(cardId, execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] getSolicitacao - INÍCIO", { cardId: cardId });
    try {
        var constraints = [];
        constraints.push(
            DatasetFactory.createConstraint(
                "cardDocumentId",
                cardId,
                cardId,
                ConstraintType.MUST
            )
        );
        var dsWorkflowProcess = DatasetFactory.getDataset(
            "workflowProcess",
            null,
            constraints,
            null
        );

        if (dsWorkflowProcess.rowsCount <= 0) {
            throw new java.lang.Exception("Solicitação não foi encontrada");
        }
        if (dbg) dbg("[FUNÇÃO] getSolicitacao - FIM");
        return dsWorkflowProcess.getValue(0, "workflowProcessPK.processInstanceId");
    } catch (e) {
        if (dbg) dbg("[ERRO] getSolicitacao: " + (e.message || e));
        throw e;
    }
}

function getDocumento(cardId, datasetid, execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (dbg) dbg("[FUNÇÃO] getDocumento - INÍCIO", { cardId: cardId, datasetid: datasetid });
    try {
        if (!cardId) {
            throw new java.lang.Exception("Por favor, informar o numero do documento!");
        }
        if (!datasetid) {
            throw new java.lang.Exception("Por favor, informar o DATASETID do formulário!");
        }

        var constraints = [];
        constraints.push(
            DatasetFactory.createConstraint(
                "documentid",
                cardId,
                cardId,
                ConstraintType.MUST
            )
        );

        var dsMovimentar = DatasetFactory.getDataset(
            datasetid,
            null,
            constraints,
            null
        );

        if (dsMovimentar.rowsCount <= 0) {
            throw new java.lang.Exception("Documento não foi encontrado");
        }
        if (dbg) dbg("[FUNÇÃO] getDocumento - FIM");
        return dsMovimentar;
    } catch (e) {
        if (dbg) dbg("[ERRO] getDocumento: " + (e.message || e));
        throw e;
    }
}

function buscaInfo(execId, dbg, env) {
    execId = execId || "EXEC-UNK";
    env = String(env || "HML").toUpperCase();

    var constraints = [
        DatasetFactory.createConstraint(
            "ENV",
            env,
            env,
            ConstraintType.MUST
        )
    ];

    var ds = DatasetFactory.getDataset(
        "ds_connector",
        null,
        constraints,
        null
    );

    if (!ds || ds.rowsCount == 0) {
        throw "[" + execId + "] Dataset ds_connector não retornou dados para ENV=" + env;
    }

    var info = {
        WS_USER: String(ds.getValue(0, "FLUIG_USER") || ""),
        WS_PASSWORD: String(ds.getValue(0, "FLUIG_PASSWORD") || ""),
        WS_COMPANY: "01"
    };

    if (!info.WS_USER) {
        throw "[" + execId + "] FLUIG_USER não encontrado no ds_connector.";
    }

    if (!info.WS_PASSWORD) {
        throw "[" + execId + "] FLUIG_PASSWORD não encontrado no ds_connector.";
    }

    if (dbg) {
        dbg("[FUNÇÃO] buscaInfo - retorno via ds_connector sem expor senha", {
            ENV: env,
            WS_USER: info.WS_USER,
            WS_COMPANY: info.WS_COMPANY
        });
    }

    return info;
}

function firstKey(row, candidates) {
    if (!row) return null;
    for (var i = 0; i < candidates.length; i++) {
        if (row.hasOwnProperty(candidates[i])) return candidates[i];
    }
    return null;
}

function getActiveTaskMovement(processInstanceId, execId, dbg) {
    execId = execId || "EXEC-UNK";
    var c1 = DatasetFactory.createConstraint(
        "processTaskPK.processInstanceId",
        String(processInstanceId),
        String(processInstanceId),
        ConstraintType.MUST
    );
    var c2 = DatasetFactory.createConstraint(
        "active",
        "true",
        "true",
        ConstraintType.MUST
    );

    var ds = DatasetFactory.getDataset(
        "processTask",
        null,
        [c1, c2],
        ["processTaskPK.movementSequence;desc"]
    );
    if (dbg) dbg("[THREAD] processTask(active) rows=" + (ds ? ds.rowsCount : 0));

    if (!ds || !ds.values || ds.values.length == 0) {
        ds = DatasetFactory.getDataset(
            "processTask",
            null,
            [c1],
            ["processTaskPK.movementSequence;desc"]
        );
        if (dbg) dbg("[THREAD] processTask(all) rows=" + (ds ? ds.rowsCount : 0));
        if (!ds || !ds.values || ds.values.length == 0) return null;
    }

    var row = ds.values[0];
    var mvKey = firstKey(row, ["processTaskPK.movementSequence"]);
    return mvKey ? parseInt(row[mvKey], 10) : null;
}

function getThreadFromHistory(processInstanceId, movementSequence, execId, dbg) {
    execId = execId || "EXEC-UNK";
    if (movementSequence == null) return 0;

    var c1 = DatasetFactory.createConstraint(
        "processHistoryPK.processInstanceId",
        String(processInstanceId),
        String(processInstanceId),
        ConstraintType.MUST
    );
    var c2 = DatasetFactory.createConstraint(
        "processHistoryPK.movementSequence",
        String(movementSequence),
        String(movementSequence),
        ConstraintType.MUST
    );
    var ds = DatasetFactory.getDataset("processHistory", null, [c1, c2], null);

    if (dbg) dbg("[THREAD] processHistory rows=" + (ds ? ds.rowsCount : 0));
    if (!ds || !ds.values || ds.values.length == 0) return 0;

    var row = ds.values[0];
    var threadKey = firstKey(row, ["threadSequence"]);
    var threadSeq = threadKey ? parseInt(row[threadKey], 10) : 0;

    if (dbg) dbg("[THREAD] threadSeq=" + threadSeq);
    return isNaN(threadSeq) ? 0 : threadSeq;
}

function getThreadSequence(processInstanceId, execId, dbg) {
    var mv = getActiveTaskMovement(processInstanceId, execId, dbg);
    return getThreadFromHistory(processInstanceId, mv, execId, dbg);
}

function isBlankValue(v) {
    return v == null || v == undefined || String(v).trim() == "";
}

function tryMethod(obj, methodName) {
    try {
        if (obj && typeof obj[methodName] == "function") {
            return obj[methodName]();
        }
    } catch (e) {}
    return null;
}

function tryProp(obj, propName) {
    try {
        if (obj && obj[propName] != null && obj[propName] != undefined) {
            return obj[propName];
        }
    } catch (e) {}
    return null;
}

function toIntSafe(v) {
    if (v == null || v == undefined) return null;

    var n = parseInt(String(v).replace(".0", ""), 10);

    if (isNaN(n)) return null;

    return n;
}

function getAvailableStateSequence(item, execId, dbg) {
    var v = null;

    v = toIntSafe(item);
    if (v != null) {
        if (dbg) dbg("[NEXT] sequence por valor direto", { raw: String(item), sequence: v });
        return v;
    }

    var methods = [
        "getSequence",
        "getSeq",
        "getStateSequence",
        "getState",
        "getStateId",
        "getActivityId",
        "getProcessStateSequence"
    ];

    for (var i = 0; i < methods.length; i++) {
        v = tryMethod(item, methods[i]);

        if (toIntSafe(v) != null) {
            return toIntSafe(v);
        }
    }

    try {
        var s = String(item || "");

        // Caso venha texto tipo "sequence=7"
        var direto = toIntSafe(s);
        if (direto != null) return direto;

        var patterns = [
            /sequence\s*=\s*([0-9]+)/i,
            /seq\s*=\s*([0-9]+)/i,
            /stateSequence\s*=\s*([0-9]+)/i,
            /state\s*=\s*([0-9]+)/i,
            /stateId\s*=\s*([0-9]+)/i,
            /activityId\s*=\s*([0-9]+)/i,
            /processStateSequence\s*=\s*([0-9]+)/i
        ];

        for (var r = 0; r < patterns.length; r++) {
            var match = s.match(patterns[r]);

            if (match && match[1]) {
                return toIntSafe(match[1]);
            }
        }
    } catch (e2) {
        if (dbg) dbg("[NEXT][RAW STRING ERRO]", e2);
    }

    return null;
}

function getAvailableStateDescription(item) {
    var v = null;

    v = tryMethod(item, "getStateName");
    if (!isBlankValue(v)) return String(v);

    v = tryMethod(item, "getStateDescription");
    if (!isBlankValue(v)) return String(v);

    v = tryMethod(item, "getDescription");
    if (!isBlankValue(v)) return String(v);

    v = tryMethod(item, "getName");
    if (!isBlankValue(v)) return String(v);

    v = tryProp(item, "stateName");
    if (!isBlankValue(v)) return String(v);

    v = tryProp(item, "stateDescription");
    if (!isBlankValue(v)) return String(v);

    return "";
}

function resolverProximaAtividade(parSolicitacao, atividades, atividadeAtual, execId, dbg) {
    var movsol = String(parSolicitacao || "").trim();

    if (movsol && movsol != "0" && movsol.toUpperCase() != "AUTO") {
        var manual = parseInt(movsol.replace(".0", ""), 10);

        if (isNaN(manual) || manual <= 0) {
            throw "[" + execId + "] MOVSOL inválido: " + movsol;
        }

        if (dbg) dbg("[NEXT] Usando MOVSOL informado manualmente: " + manual);

        return manual;
    }

    if (!atividades || atividades.length == 0) {
        throw "[" + execId + "] Nenhuma próxima atividade disponível para esta solicitação.";
    }

    var atual = toIntSafe(atividadeAtual);

    if (dbg) {
        dbg("[NEXT] atividadeAtual para ignorar", {
            atividadeAtual: atividadeAtual,
            atualInt: atual
        });
    }

    var candidatos = [];
    var vistos = {};

    for (var i = 0; i < atividades.length; i++) {
        var item = atividades[i];
        var seq = getAvailableStateSequence(item, execId, dbg);
        var desc = getAvailableStateDescription(item);

        if (dbg) {
            dbg("[NEXT] Atividade disponível bruta", {
                index: i,
                sequence: seq,
                description: desc,
                raw: String(item)
            });
        }

        if (seq == null || seq <= 0) {
            continue;
        }

        if (atual != null && seq == atual) {
            if (dbg) dbg("[NEXT] Ignorando atividade atual retornada pelo Fluig: " + seq);
            continue;
        }

        if (!vistos[String(seq)]) {
            vistos[String(seq)] = true;

            candidatos.push({
                sequence: seq,
                description: desc || ""
            });
        }
    }

    if (candidatos.length == 1) {
        if (dbg) {
            dbg("[NEXT] Próxima atividade resolvida automaticamente", candidatos[0]);
        }

        return candidatos[0].sequence;
    }

    if (candidatos.length == 0) {
        throw "[" + execId + "] Nenhuma próxima atividade válida após ignorar a atividade atual. " +
            "Atividade atual=" + atividadeAtual + ".";
    }

    var lista = [];

    for (var j = 0; j < candidatos.length; j++) {
        lista.push(
            candidatos[j].sequence +
            (candidatos[j].description ? " - " + candidatos[j].description : "")
        );
    }

    throw "[" + execId + "] Existe mais de uma próxima atividade disponível. " +
        "Não é seguro escolher automaticamente. Disponíveis: " + lista.join(", ") +
        ". Envie MOVSOL ou crie uma regra para escolher o destino.";
}

function resolverMovSolManual(parSolicitacao, execId, dbg) {
    var movsol = String(parSolicitacao || "").trim();

    if (!movsol || movsol == "0" || movsol.toUpperCase() == "AUTO") {
        return null;
    }

    var manual = parseInt(movsol.replace(".0", ""), 10);

    if (isNaN(manual) || manual <= 0) {
        throw "[" + execId + "] MOVSOL inválido: " + movsol;
    }

    if (dbg) {
        dbg("[NEXT] Usando MOVSOL informado manualmente: " + manual);
    }

    return manual;
}

function onMobileSync(user) { }
function defineStructure() { }
function onSync(lastSyncDate) { }