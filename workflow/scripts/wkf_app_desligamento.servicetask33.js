var ENV = "HML";
var EMAIL_TESTE = "daniel.camilo@arcadis.com";

/*
 * MODOS:
 *
 * HTML_PDF:
 * - Carta nasce de HTML.
 * - Fluig substitui as variáveis.
 * - API recebe HTML pronto e devolve PDF base64.
 * - E-mail vai com corpo HTML.
 * - Anexo vai como PDF.
 *
 * DOCX_LEGADO:
 * - Mantém o comportamento atual.
 * - Carta nasce de DOCX do GED.
 * - API substitui variáveis no DOCX.
 * - E-mail vai com corpo simples.
 * - Carta DOCX + modelo de e-mail DOCX vão como anexos.
 */
var MODO_GERACAO_CARTA = "HTML_PDF"; // "HTML_PDF" ou "DOCX_LEGADO"

/*
 * Use false inicialmente.
 * Se depois quiser buscar carta HTML e e-mail HTML do GED, mude para true
 * e crie os arquivos nas pastas configuradas.
 */
var USAR_TEMPLATE_CARTA_HTML_GED = false;
var USAR_TEMPLATE_EMAIL_HTML_GED = false;

var WORD_DOCX_BASE64_ENDPOINT = "/fluig-integrator/word-base64/generate";

/*
 * Este endpoint precisa existir na API.
 * Entrada esperada:
 * {
 *   fileName: "arquivo.pdf",
 *   html: "<html>...</html>"
 * }
 *
 * Saída esperada:
 * {
 *   status: "SUCCESS",
 *   fileName: "arquivo.pdf",
 *   base64: "..."
 * }
 */
var HTML_PDF_ENDPOINT = "/fluig-integrator/html-pdf/generate";

var MIME_DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
var MIME_PDF = "application/pdf";

var FOLDER_DOCUMENTOS_GERADOS = "36761";
var FOLDER_TEMPLATES_CARTAS_DOCX = "36762";
var FOLDER_TEMPLATES_EMAIL_DOCX = "36763";

/*
 * Criar estas pastas somente se for usar HTML do GED.
 */
var FOLDER_TEMPLATES_CARTAS_HTML = "36764";
var FOLDER_TEMPLATES_EMAIL_HTML = "36765";

var LINK_AGENDAMENTO_ASO_PADRAO = "#";

function isProd() {
    return String(ENV).toUpperCase() == "PROD";
}

function safeEmail(email, origem) {
    if (!email || String(email).trim() == "") {
        return "";
    }

    email = String(email).trim();

    if (isProd()) {
        return email;
    }

    log.info("[EMAIL_HML] " + origem + " bloqueado: " + email + " -> " + EMAIL_TESTE);
    return EMAIL_TESTE;
}

function servicetask33(attempt, message) {
    log.info("[servicetask33] INÍCIO geração carta/e-mail aviso");
    log.info("[servicetask33] MODO_GERACAO_CARTA=" + MODO_GERACAO_CARTA);

    hAPI.setCardValue("hd_status_geracao_carta", "PROCESSANDO");
    hAPI.setCardValue("hd_erro_geracao_carta", "");
    hAPI.setCardValue("hd_status_envio_email_carta", "NAO_ENVIADO");
    hAPI.setCardValue("hd_erro_envio_email_carta", "");
    hAPI.setCardValue("hd_status_envio_email_aviso", "NAO_ENVIADO");
    hAPI.setCardValue("hd_erro_envio_email_aviso", "");

    var requestNumber = String(getValue("WKNumProces") || "");

    var letterCode = getFirstCardValue([
        "hd_tipo_carta_rescisao",
        "sl_localizar_itens_carta"
    ]);

    if (isEmpty(letterCode)) {
        var tipoDesligamento = hAPI.getCardValue("sl_tipo_desligamento");

        if (tipoDesligamento == "pedido_demissao") {
            letterCode = "PEDIDO_DEMISSAO";
        }
    }

    if (isEmpty(letterCode)) {
        return setGenerationError("Tipo não informado no campo sl_localizar_itens_carta.");
    }

    var letterName = normalizeLetterName(letterCode);
    var colaborador = getFirstCardValue(["txt_colaborador_selecionado"]);
    var shouldGenerateLetter = !isLetterGenerationOptional(letterCode);

    if (shouldGenerateLetter) {
        if (MODO_GERACAO_CARTA == "HTML_PDF") {
            var pdfResult = gerarCartaPdfPorHtml(letterCode, colaborador, requestNumber);

            if (!pdfResult.success) {
                return setGenerationError(pdfResult.message);
            }

            var gedResultPdf = saveDocumentToGED(
                FOLDER_DOCUMENTOS_GERADOS,
                pdfResult.data.fileName,
                pdfResult.data.base64,
                pdfResult.data.fileName
            );

            if (!gedResultPdf.success) {
                return setGenerationError(gedResultPdf.message);
            }

            var appendPdfResult = appendGeneratedDocument(gedResultPdf.data);

            if (!appendPdfResult.success) {
                return setGenerationError(appendPdfResult.message);
            }

            hAPI.setCardValue("hd_status_geracao_carta", "SUCESSO");
            hAPI.setCardValue("hd_erro_geracao_carta", "");
            hAPI.setCardValue("hd_documento_carta_gerada", String(gedResultPdf.data.documentId));
            hAPI.setCardValue("hd_tipo_carta_gerada", String(letterCode));
            hAPI.setCardValue("hd_nome_carta_gerada", String(letterName));

            sendGeneratedLetterEmailSafe(
                {
                    documentId: gedResultPdf.data.documentId,
                    version: gedResultPdf.data.version,
                    fileName: pdfResult.data.fileName,
                    mimeType: MIME_PDF
                },
                pdfResult.data.base64,
                letterCode
            );

        } else {
            var docxLegacyResult = gerarCartaDocxLegado(letterCode, colaborador, requestNumber);

            if (!docxLegacyResult.success) {
                return setGenerationError(docxLegacyResult.message);
            }
        }

    } else {
        hAPI.setCardValue("hd_status_geracao_carta", "NAO_APLICAVEL");
        hAPI.setCardValue("hd_erro_geracao_carta", "");
        hAPI.setCardValue("hd_tipo_carta_gerada", String(letterCode));
        hAPI.setCardValue("hd_nome_carta_gerada", String(letterName));

        log.info("[servicetask33] Tipo não gera carta: " + letterName);

        sendGeneratedLetterEmailSafe({}, "", letterCode);
    }

    log.info("[servicetask33] STATUS FINAL:");
    log.info("hd_status_geracao_carta=" + hAPI.getCardValue("hd_status_geracao_carta"));
    log.info("hd_status_envio_email_carta=" + hAPI.getCardValue("hd_status_envio_email_carta"));
    log.info("hd_erro_envio_email_carta=" + hAPI.getCardValue("hd_erro_envio_email_carta"));
    log.info("[servicetask33] PROCESSO FINALIZADO");

    return;
}

/* =========================================================
 * NOVO FLUXO HTML -> PDF
 * ========================================================= */

function gerarCartaPdfPorHtml(letterCode, colaborador, requestNumber) {
    try {
        var letterConfig = getLetterConfigHtml(letterCode);

        if (!letterConfig.success) {
            return errorResult(letterConfig.message);
        }

        var htmlTemplateResult = getCartaHtmlTemplate(letterCode);

        if (!htmlTemplateResult.success) {
            return errorResult(htmlTemplateResult.message);
        }

        var htmlFinal = renderTemplate(
            htmlTemplateResult.data.html,
            letterConfig.data.variables
        );

        var fileName = "CARTA DESLIGAMENTO - "
            + sanitizeFileName(letterConfig.data.name)
            + " - "
            + sanitizeFileName(colaborador)
            + " - "
            + requestNumber
            + ".pdf";

        hAPI.setCardValue("hd_payload_ultima_geracao_docx", "");
        hAPI.setCardValue("hd_payload_ultima_geracao_html_pdf", "fileName=" + fileName + " | letterCode=" + letterCode);

        var pdfResult = callHtmlToPdfApi({
            fileName: fileName,
            html: htmlFinal
        });

        if (!pdfResult.success) {
            return errorResult(pdfResult.message);
        }

        return {
            success: true,
            data: {
                fileName: pdfResult.data.fileName || fileName,
                base64: pdfResult.data.base64,
                mimeType: MIME_PDF
            }
        };

    } catch (e) {
        return errorResult("Erro inesperado em gerarCartaPdfPorHtml: " + String(e));
    }
}

function callHtmlToPdfApi(payload) {
    try {
        var clientService = fluigAPI.getAuthorizeClientService();

        var data = {
            companyId: String(getValue("WKCompany")),
            serviceCode: "API_FLUIG",
            endpoint: HTML_PDF_ENDPOINT,
            method: "post",
            timeoutService: "120",
            headers: {
                "Content-Type": "application/json"
            },
            params: payload
        };

        var response = clientService.invoke(JSONUtil.toJSON(data));

        if (!response) {
            return errorResult("clientService.invoke retornou null.");
        }

        if (!response.getResult()) {
            return errorResult("Sem resposta da API HTML para PDF.");
        }

        var result = String(response.getResult());

        if (result.indexOf("<html") >= 0 || result.indexOf("<!DOCTYPE") >= 0) {
            return errorResult("API HTML para PDF retornou HTML em vez de JSON. Retorno: " + result);
        }

        var parsed = JSON.parse(result);

        if (parsed.status && String(parsed.status).toUpperCase() == "ERROR") {
            return errorResult(parsed.message || "Erro retornado pela API HTML para PDF.");
        }

        if (!parsed.base64) {
            return errorResult("API HTML para PDF não retornou base64.");
        }

        return {
            success: true,
            data: {
                fileName: parsed.fileName || payload.fileName,
                base64: parsed.base64
            }
        };

    } catch (e) {
        return errorResult("Erro inesperado em callHtmlToPdfApi: " + String(e));
    }
}

function getLetterConfigHtml(letterCode) {
    /*
     * Para evitar divergência, reaproveito a mesma configuração
     * usada no modo legado, mas sem depender de templateDocumentId real.
     */
    return getLetterConfig(letterCode, "");
}

function getCartaHtmlTemplate(letterCode) {
    try {
        if (USAR_TEMPLATE_CARTA_HTML_GED === true) {
            return getCartaHtmlTemplateFromGed(letterCode);
        }

        var code = normalizeCode(letterCode);
        var html = "";

        if (code == "AVISO_INDENIZADO") {
            html = getCartaAvisoIndenizadoHtml();
        } else if (code == "AVISO_TRABALHADO") {
            html = getCartaAvisoTrabalhadoHtml();
        } else {
            return errorResult(
                "Template HTML da carta ainda não implementado para: "
                + normalizeLetterName(letterCode)
                + ". Use DOCX_LEGADO ou crie o HTML correspondente."
            );
        }

        return {
            success: true,
            data: {
                html: html
            }
        };

    } catch (e) {
        return errorResult("Erro inesperado em getCartaHtmlTemplate: " + String(e));
    }
}

function getCartaHtmlTemplateFromGed(letterCode) {
    try {
        var templateName = getCartaHtmlTemplateFileName(letterCode);

        if (isEmpty(templateName)) {
            return errorResult("Nome do template HTML não mapeado para: " + letterCode);
        }

        var templateDoc = getGedDocumentByName(
            FOLDER_TEMPLATES_CARTAS_HTML,
            templateName
        );

        if (!templateDoc.success) {
            return errorResult(templateDoc.message);
        }

        var base64Result = getTemplateBase64FromGed(templateDoc.data.documentId);

        if (!base64Result.success) {
            return errorResult(base64Result.message);
        }

        var html = decodeBase64ToString(base64Result.base64);

        if (isEmpty(html)) {
            return errorResult("Template HTML encontrado no GED, mas o conteúdo está vazio: " + templateName);
        }

        return {
            success: true,
            data: {
                html: html
            }
        };

    } catch (e) {
        return errorResult("Erro inesperado em getCartaHtmlTemplateFromGed: " + String(e));
    }
}

function getCartaHtmlTemplateFileName(letterCode) {
    return "CARTA HTML - " + normalizeLetterName(letterCode) + ".html";
}

function getCartaAvisoIndenizadoHtml() {
    var html = "";

    html += '<!DOCTYPE html>';
    html += '<html lang="pt-BR">';
    html += '<head>';
    html += '<meta charset="UTF-8">';
    html += '<title>Carta Desligamento - Aviso Indenizado</title>';
    html += '<style>';
    html += '@page { size: A4; margin: 22mm 18mm 18mm 18mm; }';
    html += 'body { font-family: Arial, Helvetica, sans-serif; color: #000000; font-size: 12px; line-height: 1.45; margin: 0; }';
    html += '.title { text-align: center; font-size: 16px; font-weight: bold; margin-bottom: 24px; }';
    html += '.subtitle { text-align: center; font-size: 14px; font-weight: bold; margin-bottom: 8px; }';
    html += '.tipo { text-align: center; font-size: 13px; font-weight: bold; margin-bottom: 24px; }';
    html += '.row { margin-bottom: 8px; }';
    html += '.label { font-weight: bold; display: inline-block; width: 90px; }';
    html += '.content { margin-top: 22px; text-align: justify; }';
    html += '.content p { margin: 0 0 10px 0; }';
    html += 'ul { margin-top: 8px; padding-left: 18px; }';
    html += 'li { margin-bottom: 8px; }';
    html += '.signature-company { margin-top: 34px; text-align: center; font-weight: bold; }';
    html += '.ciente { margin-top: 34px; }';
    html += '.assinatura { margin-top: 46px; text-align: center; }';
    html += '.linha { display: inline-block; border-top: 1px solid #000000; width: 280px; padding-top: 6px; }';
    html += '.contatos { margin-top: 32px; }';
    html += '.contatos p { margin: 12px 0; }';
    html += '</style>';
    html += '</head>';
    html += '<body>';

    html += '<div class="title">AVISO PRÉVIO DO EMPREGADOR</div>';
    html += '<div class="subtitle">AVISO PRÉVIO PELO EMPREGADOR</div>';
    html += '<div class="tipo">INDENIZADO</div>';

    html += '<div class="row"><span class="label">A(o) Sra.(o).:</span> ${NOME_COLABORADOR}</div>';
    html += '<div class="row"><span class="label">Seção:</span> ${SECAO}</div>';

    html += '<div class="content">';
    html += '<p>Informamos que, a partir de amanhã seu contrato com a empresa será encerrado, sendo hoje <strong>${DATA_DESLIGAMENTO}</strong> o seu último dia de trabalho.</p>';
    html += '<p>Este comunicado serve como Aviso Prévio Indenizado, conforme a Consolidação das Leis do Trabalho (CLT).</p>';
    html += '<ul>';
    html += '<li>O pagamento das verbas rescisórias será feito em até 10 dias corridos após o desligamento, na conta bancária indicada para o salário.</li>';
    html += '<li>Em até 10 dias, enviaremos para seu e-mail pessoal os documentos para o Seguro-Desemprego, saque do FGTS, Termo de Rescisão e demais orientações. A baixa na sua Carteira de Trabalho Digital será feita automaticamente.</li>';
    html += '<li>Solicitamos a devolução dos equipamentos de informática fornecidos (laptop, carregador e fones de ouvido) no prazo máximo de 48 horas após o desligamento. A não devolução acarretará medidas previstas na legislação.</li>';
    html += '<li>Caso haja necessidade de realização de exame demissional, enviaremos ao seu e-mail particular o agendamento e encaminhamento à clínica até a próxima semana. Solicitamos gentilmente que fique atento à sua caixa de entrada e spam.</li>';
    html += '</ul>';
    html += '<p>Pedimos sua assinatura neste documento, comprovando que as orientações acima foram entendidas.</p>';
    html += '<p>Atenciosamente,</p>';
    html += '</div>';

    html += '<div class="signature-company">ARCADIS LOGOS S.A.</div>';

    html += '<div class="ciente">';
    html += '<p><strong>CIENTE</strong></p>';
    html += '<p>Declaro-me ciente,</p>';
    html += '</div>';

    html += '<div class="assinatura">';
    html += '<p>${DATA_DESLIGAMENTO}</p>';
    html += '<span class="linha">Assinatura do Empregado</span>';
    html += '</div>';

    html += '<div class="contatos">';
    html += '<p><strong>Informe seus contatos atualizados para fins de envio da documentação rescisória:</strong></p>';
    html += '<p>Telefone: (___)_______________________ Celular: (___)_______________________</p>';
    html += '<p>E-mail particular: ________________________________________________________</p>';
    html += '</div>';

    html += '</body>';
    html += '</html>';

    return html;
}

function getCartaAvisoTrabalhadoHtml() {
    var html = "";

    html += '<!DOCTYPE html>';
    html += '<html lang="pt-BR">';
    html += '<head>';
    html += '<meta charset="UTF-8">';
    html += '<title>Carta Desligamento - Aviso Trabalhado</title>';
    html += '<style>';
    html += '@page { size: A4; margin: 22mm 18mm 18mm 18mm; }';
    html += 'body { font-family: Arial, Helvetica, sans-serif; color: #000000; font-size: 12px; line-height: 1.45; margin: 0; }';
    html += '.title { text-align: center; font-size: 16px; font-weight: bold; margin-bottom: 24px; }';
    html += '.subtitle { text-align: center; font-size: 14px; font-weight: bold; margin-bottom: 8px; }';
    html += '.tipo { text-align: center; font-size: 13px; font-weight: bold; margin-bottom: 24px; }';
    html += '.row { margin-bottom: 8px; }';
    html += '.label { font-weight: bold; display: inline-block; width: 100px; }';
    html += '.content { margin-top: 22px; text-align: justify; }';
    html += '.content p { margin: 0 0 10px 0; }';
    html += 'ul { margin-top: 8px; padding-left: 18px; }';
    html += 'li { margin-bottom: 8px; }';
    html += '.signature-company { margin-top: 34px; text-align: center; font-weight: bold; }';
    html += '.assinatura { margin-top: 46px; text-align: center; }';
    html += '.linha { display: inline-block; border-top: 1px solid #000000; width: 280px; padding-top: 6px; }';
    html += '</style>';
    html += '</head>';
    html += '<body>';

    html += '<div class="title">AVISO PRÉVIO DO EMPREGADOR</div>';
    html += '<div class="subtitle">AVISO PRÉVIO PELO EMPREGADOR</div>';
    html += '<div class="tipo">TRABALHADO</div>';

    html += '<div class="row"><span class="label">A(o) Sra.(o).:</span> ${NOME_COLABORADOR}</div>';
    html += '<div class="row"><span class="label">Seção:</span> ${SECAO}</div>';

    html += '<div class="content">';
    html += '<p>Comunicamos que seu aviso prévio trabalhado se inicia em <strong>${DATA_COMUNICACAO}</strong>, com encerramento previsto para <strong>${DATA_DESLIGAMENTO}</strong>.</p>';
    html += '<p>Durante o período de aviso, deverão ser observadas as orientações legais e internas aplicáveis.</p>';
    html += '<p>O pagamento das verbas rescisórias será feito nos prazos legais, na conta bancária indicada para o salário.</p>';
    html += '<p>Pedimos sua assinatura neste documento, comprovando que as orientações acima foram entendidas.</p>';
    html += '<p>Atenciosamente,</p>';
    html += '</div>';

    html += '<div class="signature-company">ARCADIS LOGOS S.A.</div>';

    html += '<div class="assinatura">';
    html += '<p>${DATA_COMUNICACAO}</p>';
    html += '<span class="linha">Assinatura do Empregado</span>';
    html += '</div>';

    html += '</body>';
    html += '</html>';

    return html;
}

/* =========================================================
 * FLUXO LEGADO DOCX
 * ========================================================= */

function gerarCartaDocxLegado(letterCode, colaborador, requestNumber) {
    try {
        var templateDocumentId = hAPI.getCardValue("txt_template_document_id");

        if (isEmpty(templateDocumentId)) {
            var templateResult = resolveLetterTemplateDocumentId(letterCode);

            if (!templateResult.success) {
                return errorResult(templateResult.message);
            }

            templateDocumentId = templateResult.documentId;
            hAPI.setCardValue("txt_template_document_id", String(templateDocumentId));
        }

        var letterConfig = getLetterConfig(letterCode, templateDocumentId);

        if (!letterConfig.success) {
            return errorResult(letterConfig.message);
        }

        var letterFileName = "CARTA DESLIGAMENTO - "
            + sanitizeFileName(letterConfig.data.name)
            + " - "
            + sanitizeFileName(colaborador)
            + " - "
            + requestNumber
            + ".docx";

        var letterGenerated = generateDocxFromGedTemplate(
            letterConfig.data.templateDocumentId,
            letterFileName,
            letterConfig.data.variables
        );

        if (!letterGenerated.success) {
            return errorResult(letterGenerated.message);
        }

        var gedResult = saveDocumentToGED(
            FOLDER_DOCUMENTOS_GERADOS,
            letterGenerated.data.fileName,
            letterGenerated.data.base64,
            letterGenerated.data.fileName
        );

        if (!gedResult.success) {
            return errorResult(gedResult.message);
        }

        var appendResult = appendGeneratedDocument(gedResult.data);

        if (!appendResult.success) {
            return errorResult(appendResult.message);
        }

        hAPI.setCardValue("hd_status_geracao_carta", "SUCESSO");
        hAPI.setCardValue("hd_erro_geracao_carta", "");
        hAPI.setCardValue("hd_documento_carta_gerada", String(gedResult.data.documentId));
        hAPI.setCardValue("hd_tipo_carta_gerada", String(letterCode));
        hAPI.setCardValue("hd_nome_carta_gerada", String(letterConfig.data.name));

        sendGeneratedLetterEmailSafe(gedResult.data, letterGenerated.data.base64, letterCode);

        return {
            success: true
        };

    } catch (e) {
        return errorResult("Erro inesperado em gerarCartaDocxLegado: " + String(e));
    }
}

/* =========================================================
 * ENVIO DE E-MAIL
 * ========================================================= */

function sendGeneratedLetterEmailSafe(documentResult, documentBase64, letterCode) {
    var result = sendGeneratedLetterEmail(documentResult, documentBase64, letterCode);

    if (result.success) {
        hAPI.setCardValue("hd_status_envio_email_carta", "SUCESSO");
        hAPI.setCardValue("hd_erro_envio_email_carta", "");
        return;
    }

    hAPI.setCardValue("hd_status_envio_email_carta", "ERRO");
    hAPI.setCardValue("hd_erro_envio_email_carta", result.message);

    log.error("[sendGeneratedLetterEmailSafe] Erro ao enviar e-mail:");
    log.error(result.message);
}

function sendGeneratedLetterEmail(documentResult, documentBase64, letterCode) {
    if (MODO_GERACAO_CARTA == "HTML_PDF") {
        return sendGeneratedLetterEmailHtmlPdf(documentResult, documentBase64, letterCode);
    }

    return sendGeneratedLetterEmailDocxLegado(documentResult, documentBase64, letterCode);
}

function sendGeneratedLetterEmailHtmlPdf(documentResult, documentBase64, letterCode) {
    try {
        log.info("[sendGeneratedLetterEmailHtmlPdf] INÍCIO");

        var destinatarioOriginal = hAPI.getCardValue("txt_dados_email_solicit");
        var destinatario = safeEmail(destinatarioOriginal, "carta rescisao");
        var colaborador = hAPI.getCardValue("txt_colaborador_selecionado");

        if (isEmpty(destinatario)) {
            return errorResult("E-mail do gestor não informado no campo txt_dados_email_solicit.");
        }

        var assunto = "Carta de Rescisão - " + String(colaborador || "");

        var emailVariables = getNoticeEmailVariables();

        emailVariables.LINK_AGENDAMENTO_ASO = String(getFirstCardValue([
            "txt_link_agendamento_aso",
            "hd_link_agendamento_aso"
        ]) || LINK_AGENDAMENTO_ASO_PADRAO);

        var htmlResult = getEmailHtmlTemplate(letterCode);

        if (!htmlResult.success) {
            return errorResult(htmlResult.message);
        }

        var html = renderTemplate(htmlResult.data.html, emailVariables);

        var anexos = [];

        if (!isEmpty(documentBase64)) {
            anexos.push({
                fileName: String(documentResult.fileName || "carta_rescisao.pdf"),
                base64: String(documentBase64 || ""),
                mimeType: MIME_PDF
            });
        }

        return enviarEmailComAnexosBase64(
            "Arcadis Brasil",
            assunto,
            html,
            destinatario,
            anexos
        );

    } catch (e) {
        return errorResult("Erro inesperado em sendGeneratedLetterEmailHtmlPdf: " + String(e));
    }
}

function sendGeneratedLetterEmailDocxLegado(documentResult, documentBase64, letterCode) {
    try {
        log.info("[sendGeneratedLetterEmailDocxLegado] INÍCIO");

        var destinatarioOriginal = hAPI.getCardValue("txt_dados_email_solicit");
        var destinatario = safeEmail(destinatarioOriginal, "carta rescisao");
        var colaborador = hAPI.getCardValue("txt_colaborador_selecionado");
        var processo = getValue("WKNumProces");
        var nomeCarta = hAPI.getCardValue("hd_nome_carta_gerada");

        if (isEmpty(destinatario)) {
            return errorResult("E-mail do gestor não informado no campo txt_dados_email_solicit.");
        }

        var assunto = "Carta de Rescisão - " + String(colaborador || "");

        var html = "";

        html += "<html>";
        html += "<body style='margin:0; padding:0; background:#ffffff; font-family:Arial, Helvetica, sans-serif; color:#000000;'>";
        html += "<table width='650' align='center' cellpadding='0' cellspacing='0' style='background:#ffffff;'>";
        html += "<tr>";
        html += "<td style='border-top:2px solid #f58220; padding:20px 20px 15px 20px; text-align:left;'>";
        html += "<img src='https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Arcadis_logo.svg/512px-Arcadis_logo.svg.png' style='height:70px;' />";
        html += "</td>";
        html += "</tr>";
        html += "<tr>";
        html += "<td style='border-top:2px solid #f58220; padding:50px 20px 20px 20px;'>";
        html += "<h2 style='margin:0 0 35px 0; text-align:center; color:#f58220; font-size:26px;'>Rescisão de Contrato</h2>";
        html += "<p style='font-size:16px; line-height:22px; margin:0 0 20px 0;'>Olá,</p>";
        html += "<p style='font-size:16px; line-height:22px; margin:0 0 20px 0;'>";
        html += "A carta de rescisão <strong>" + String(nomeCarta || "") + "</strong> referente ao colaborador <strong>" + String(colaborador || "") + "</strong> foi gerada.";
        html += "</p>";
        html += "<p style='font-size:16px; line-height:22px; margin:0 0 20px 0;'>";
        html += "Processo Fluig: <strong>" + String(processo || "") + "</strong>";
        html += "</p>";
        html += "<p style='font-size:16px; line-height:22px; margin:0 0 25px 0;'>Segue o documento em anexo.</p>";
        html += "<p style='font-size:16px; line-height:22px; margin:0 0 15px 0;'>Atenciosamente,</p>";
        html += "<p style='font-size:16px; line-height:22px; margin:0;'><strong>Time de Pessoas - Arcadis Brasil</strong></p>";
        html += "</td>";
        html += "</tr>";
        html += "</table>";
        html += "</body>";
        html += "</html>";

        var anexos = [];

        if (!isEmpty(documentBase64)) {
            anexos.push({
                fileName: String(documentResult.fileName || "carta_rescisao.docx"),
                base64: String(documentBase64 || ""),
                mimeType: MIME_DOCX
            });
        }

        var noticeResult = generateNoticeDocument(letterCode);

        if (!noticeResult.success) {
            return errorResult(noticeResult.message);
        }

        anexos.push({
            fileName: String(noticeResult.data.fileName),
            base64: String(noticeResult.data.base64),
            mimeType: MIME_DOCX
        });

        return enviarEmailComAnexosBase64(
            "Arcadis Brasil",
            assunto,
            html,
            destinatario,
            anexos
        );

    } catch (e) {
        return errorResult("Erro inesperado em sendGeneratedLetterEmailDocxLegado: " + String(e));
    }
}

function enviarEmailComAnexosBase64(nomeRemetente, assunto, conteudo, destinatario, anexos) {
    try {
        var constraints = [];

        constraints.push(DatasetFactory.createConstraint("nomeRemetente", nomeRemetente, nomeRemetente, ConstraintType.MUST));
        constraints.push(DatasetFactory.createConstraint("assunto", assunto, assunto, ConstraintType.MUST));
        constraints.push(DatasetFactory.createConstraint("conteudo", conteudo, conteudo, ConstraintType.MUST));
        constraints.push(DatasetFactory.createConstraint("destinatario", destinatario, destinatario, ConstraintType.MUST));
        constraints.push(DatasetFactory.createConstraint("anexos", JSONUtil.toJSON(anexos), JSONUtil.toJSON(anexos), ConstraintType.MUST));

        var ds = DatasetFactory.getDataset(
            "dts_envia_email_com_anexo_base64",
            null,
            constraints,
            null
        );

        if (!ds || ds.rowsCount == 0) {
            return errorResult("Dataset dts_envia_email_com_anexo_base64 não retornou dados.");
        }

        var status = String(ds.getValue(0, "status") || "").toUpperCase().trim();
        var message = ds.getValue(0, "message");

        if (status != "SUCCESS" && status != "SUCESSO") {
            return errorResult(message || "Erro ao enviar e-mail.");
        }

        log.info("[enviarEmailComAnexosBase64] E-mail enviado para: " + destinatario);

        return {
            success: true
        };

    } catch (e) {
        return errorResult("Erro inesperado em enviarEmailComAnexosBase64: " + String(e));
    }
}

/* =========================================================
 * TEMPLATES HTML DE E-MAIL
 * ========================================================= */

function getEmailHtmlTemplate(letterCode) {
    try {
        if (USAR_TEMPLATE_EMAIL_HTML_GED === true) {
            return getEmailHtmlTemplateFromGed(letterCode);
        }

        var code = normalizeCode(letterCode);
        var html = "";

        if (code == "AVISO_INDENIZADO") {
            html = getEmailAvisoIndenizadoHtml();
        } else if (code == "AVISO_TRABALHADO") {
            html = getEmailAvisoTrabalhadoHtml();
        } else {
            html = getEmailGenericoCartaHtml();
        }

        return {
            success: true,
            data: {
                html: html
            }
        };

    } catch (e) {
        return errorResult("Erro inesperado em getEmailHtmlTemplate: " + String(e));
    }
}

function getEmailHtmlTemplateFromGed(letterCode) {
    try {
        var templateName = getEmailHtmlTemplateFileName(letterCode);

        var templateDoc = getGedDocumentByName(
            FOLDER_TEMPLATES_EMAIL_HTML,
            templateName
        );

        if (!templateDoc.success) {
            return errorResult(templateDoc.message);
        }

        var base64Result = getTemplateBase64FromGed(templateDoc.data.documentId);

        if (!base64Result.success) {
            return errorResult(base64Result.message);
        }

        var html = decodeBase64ToString(base64Result.base64);

        if (isEmpty(html)) {
            return errorResult("Template HTML de e-mail encontrado no GED, mas vazio: " + templateName);
        }

        return {
            success: true,
            data: {
                html: html
            }
        };

    } catch (e) {
        return errorResult("Erro inesperado em getEmailHtmlTemplateFromGed: " + String(e));
    }
}

function getEmailHtmlTemplateFileName(letterCode) {
    return "E-MAIL HTML - " + normalizeLetterName(letterCode) + ".html";
}

function getEmailAvisoIndenizadoHtml() {
    var html = "";

    html += '<!DOCTYPE html>';
    html += '<html lang="pt-BR">';
    html += '<head>';
    html += '<meta charset="UTF-8">';
    html += '<meta name="viewport" content="width=device-width, initial-scale=1.0">';
    html += '<title>E-mail - Aviso Indenizado</title>';
    html += '</head>';
    html += '<body style="margin:0; padding:0; background-color:#f4f4f4; font-family:Arial, Helvetica, sans-serif; color:#333333;">';
    html += '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4; padding:24px 0;">';
    html += '<tr>';
    html += '<td align="center">';
    html += '<table width="720" cellpadding="0" cellspacing="0" border="0" style="width:720px; max-width:720px; background-color:#ffffff; border-collapse:collapse; border:1px solid #dddddd;">';

    html += '<tr>';
    html += '<td style="padding:28px 32px 12px 32px;">';
    html += '<p style="margin:0 0 16px 0; font-size:15px; line-height:1.5;">Olá, <strong>${SOLICITANTE}</strong></p>';
    html += '<p style="margin:0 0 16px 0; font-size:15px; line-height:1.5;">';
    html += 'Compartilhamos em anexo a carta de <strong>AVISO INDENIZADO</strong>. ';
    html += 'Comunique o desligamento <strong>somente</strong> na data impressa na carta.';
    html += '</p>';
    html += '<p style="margin:18px 0 10px 0; font-size:16px; line-height:1.5; color:#E4610F; font-weight:bold; text-align:center;">';
    html += '⚠️ Importante ⚠️';
    html += '</p>';
    html += '<p style="margin:0 0 16px 0; font-size:15px; line-height:1.5;">';
    html += 'Certifique-se de seguir as orientações abaixo no momento da comunicação:';
    html += '</p>';
    html += '</td>';
    html += '</tr>';

    html += '<tr>';
    html += '<td style="padding:0 32px 12px 32px;">';
    html += '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse; font-size:14px; line-height:1.45;">';

    html += '<tr>';
    html += '<td width="32%" valign="top" style="padding:12px; border:1px solid #dddddd; background-color:#f7f7f7; font-weight:bold; color:#333333;">';
    html += 'DEVOLVER A CARTA ASSINADA AO TIME DE PESSOAS';
    html += '</td>';
    html += '<td valign="top" style="padding:12px; border:1px solid #dddddd;">';
    html += 'A devolutiva da carta assinada é <strong>OBRIGATÓRIA</strong> para que o desligamento tenha validade legal. ';
    html += 'Quando a comunicação for remota, garanta que o colaborador envie o documento assinado no mesmo dia com assinatura física ou digital. ';
    html += 'A carta assinada deve ser imediatamente compartilhada com ';
    html += '<a href="mailto:rescisao@arcadis.com" style="color:#E4610F; text-decoration:none;">rescisao@arcadis.com</a>.';
    html += '</td>';
    html += '</tr>';

    html += '<tr>';
    html += '<td valign="top" style="padding:12px; border:1px solid #dddddd; background-color:#f7f7f7; font-weight:bold; color:#333333;">';
    html += 'DEVOLVER NOTEBOOK E PERIFÉRICOS AO T.I.';
    html += '</td>';
    html += '<td valign="top" style="padding:12px; border:1px solid #dddddd;">';
    html += '<strong>Desligamento presencial:</strong> garanta a retenção dos equipamentos logo após a comunicação.<br>';
    html += '<strong>Desligamento remoto:</strong> informe o prazo de <strong>48 horas</strong> para entregar os itens no escritório ou projeto.';
    html += '</td>';
    html += '</tr>';

    html += '<tr>';
    html += '<td valign="top" style="padding:12px; border:1px solid #dddddd; background-color:#f7f7f7; font-weight:bold; color:#333333;">';
    html += 'INFORMAR O AGENDAMENTO DO EXAME DEMISSIONAL';
    html += '</td>';
    html += '<td valign="top" style="padding:12px; border:1px solid #dddddd;">';
    html += 'Entregue o encaminhamento à clínica junto com a carta no momento do desligamento. ';
    html += 'Caso ainda não tenha agendado o ASO, ';
    html += '<a href="${LINK_AGENDAMENTO_ASO}" style="color:#E4610F; text-decoration:none; font-weight:bold;">clique aqui</a> ';
    html += 'e agende o quanto antes.';
    html += '</td>';
    html += '</tr>';

    html += '<tr>';
    html += '<td valign="top" style="padding:12px; border:1px solid #dddddd; background-color:#f7f7f7; font-weight:bold; color:#333333;">';
    html += 'ENVIAR HORAS EXTRAS/BANCO DE HORAS A PAGAR EM RESCISÃO';
    html += '</td>';
    html += '<td valign="top" style="padding:12px; border:1px solid #dddddd;">';
    html += 'Durante a conversa de desligamento, confirme se houve realização de horas extras/banco de horas e envie ao RH junto com a carta assinada, ';
    html += 'evitando o pagamento em atraso que ocasiona multa e infração trabalhista.';
    html += '</td>';
    html += '</tr>';

    html += '<tr>';
    html += '<td valign="top" style="padding:12px; border:1px solid #dddddd; background-color:#f7f7f7; font-weight:bold; color:#333333;">';
    html += 'DÚVIDAS FREQUENTES';
    html += '</td>';
    html += '<td valign="top" style="padding:12px; border:1px solid #dddddd;">';
    html += '<strong>Pagamento da rescisão:</strong> até 10 dias corridos.<br>';
    html += '<strong>Homologação:</strong> será enviada digitalmente com todas as orientações (FGTS, seguro-desemprego) ao e-mail particular do colaborador em até 10 dias corridos.<br>';
    html += '<strong>Baixa na CTPS:</strong> é dada automaticamente via Carteira de Trabalho Digital.<br>';
    html += 'Dúvidas mais complexas podem ser direcionadas para ';
    html += '<a href="mailto:rescisao@arcadis.com" style="color:#E4610F; text-decoration:none;">rescisao@arcadis.com</a>.';
    html += '</td>';
    html += '</tr>';

    html += '</table>';
    html += '</td>';
    html += '</tr>';

    html += '<tr>';
    html += '<td style="padding:12px 32px 28px 32px;">';
    html += '<p style="margin:0 0 8px 0; font-size:15px; line-height:1.5;">Em caso de dúvidas, conte conosco!</p>';
    html += '<p style="margin:0; font-size:15px; line-height:1.5; font-weight:bold;">Time de Pessoas</p>';
    html += '</td>';
    html += '</tr>';

    html += '</table>';
    html += '</td>';
    html += '</tr>';
    html += '</table>';
    html += '</body>';
    html += '</html>';

    return html;
}

function getEmailAvisoTrabalhadoHtml() {
    var html = getEmailAvisoIndenizadoHtml();

    html = replaceAll(html, "E-mail - Aviso Indenizado", "E-mail - Aviso Trabalhado");
    html = replaceAll(html, "AVISO INDENIZADO", "AVISO TRABALHADO");

    return html;
}

function getEmailGenericoCartaHtml() {
    var html = "";

    html += '<!DOCTYPE html>';
    html += '<html lang="pt-BR">';
    html += '<head>';
    html += '<meta charset="UTF-8">';
    html += '<title>E-mail - Carta de Rescisão</title>';
    html += '</head>';
    html += '<body style="font-family:Arial, Helvetica, sans-serif; color:#333333;">';
    html += '<p>Olá, <strong>${SOLICITANTE}</strong></p>';
    html += '<p>Compartilhamos em anexo a carta de desligamento referente ao colaborador <strong>${NOME_COLABORADOR}</strong>.</p>';
    html += '<p>Processo Fluig: <strong>${PROCESSO}</strong></p>';
    html += '<p>Em caso de dúvidas, conte conosco!</p>';
    html += '<p><strong>Time de Pessoas</strong></p>';
    html += '</body>';
    html += '</html>';

    return html;
}

/* =========================================================
 * CONFIGURAÇÕES, VARIÁVEIS E TEMPLATES DOCX
 * ========================================================= */

function resolveLetterTemplateDocumentId(letterCode) {
    try {
        var templateName = getLetterTemplateFileName(letterCode);

        if (isEmpty(templateName)) {
            return errorResult("Nome do template não mapeado para o tipo de carta: " + letterCode);
        }

        var templateDoc = getGedDocumentByName(
            FOLDER_TEMPLATES_CARTAS_DOCX,
            templateName
        );

        if (!templateDoc.success) {
            return errorResult(templateDoc.message);
        }

        return {
            success: true,
            documentId: templateDoc.data.documentId
        };

    } catch (e) {
        return errorResult("Erro ao buscar template da carta no GED: " + String(e));
    }
}

function getLetterTemplateFileName(letterCode) {
    var code = normalizeCode(letterCode);

    var files = {
        ACORDO_PARTES: "CARTA DESLIGAMENTO - ACORDO ENTRE AS PARTES.docx",
        ACORDO_ENTRE_AS_PARTES: "CARTA DESLIGAMENTO - ACORDO ENTRE AS PARTES.docx",

        AVISO_INDENIZADO: "CARTA DESLIGAMENTO - AVISO INDENIZADO.docx",
        AVISO_TRABALHADO: "CARTA DESLIGAMENTO - AVISO TRABALHADO.docx",

        DISPENSA_CONTRATO_DETERMINADO: "CARTA DESLIGAMENTO - DISPENSA DURANTE CONTRATO DETERMINADO.docx",
        DISPENSA_DURANTE_CONTRATO_DETERMINADO: "CARTA DESLIGAMENTO - DISPENSA DURANTE CONTRATO DETERMINADO.docx",

        DISPENSA_EXPERIENCIA: "CARTA DESLIGAMENTO - DISPENSA DURANTE EXPERIÊNCIA.docx",
        DISPENSA_DURANTE_EXPERIENCIA: "CARTA DESLIGAMENTO - DISPENSA DURANTE EXPERIÊNCIA.docx",

        TERMINO_EXPERIENCIA: "CARTA DESLIGAMENTO - TÉRMINO EXPERIÊNCIA.docx",
        TERMINO_PRAZO_DETERMINADO: "CARTA DESLIGAMENTO - TÉRMINO PRAZO DETERMINADO.docx"
    };

    if (files[code]) {
        return files[code];
    }

    return "";
}

function getLetterConfig(letterCode, templateDocumentId) {
    var code = normalizeCode(letterCode);

    var colaborador = getFirstCardValue(["txt_colaborador_selecionado"]);

    var secao = getFirstCardValue([
        "txt_secao_colaborador",
        "txt_secao"
    ]);

    var dataAdmissao = getFirstCardValue(["hd_admissao_colab"]);
    var dataPrevisaoDesligamento = getFirstCardValue(["dt_previsao_desligamento"]);

    var configs = {
        ACORDO_PARTES: {
            name: "ACORDO ENTRE AS PARTES",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_ADMISSAO: String(formatDateBR(dataAdmissao || "")),
                DATA_DESLIGAMENTO: String(formatDateBR(dataPrevisaoDesligamento || "")),
                DATA_COMUNICACAO: String(formatDateBR(dataPrevisaoDesligamento || ""))
            }
        },

        ACORDO_ENTRE_AS_PARTES: {
            name: "ACORDO ENTRE AS PARTES",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_ADMISSAO: String(formatDateBR(dataAdmissao || "")),
                DATA_DESLIGAMENTO: String(formatDateBR(dataPrevisaoDesligamento || "")),
                DATA_COMUNICACAO: String(formatDateBR(dataPrevisaoDesligamento || ""))
            }
        },

        AVISO_INDENIZADO: {
            name: "AVISO INDENIZADO",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_DESLIGAMENTO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_ai_desligamento",
                    "dt_previsao_desligamento"
                ]) || ""))
            }
        },

        AVISO_TRABALHADO: {
            name: "AVISO TRABALHADO",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_DESLIGAMENTO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_at_desligamento",
                    "dt_previsao_desligamento"
                ]) || "")),
                DATA_COMUNICACAO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_at_inicio_aviso"
                ]) || ""))
            }
        },

        DISPENSA_CONTRATO_DETERMINADO: {
            name: "DISPENSA DURANTE CONTRATO DETERMINADO",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_COMUNICACAO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_dcd_desligamento",
                    "dt_previsao_desligamento"
                ]) || "")),
                DATA_FIM_CONTRATO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_dcd_fim_contrato"
                ]) || ""))
            }
        },

        DISPENSA_DURANTE_CONTRATO_DETERMINADO: {
            name: "DISPENSA DURANTE CONTRATO DETERMINADO",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_COMUNICACAO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_dcd_desligamento",
                    "dt_previsao_desligamento"
                ]) || "")),
                DATA_FIM_CONTRATO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_dcd_fim_contrato"
                ]) || ""))
            }
        },

        DISPENSA_EXPERIENCIA: {
            name: "DISPENSA DURANTE EXPERIÊNCIA",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_COMUNICACAO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_de_desligamento",
                    "dt_previsao_desligamento"
                ]) || "")),
                DATA_FIM_CONTRATO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_de_fim_contrato"
                ]) || ""))
            }
        },

        DISPENSA_DURANTE_EXPERIENCIA: {
            name: "DISPENSA DURANTE EXPERIÊNCIA",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_COMUNICACAO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_de_desligamento",
                    "dt_previsao_desligamento"
                ]) || "")),
                DATA_FIM_CONTRATO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_de_fim_contrato"
                ]) || ""))
            }
        },

        TERMINO_EXPERIENCIA: {
            name: "TÉRMINO EXPERIÊNCIA",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_ADMISSAO: String(formatDateBR(dataAdmissao || "")),
                DATA_DESLIGAMENTO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_te_desligamento",
                    "dt_previsao_desligamento"
                ]) || "")),
                PRAZO_CONTRATO: String(getFirstCardValue([
                    "nr_carta_te_prazo_contrato"
                ]) || ""),
                DATA_COMUNICACAO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_te_desligamento",
                    "dt_previsao_desligamento"
                ]) || ""))
            }
        },

        TERMINO_PRAZO_DETERMINADO: {
            name: "TÉRMINO PRAZO DETERMINADO",
            templateDocumentId: templateDocumentId,
            variables: {
                NOME_COLABORADOR: String(colaborador || ""),
                SECAO: String(secao || ""),
                DATA_ADMISSAO: String(formatDateBR(dataAdmissao || "")),
                DATA_DESLIGAMENTO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_tpd_desligamento",
                    "dt_previsao_desligamento"
                ]) || "")),
                PRAZO_CONTRATO: String(getFirstCardValue([
                    "nr_carta_tpd_prazo_contrato"
                ]) || ""),
                DATA_COMUNICACAO: String(formatDateBR(getFirstCardValue([
                    "dt_carta_tpd_desligamento",
                    "dt_previsao_desligamento"
                ]) || ""))
            }
        }
    };

    if (!configs[code]) {
        return errorResult("Configuração da carta não encontrada para o código: " + code);
    }

    return {
        success: true,
        data: configs[code]
    };
}

function getNoticeEmailVariables() {
    return {
        SOLICITANTE: String(getFirstCardValue([
            "txt_dados_nome_solicit",
            "txt_solicitante",
            "solicitante"
        ]) || ""),

        NOME_SOLICITANTE: String(getFirstCardValue([
            "txt_dados_nome_solicit",
            "txt_solicitante",
            "solicitante"
        ]) || ""),

        COLABORADOR: String(getFirstCardValue([
            "txt_colaborador_selecionado"
        ]) || ""),

        NOME_COLABORADOR: String(getFirstCardValue([
            "txt_colaborador_selecionado"
        ]) || ""),

        PROCESSO: String(getValue("WKNumProces") || ""),

        DATA_DESLIGAMENTO: String(formatDateBR(getFirstCardValue([
            "dt_previsao_desligamento",
            "dt_carta_ai_desligamento",
            "dt_carta_at_desligamento"
        ])))
    };
}

function generateNoticeDocument(letterCode) {
    var templateName = "E-MAIL - " + normalizeLetterName(letterCode);

    var templateDoc = getGedDocumentByName(
        FOLDER_TEMPLATES_EMAIL_DOCX,
        templateName
    );

    if (!templateDoc.success) {
        return errorResult(templateDoc.message);
    }

    var fileName =
        templateName +
        " - " +
        sanitizeFileName(hAPI.getCardValue("txt_colaborador_selecionado")) +
        ".docx";

    return generateDocxFromGedTemplate(
        templateDoc.data.documentId,
        fileName,
        getNoticeEmailVariables()
    );
}

/* =========================================================
 * API DOCX LEGADO
 * ========================================================= */

function generateDocxFromGedTemplate(templateDocumentId, fileName, variables) {
    var templateResult = getTemplateBase64FromGed(templateDocumentId);

    if (!templateResult.success) {
        return errorResult(templateResult.message);
    }

    var payload = {
        fileName: fileName,
        templateBase64: String(templateResult.base64),
        variables: variables
    };

    hAPI.setCardValue("hd_payload_ultima_geracao_docx", JSONUtil.toJSON(payload));

    var apiResult = callWordBase64Api(payload);

    if (!apiResult.success) {
        return errorResult(apiResult.message);
    }

    return {
        success: true,
        data: {
            fileName: apiResult.data.fileName || fileName,
            base64: apiResult.data.base64
        }
    };
}

function callWordBase64Api(payload) {
    try {
        var clientService = fluigAPI.getAuthorizeClientService();

        var data = {
            companyId: String(getValue("WKCompany")),
            serviceCode: "API_FLUIG",
            endpoint: WORD_DOCX_BASE64_ENDPOINT,
            method: "post",
            timeoutService: "120",
            headers: {
                "Content-Type": "application/json"
            },
            params: payload
        };

        var response = clientService.invoke(JSONUtil.toJSON(data));

        if (!response) {
            return errorResult("clientService.invoke retornou null.");
        }

        if (!response.getResult()) {
            return errorResult("Sem resposta da API Spring.");
        }

        var result = String(response.getResult());

        if (result.indexOf("<html") >= 0 || result.indexOf("<!DOCTYPE") >= 0) {
            return errorResult("API retornou HTML em vez de JSON. Retorno: " + result);
        }

        var parsed = JSON.parse(result);

        if (parsed.status && String(parsed.status).toUpperCase() == "ERROR") {
            return errorResult(parsed.message || "Erro retornado pela API Spring.");
        }

        if (!parsed.base64) {
            return errorResult("API não retornou base64 do documento.");
        }

        return {
            success: true,
            data: parsed
        };

    } catch (e) {
        return errorResult("Erro inesperado em callWordBase64Api: " + String(e));
    }
}

/* =========================================================
 * GED
 * ========================================================= */

function getTemplateBase64FromGed(documentId) {
    try {
        var constraints = [];

        constraints.push(DatasetFactory.createConstraint(
            "documentId",
            documentId,
            documentId,
            ConstraintType.MUST
        ));

        var ds = DatasetFactory.getDataset(
            "ds_get_ged_file_base64",
            null,
            constraints,
            null
        );

        if (!ds) {
            return errorResult("Dataset ds_get_ged_file_base64 retornou null.");
        }

        if (ds.rowsCount == 0) {
            return errorResult("Dataset ds_get_ged_file_base64 não retornou dados.");
        }

        var status = ds.getValue(0, "status");
        var message = ds.getValue(0, "message");

        if (status && status != "SUCCESS" && status != "success") {
            return errorResult("Erro ao buscar template no GED: " + message);
        }

        var base64 = ds.getValue(0, "base64");

        if (isEmpty(base64)) {
            return errorResult("Dataset ds_get_ged_file_base64 não retornou base64.");
        }

        return {
            success: true,
            base64: base64
        };

    } catch (e) {
        return errorResult("Erro inesperado em getTemplateBase64FromGed: " + String(e));
    }
}

function getGedDocumentByName(folderId, documentName) {
    try {
        var constraints = [
            DatasetFactory.createConstraint("DOC_PAI", folderId, folderId, ConstraintType.MUST),
            DatasetFactory.createConstraint("NOME_DOC", documentName, documentName, ConstraintType.MUST)
        ];

        var ds = DatasetFactory.getDataset("dts_getDocumento", null, constraints, null);

        if (!ds || ds.rowsCount == 0) {
            return errorResult("Documento não encontrado no GED. Pasta: " + folderId + " | Nome: " + documentName);
        }

        var documentId = ds.getValue(0, "NR_DOCUMENTO");
        var documentNameGed = ds.getValue(0, "DS_PRINCIPAL_DOCUMENTO");

        if (isEmpty(documentId)) {
            return errorResult("Documento encontrado, mas NR_DOCUMENTO está vazio. Nome: " + documentName);
        }

        return {
            success: true,
            data: {
                documentId: documentId,
                documentName: documentNameGed
            }
        };

    } catch (e) {
        return errorResult("Erro inesperado em getGedDocumentByName: " + String(e));
    }
}

function saveDocumentToGED(parentFolder, fileName, base64, description) {
    try {
        var constraints = [];

        constraints.push(DatasetFactory.createConstraint("parentFolder", parentFolder, parentFolder, ConstraintType.MUST));
        constraints.push(DatasetFactory.createConstraint("fileName", fileName, fileName, ConstraintType.MUST));
        constraints.push(DatasetFactory.createConstraint("base64", base64, base64, ConstraintType.MUST));
        constraints.push(DatasetFactory.createConstraint("description", description, description, ConstraintType.MUST));

        var ds = DatasetFactory.getDataset("dts_salva_doc_ged", null, constraints, null);

        if (!ds) {
            return errorResult("Dataset dts_salva_doc_ged retornou null.");
        }

        if (ds.rowsCount == 0) {
            return errorResult("Dataset dts_salva_doc_ged não retornou dados.");
        }

        var status = ds.getValue(0, "status");
        var message = ds.getValue(0, "message");

        if (status != "success" && status != "SUCCESS") {
            return errorResult("Erro ao salvar no GED: " + message);
        }

        return {
            success: true,
            data: {
                documentId: ds.getValue(0, "documentId"),
                version: ds.getValue(0, "version"),
                fileName: ds.getValue(0, "fileName")
            }
        };

    } catch (e) {
        return errorResult("Erro inesperado em saveDocumentToGED: " + String(e));
    }
}

function appendGeneratedDocument(documentResult) {
    try {
        if (!documentResult || !documentResult.documentId) {
            return errorResult("appendGeneratedDocument: documentId não encontrado no retorno do GED.");
        }

        var currentValue = hAPI.getCardValue("hd_docs_carta_gerados");
        var documentId = String(documentResult.documentId);

        if (!currentValue || String(currentValue).trim() == "") {
            hAPI.setCardValue("hd_docs_carta_gerados", documentId);
        } else {
            hAPI.setCardValue("hd_docs_carta_gerados", currentValue + "," + documentId);
        }

        return {
            success: true
        };

    } catch (e) {
        return errorResult("Erro inesperado em appendGeneratedDocument: " + String(e));
    }
}

/* =========================================================
 * RENDER TEMPLATE / UTIL
 * ========================================================= */

function renderTemplate(template, variables) {
    var html = String(template || "");

    if (!variables) {
        return html;
    }

    for (var key in variables) {
        if (!variables.hasOwnProperty(key)) {
            continue;
        }

        var value = escapeHtml(String(variables[key] || ""));

        html = replaceAll(html, "${" + key + "}", value);
        html = replaceAll(html, "<" + key + ">", value);
        html = replaceAll(html, "${" + key + "!''}", value);
    }

    return html;
}

function replaceAll(text, search, replacement) {
    return String(text || "").split(search).join(replacement);
}

function escapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function decodeBase64ToString(base64) {
    try {
        var bytes = Packages.java.util.Base64.getDecoder().decode(String(base64 || ""));
        return String(new java.lang.String(bytes, "UTF-8"));
    } catch (e) {
        throw "Erro ao decodificar base64 para texto UTF-8: " + String(e);
    }
}

function isLetterGenerationOptional(letterCode) {
    var code = normalizeCode(letterCode);

    return code == "PEDIDO_DEMISSAO"
        || code == "ESTAGIARIO";
}

function normalizeLetterName(letterCode) {
    var code = normalizeCode(letterCode);

    var names = {
        JUSTA_CAUSA: "JUSTA CAUSA",
        AVISO_INDENIZADO: "AVISO INDENIZADO",
        AVISO_TRABALHADO: "AVISO TRABALHADO",

        ACORDO_PARTES: "ACORDO ENTRE AS PARTES",
        ACORDO_ENTRE_AS_PARTES: "ACORDO ENTRE AS PARTES",

        DISPENSA_CONTRATO_DETERMINADO: "DISPENSA DURANTE CONTRATO DETERMINADO",
        DISPENSA_DURANTE_CONTRATO_DETERMINADO: "DISPENSA DURANTE CONTRATO DETERMINADO",

        DISPENSA_EXPERIENCIA: "DISPENSA DURANTE EXPERIÊNCIA",
        DISPENSA_DURANTE_EXPERIENCIA: "DISPENSA DURANTE EXPERIÊNCIA",

        TERMINO_EXPERIENCIA: "TÉRMINO EXPERIÊNCIA",
        TERMINO_PRAZO_DETERMINADO: "TÉRMINO PRAZO DETERMINADO",

        PEDIDO_DEMISSAO: "PEDIDO DE DEMISSÃO",
        ESTAGIARIO: "ESTAGIÁRIO"
    };

    if (names[code]) {
        return names[code];
    }

    return String(letterCode || "").replace(/_/g, " ");
}

function normalizeCode(value) {
    return String(value || "")
        .toUpperCase()
        .replace(/[ÁÀÃÂÄ]/g, "A")
        .replace(/[ÉÈÊË]/g, "E")
        .replace(/[ÍÌÎÏ]/g, "I")
        .replace(/[ÓÒÕÔÖ]/g, "O")
        .replace(/[ÚÙÛÜ]/g, "U")
        .replace(/[Ç]/g, "C")
        .replace(/\s+/g, "_")
        .trim();
}

function setGenerationError(message) {
    hAPI.setCardValue("hd_status_geracao_carta", "ERRO");
    hAPI.setCardValue("hd_erro_geracao_carta", String(message || "Erro não identificado."));

    log.error("[servicetask33] ERRO:");
    log.error(String(message || "Erro não identificado."));

    return;
}

function errorResult(message) {
    return {
        success: false,
        message: String(message || "Erro não identificado.")
    };
}

function isEmpty(value) {
    return value == null || String(value).trim() == "";
}

function getFirstCardValue(fields) {
    if (!fields || fields.length == 0) {
        return "";
    }

    for (var i = 0; i < fields.length; i++) {
        var fieldName = fields[i];
        var value = hAPI.getCardValue(fieldName);

        if (value != null && String(value).trim() != "") {
            return String(value).trim();
        }
    }

    return "";
}

function sanitizeFileName(value) {
    if (!value) {
        return "SEM_NOME";
    }

    return String(value)
        .toUpperCase()
        .replace(/[ÁÀÃÂÄ]/g, "A")
        .replace(/[ÉÈÊË]/g, "E")
        .replace(/[ÍÌÎÏ]/g, "I")
        .replace(/[ÓÒÕÔÖ]/g, "O")
        .replace(/[ÚÙÛÜ]/g, "U")
        .replace(/[Ç]/g, "C")
        .replace(/[áàãâä]/g, "A")
        .replace(/[éèêë]/g, "E")
        .replace(/[íìîï]/g, "I")
        .replace(/[óòõôö]/g, "O")
        .replace(/[úùûü]/g, "U")
        .replace(/[ç]/g, "C")
        .replace(/[\\/:*?"<>|]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function formatDateBR(value) {
    if (!value) {
        return "";
    }

    var text = String(value).trim();

    if (text == "") {
        return "";
    }

    if (text.indexOf("/") >= 0) {
        return text;
    }

    if (text.indexOf("T") > -1) {
        text = text.split("T")[0];
    }

    if (text.indexOf(" ") > -1) {
        text = text.split(" ")[0];
    }

    var parts = text.split("-");

    if (parts.length == 3) {
        return parts[2] + "/" + parts[1] + "/" + parts[0];
    }

    return text;
}