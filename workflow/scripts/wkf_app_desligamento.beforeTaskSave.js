function beforeTaskSave(colleagueId, nextSequenceId, userList) {
    log.info("[beforeTaskSave] Entrou no beforeTaskSave...");

    var numState = getValue("WKNumState");

    log.info("[beforeTaskSave] Atividade atual: " + numState);
    log.info("[beforeTaskSave] Próxima atividade: " + nextSequenceId);

    if (numState == 37) {
        validateAttachments();
    }

    if (nextSequenceId == 51) {
        attachGeneratedDocuments();
    }

    log.info("[beforeTaskSave] Saindo do beforeTaskSave...");
}

function validateAttachments() {
    log.info("[validateAttachments] Validando anexos...");

    var tipoDesligamento = hAPI.getCardValue("sl_tipo_desligamento_final");
    var possuiEstabilidade = hAPI.getCardValue("hd_possui_estabilidade");

    var attachments = hAPI.listAttachments();
    var totalAnexos = attachments.size();

    log.info("[validateAttachments] Tipo desligamento final: " + tipoDesligamento);
    log.info("[validateAttachments] Possui estabilidade: " + possuiEstabilidade);
    log.info("[validateAttachments] Número de anexos: " + totalAnexos);

    if (possuiEstabilidade == "sim" && tipoDesligamento == "pedido_demissao") {
        if (totalAnexos < 2) {
            throw "\nATENÇÃO!\n\n" +
                "O Arcadiane selecionado possui estabilidade Comissão de Empregados.\n\n" +
                "Para continuar com a solicitação de Pedido de Demissão, é necessário anexar:\n\n" +
                "- Carta de Renúncia da estabilidade\n" +
                "- Carta de demissão";
        }
    }

    if (possuiEstabilidade == "sim" && tipoDesligamento == "comum_acordo") {
        if (totalAnexos < 2) {
            throw "\nATENÇÃO!\n\n" +
                "O Arcadiane selecionado possui estabilidade Comissão de Empregados.\n\n" +
                "Para continuar com a solicitação de Comum Acordo, é necessário anexar:\n\n" +
                "- Carta de Renúncia da estabilidade\n" +
                "- Carta de comum acordo";
        }
    }

    log.info("[validateAttachments] Validação de anexos concluída.");
}

function attachGeneratedDocuments() {
    log.info("[attachGeneratedDocuments] Início");

    var docs = hAPI.getCardValue("hd_docs_carta_gerados");

    log.info("[attachGeneratedDocuments] Valor campo hd_docs_carta_gerados: " + docs);

    if (!docs || String(docs).trim() == "") {
        log.info("[attachGeneratedDocuments] Nenhum documento gerado para anexar.");
        return;
    }

    var attachments = hAPI.listAttachments();
    var attachedMap = {};

    log.info("[attachGeneratedDocuments] Total de anexos atuais: " + attachments.size());

    for (var a = 0; a < attachments.size(); a++) {
        var attachment = attachments.get(a);
        var attachedDocumentId = String(attachment.getDocumentId());

        attachedMap[attachedDocumentId] = true;

        log.info("[attachGeneratedDocuments] Documento já anexado: " + attachedDocumentId);
    }

    var documentIds = String(docs).split(",");

    for (var i = 0; i < documentIds.length; i++) {
        var documentId = String(documentIds[i]).trim();

        if (documentId == "") {
            continue;
        }

        if (attachedMap[documentId]) {
            log.info("[attachGeneratedDocuments] Documento ignorado, já estava anexado: " + documentId);
            continue;
        }

        log.info("[attachGeneratedDocuments] Anexando documento GED: " + documentId);

        hAPI.attachDocument(parseInt(documentId, 10));

        log.info("[attachGeneratedDocuments] Documento anexado com sucesso: " + documentId);
    }

    log.info("[attachGeneratedDocuments] Fim");
}