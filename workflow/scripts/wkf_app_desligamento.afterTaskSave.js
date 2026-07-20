/**
 * ======
 *  Infra utils
 * ======
 */

function _now() {
    return new Date().getTime();
}

function _tag() {
    return "[afterTaskSave]";
}

function _info(msg) {
    log.info(_tag() + " " + msg);
}

function _err(msg) {
    log.info(_tag() + " ERROR: " + msg);
}

function getStr(name, defVal) {
    var v = hAPI.getCardValue(name);
    return (v == null ? defVal || "" : "" + v).trim();
}

/**
 * ======
 *  Atividades
 * ======
 */

var ATIV_INICIO_0 = "0";
var ATIV_INICIO_1 = "1";
var ATIV_INICIO_4 = "4";

var ATIV_ENVIO_CHECKLIST = "5";
var ATIV_FORMULARIO_RESCISAO = "15";
var ATIV_CHECKLIST_CONCLUIDO = "15";
var ATIV_ENVIO_CARTA_RESCISAO = "33";
var ATIV_NOTIFICAR_GESTOR = "55";

/**
 * ======
 *  Grupos / E-mails
 * ======
 */

var GRUPO_EMAIL_RESCISAO = "g_dp";
var GRUPO_EMAIL_CIPA = "g_cipa";
var EMAIL_GESTOR = getStr("txt_gestor");
var EMAIL_ASO = "aso@arcadis.com";

var CAMPO_EMAIL_COPIA = "txt_email_copia_aso";

var EQUIPES_CHECKLIST = [
    {
        nome: "Acervo Técnico",
        grupo: "g_acervo_tecnico",
        flag: "hd_email_checklist_acervo"
    },
    {
        nome: "Financeiro",
        grupo: "g_financeiro",
        flag: "hd_email_checklist_finan"
    },
    {
        nome: "T.I.",
        grupo: "g_ti",
        flag: "hd_email_checklist_ti"
    },
    {
        nome: "Telefonia",
        grupo: "g_telefonia",
        flag: "hd_email_checklist_telef"
    },
    {
        nome: "Administrativo",
        grupo: "g_administrativo",
        flag: "hd_email_checklist_administ"
    }
];

var LINK_APP_RESCISAO = "https://arcadislogos187305.fluig.cloudtotvs.com.br/portal/p/1/pageworkflowview?app_ecm_workflowview_detailsProcessInstanceId={processId}";

function createEmailList() {
    return new java.util.ArrayList();
}

function addEmail(list, email) {
    if (email != null && String(email).trim() != "") {
        list.add(String(email).trim());
    }
}

function addGroupEmails(targetList, groupCode) {
    if (!groupCode || String(groupCode).trim() == "") return;

    var groupEmails = RecipientsService.groupToEmails(groupCode);

    for (var i = 0; i < groupEmails.size(); i++) {
        targetList.add(groupEmails.get(i));
    }
}

function getEmailsFromField(fieldName) {
    var value = getStr(fieldName);
    var emails = [];

    if (value == "") return emails;

    var parts = value.split(/[;,]/);

    for (var i = 0; i < parts.length; i++) {
        var email = String(parts[i]).trim();

        if (email != "") {
            emails.push(email);
        }
    }

    return emails;
}

function getProcessLink() {
    var proc = "" + getValue("WKNumProces");
    var companyId = "" + getValue("WKCompany");

    return LINK_APP_RESCISAO
        .replace(/\{processId\}/g, proc)
        .replace(/\{companyId\}/g, companyId);
}

function getToday() {
    var d = new Date();

    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1);
    var dd = String(d.getDate());

    if (mm.length == 1) mm = "0" + mm;
    if (dd.length == 1) dd = "0" + dd;

    return yyyy + "-" + mm + "-" + dd;
}

function formatDateBR(value) {
    if (value == null) return "";

    var text = String(value).trim();

    if (text == "") return "";

    // Se já estiver no formato DD/MM/AAAA
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(text)) {
        return text;
    }

    // Se vier com hora: AAAA-MM-DDTHH:mm:ss ou AAAA-MM-DD HH:mm:ss
    if (text.indexOf("T") > -1) {
        text = text.split("T")[0];
    }

    if (text.indexOf(" ") > -1) {
        text = text.split(" ")[0];
    }

    // Formato AAAA-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
        var parts = text.split("-");
        return parts[2] + "/" + parts[1] + "/" + parts[0];
    }

    return text;
}

function getDateStr(name) {
    var value = getStr(name);

    if (value == "") {
        return "";
    }

    return formatDateBR(value);
}

function getTodayBR() {
    return formatDateBR(getToday());
}

var RecipientsService = {
    groupToEmails: function (groupCode) {
        var t0 = _now();
        _info("RecipientsService.groupToEmails('" + groupCode + "') iniciando...");

        var emails = new java.util.ArrayList();

        try {
            var c = DatasetFactory.createConstraint(
                "GRUPO",
                groupCode,
                groupCode,
                ConstraintType.MUST
            );

            var ds = DatasetFactory.getDataset("dts_usuarios_grupo", null, [c], null);
            var rows = ds && ds.rowsCount ? ds.rowsCount : 0;

            _info("Dataset dts_usuarios_grupo rows=" + rows);

            if (rows > 0) {
                for (var i = 0; i < rows; i++) {
                    var e = ds.getValue(i, "EMAIL");

                    if (e != null && String(e).trim() != "") {
                        emails.add(String(e).trim());
                    }
                }
            }
        } catch (e) {
            _err("RecipientsService.groupToEmails falhou: " + e);
        }

        _info(
            "RecipientsService.groupToEmails('" +
            groupCode +
            "') => " +
            emails.size() +
            " emails (" +
            (_now() - t0) +
            "ms)"
        );

        return emails;
    }
};

/**
 * ======
 *  Config SMTP
 * ======
 */
function getEmailConfig() {
    _info("getEmailConfig() lendo dts_frm_parametros...");

    var t0 = _now();

    // var constraints = [
    //     DatasetFactory.createConstraint("metadata#active", true, true, ConstraintType.MUST)
    // ];

    // Ordena trazendo o mais recente primeiro
    // var sorting = [
    //     "metadata#id;desc",
    //     "metadata#version;desc"
    // ];

    var ds = DatasetFactory.getDataset(
        "dts_frm_parametros",
        null,
        null,
        null
    );

    if (!ds || ds.rowsCount == 0) {
        throw "Dataset dts_frm_parametros vazio ou não encontrado";
    }

    var cfg = {
        host: ds.getValue(0, "txt_smtp_host"),
        port: ds.getValue(0, "txt_smtp_port"),
        username: ds.getValue(0, "txt_smtp_username"),
        password: ds.getValue(0, "txt_smtp_password"),
        from: ds.getValue(0, "txt_smtp_from")
    };

    _info(
        "getEmailConfig() ok (" +
        (_now() - t0) +
        "ms) host=" +
        cfg.host +
        " port=" +
        cfg.port +
        " from=" +
        cfg.from
    );

    return cfg;
}

/**
 * ======
 *  Mailer
 * ======
 */

var Mailer = (function () {
    var cfg;

    try {
        cfg = getEmailConfig();
    } catch (e) {
        _err("Mailer init falhou: " + e);
    }

    return {
        sendHtml: function (toList, ccList, bccList, subject, html) {
            if (!cfg) {
                _err("Mailer.sendHtml abortado: cfg ausente");
                return;
            }

            if (!toList || toList.size() == 0) {
                _err("Mailer.sendHtml abortado: nenhum destinatário informado");
                return;
            }

            var t0 = _now();

            _info(
                "Mailer.sendHtml(to=" +
                toList.size() +
                ", cc=" +
                (ccList ? ccList.length : 0) +
                ", bcc=" +
                (bccList ? bccList.length : 0) +
                ") subject='" +
                subject +
                "'"
            );

            var props = new java.util.Properties();
            props.put("mail.transport.protocol", "smtp");
            props.put("mail.host", cfg.host);
            props.put("mail.smtp.auth", "true");
            props.put("mail.smtp.port", cfg.port);
            props.put("mail.smtp.starttls.enable", "true");

            var session = javax.mail.Session.getInstance(props, null);
            var message = new javax.mail.internet.MimeMessage(session);

            message.setFrom(new javax.mail.internet.InternetAddress(cfg.from));

            for (var j = 0; j < toList.size(); j++) {
                message.addRecipient(
                    javax.mail.Message.RecipientType.TO,
                    new javax.mail.internet.InternetAddress(toList.get(j))
                );
            }

            if (ccList && ccList.length) {
                for (var i = 0; i < ccList.length; i++) {
                    message.addRecipient(
                        javax.mail.Message.RecipientType.CC,
                        new javax.mail.internet.InternetAddress(ccList[i])
                    );
                }
            }

            if (bccList && bccList.length) {
                for (var k = 0; k < bccList.length; k++) {
                    message.addRecipient(
                        javax.mail.Message.RecipientType.BCC,
                        new javax.mail.internet.InternetAddress(bccList[k])
                    );
                }
            }

            message.setSubject(subject);

            var bodyPart = new javax.mail.internet.MimeBodyPart();
            bodyPart.setContent(html, "text/html; charset=utf-8");

            var mp = new javax.mail.internet.MimeMultipart("mixed");
            mp.addBodyPart(bodyPart);

            message.setContent(mp);

            var transport = session.getTransport("smtp");

            try {
                transport.connect(cfg.host, cfg.username, cfg.password);
                transport.sendMessage(message, message.getAllRecipients());

                _info("Mailer.sendHtml concluído (" + (_now() - t0) + "ms)");
            } catch (e) {
                _err("Mailer.sendHtml falhou: " + e);
                throw e;
            } finally {
                try {
                    transport.close();
                } catch (e2) {}
            }
        }
    };
})();

/**
 * ======
 *  Base HTML
 * ======
 */

function montaBaseEmail(conteudo) {
    var html = "";

    html += '<div style="background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#000;">';
    html += '<div style="max-width:600px;margin:0 auto;padding:20px;">';
    html += '<div style="border-top:2px solid #f47c3c;border-bottom:2px solid #f47c3c;text-align:center;padding:16px 0;margin-bottom:40px;">';
    html += '<h1 style="font-size:48px;margin:0;color:#222;letter-spacing:1px;">ARCADIS</h1>';
    html += '</div>';
    html += conteudo;
    html += '</div>';
    html += '</div>';

    return html;
}

/**
 * ======
 *  Templates
 * ======
 */

function montaEmailRescisao() {
    var solicitante = getStr("txt_dados_nome_solicit");
    var colaborador = getStr("txt_colaborador_selecionado");

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Rescisão de Contrato</h2>';
    html += '<p>Olá,</p>';
    html += '<p>Uma nova solicitação de rescisão foi criada.</p>';
    html += '<p>Solicitante: ' + solicitante + '</p>';
    html += '<p>Colaborador(a): ' + colaborador + '</p>';
    html += '<br>';
    html += '<p>Acesse o App de Rescisão de Contratos no link abaixo<br>para ver todos os detalhes.</p>';
    html += '<p><a href="' + getProcessLink() + '" style="color:#f47c3c;text-decoration:underline;">Clique aqui para Acessar o Sistema</a></p>';
    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailLogCipa() {
    var solicitante =getStr("txt_dados_nome_solicit");
    var colaborador = getStr("txt_colaborador_selecionado");
    var logBuscaCipa = getStr("log_busca_cipa");

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Rescisão de Contrato</h2>';
    html += '<p>Olá,</p>';
    html += '<p>Uma nova solicitação de rescisão foi criada.</p>';
    html += '<p>Solicitante: ' + solicitante + '</p>';
    html += '<p>Colaborador(a): ' + colaborador + '</p>';
    html += '<p>' + logBuscaCipa + '</p>';
    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailChecklistEquipe(nomeEquipe) {
    var solicitante =getStr("txt_dados_nome_solicit");
    var colaborador = getStr("txt_colaborador_selecionado");

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Rescisão de Contrato</h2>';
    html += '<p>Olá,</p>';
    html += '<p>Uma nova solicitação de rescisão foi criada.</p>';
    html += '<p>Solicitante: ' + solicitante + '</p>';
    html += '<p>Colaborador(a): ' + colaborador + '</p>';
    html += '<br>';
    html += '<p>Acesse o App de Rescisão de Contratos no link abaixo<br>';
    html += 'para ver todos os detalhes e preencher o checklist da<br>';
    html += 'Equipe do ' + nomeEquipe + '.</p>';
    html += '<p><a href="' + getProcessLink() + '" style="color:#f47c3c;text-decoration:underline;">Clique aqui para Acessar o Sistema</a></p>';
    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailFinanceiroFinal() {
    var solicitante = getStr("txt_dados_nome_solicit");
    var colaborador = getStr("txt_colaborador_selecionado");

    var possuiCartao = formatYesNo(
        getStr("rd_possui_cartao_corporativo")
    );
    var pendenciaCartao = formatYesNo(
        getStr("rd_possui_pendencia_cartao")
    );
    var pendenciaAdiantamento = formatYesNo(
        getStr("rd_possui_pendencia_adiantamento")
    );

    var observacoes = getStr("txta_obs_financeiro");

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Rescisão de Contrato</h2>';
    html += '<p>Olá,</p>';
    html += '<p>O checklist Financeiro desta solicitação foi finalizado.</p>';
    html += '<p>Solicitante: ' + solicitante + '</p>';
    html += '<p>Colaborador(a): ' + colaborador + '</p>';
    html += '<p>Possui Cartão Corporativo ? ' + possuiCartao + '</p>';
    html += '<p>Possui pendência no cartão ? ' + pendenciaCartao + '</p>';
    html += '<p>Possui pendência de adiantamento ? ' + pendenciaAdiantamento + '</p>';
    html += '<p>Observações: ' + observacoes + '</p>';
    html += '<p><a href="' + getProcessLink() + '" style="color:#f47c3c;text-decoration:underline;">Clique aqui para Acessar o Sistema</a></p>';
    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailFormularioRescisao() {
    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Rescisão de Contrato</h2>';
    html += '<p style="text-align:center;font-weight:bold;text-decoration:underline;">CHECKLIST CONCLUÍDO</p>';
    html += '<p style="text-align:center;font-weight:bold;">PREENCHA O FORMULÁRIO DE RESCISÃO</p>';
    html += '<p>Acesse o app, entre em “Minhas solicitações” e clique em <b>Preencher formulário</b>.</p>';
    html += '<p><a href="' + getProcessLink() + '" style="color:#f47c3c;text-decoration:underline;">Clique aqui para Acessar o Sistema</a></p>';
    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailCartaRescisao() {
    var solicitante =getStr("txt_dados_nome_solicit");
    var colaborador = getStr("txt_colaborador_selecionado");

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Rescisão de Contrato</h2>';
    html += '<p>Olá,</p>';
    html += '<p>Uma solicitação foi enviada para geração da carta de rescisão.</p>';
    html += '<p>Solicitante: ' + solicitante + '</p>';
    html += '<p>Colaborador(a): ' + colaborador + '</p>';
    html += '<br>';
    html += '<p>Acesse o App de Rescisão de Contratos no link abaixo<br>para ver todos os detalhes.</p>';
    html += '<p><a href="' + getProcessLink() + '" style="color:#f47c3c;text-decoration:underline;">Clique aqui para Acessar o Sistema</a></p>';
    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailNotificarGestor() {
    var gestor = getStr("txt_gestor");
    var colaborador = getStr("txt_colaborador_selecionado");

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Rescisão de Contrato</h2>';
    html += '<p>Olá, ' + gestor + '</p>';
    html += '<p>Até o momento, o colaborador(a) ' + colaborador + ' não fez a devolução do computador corporativo.</p>';
    html += '<p>Contate-o <b>imediatamente</b> para realizar sua entrega nas próximas 48 horas.</p>';
    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailFormularioASO() {
    var colaborador = getStr("txt_colaborador_selecionado");
    var cargo = getStr("txt_cargo_colaborador");
    var gestor = getStr("txt_gestor");

    var dataExame = getDateStr("dt_preferencia_exame");
    var cidadeExame = getStr("txt_cidade_exame");
    var exameRac = getStr("txt_exame_rac");
    var centroCusto = getStr("txt_centro_custo_aso");
    var observacoes = getStr("txta_obs_aso");

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Solicitação de Agendamento de ASO</h2>';
    html += '<p>Olá,</p>';
    html += '<p>Segue solicitação de agendamento de ASO demissional.</p>';

    html += '<h3 style="color:#f47c3c;">Dados do Colaborador</h3>';
    html += '<p><b>Colaborador(a):</b> ' + colaborador + '</p>';
    html += '<p><b>Cargo:</b> ' + cargo + '</p>';
    html += '<p><b>Gestor:</b> ' + gestor + '</p>';

    html += '<h3 style="color:#f47c3c;">Dados do Exame</h3>';
    html += '<p><b>Tipo de exame:</b> Demissional</p>';
    html += '<p><b>Data de preferência:</b> ' + dataExame + '</p>';
    html += '<p><b>Cidade do exame:</b> ' + cidadeExame + '</p>';
    html += '<p><b>Exame RAC:</b> ' + exameRac + '</p>';
    html += '<p><b>Centro de Custo:</b> ' + centroCusto + '</p>';
    html += '<p><b>Observações:</b> ' + observacoes + '</p>';

    html += '<br>';
    html += '<p><a href="' + getProcessLink() + '" style="color:#f47c3c;text-decoration:underline;">Clique aqui para acessar a solicitação</a></p>';
    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function formatYesNo(value) {
    return value == "sim" ? "Sim" : "Não";
}

function afterTaskSave(colleagueId, nextSequenceId, userList) {
    var TALL = _now();

    _info("afterTaskSave INICIO");

    try {
        var currState = "" + getValue("WKNumState");
        var nextState = "" + (nextSequenceId || getValue("WKNextState"));
        var proc = "" + getValue("WKNumProces");

        _info("Contexto proc=" + proc + " currState=" + currState + " nextState=" + nextState);

        var assunto = "Rescisão de Contrato - Solicitação " + proc;

        /**
         * Atividades 0, 1 ou 4
         * Envia para DP Rescisão e SSO/CIPA
         */
        if (
            currState == ATIV_INICIO_0 ||
            currState == ATIV_INICIO_1 ||
            currState == ATIV_INICIO_4
        ) {
            _info("Atividade inicial detectada. Enviando e-mails para Rescisão e CIPA.");

            if (getStr("hd_email_rescisao_princ") != "ENVIADO") {
                var toRescisao = RecipientsService.groupToEmails(GRUPO_EMAIL_RESCISAO);

                Mailer.sendHtml(
                    toRescisao,
                    [],
                    [],
                    assunto,
                    montaEmailRescisao()
                );

                hAPI.setCardValue("hd_email_rescisao_princ", "ENVIADO");
            } else {
                _info("E-mail de rescisão já enviado. Ignorando.");
            }

            if (getStr("hd_email_rescisao_cipa") != "ENVIADO") {
                var toCipa = RecipientsService.groupToEmails(GRUPO_EMAIL_CIPA);

                Mailer.sendHtml(
                    toCipa,
                    [],
                    [],
                    assunto,
                    montaEmailLogCipa()
                );

                hAPI.setCardValue("hd_email_rescisao_cipa", "ENVIADO");
            } else {
                _info("E-mail CIPA já enviado. Ignorando.");
            }

            return;
        }

        /**
         * Atividade 5
         * Envia 5 e-mails, um para cada equipe
         */
        if (currState == ATIV_ENVIO_CHECKLIST) {
            _info("Atividade 5 detectada. Enviando e-mails de checklist.");

            for (var i = 0; i < EQUIPES_CHECKLIST.length; i++) {
                var equipe = EQUIPES_CHECKLIST[i];

                if (getStr(equipe.flag) == "ENVIADO") {
                    _info("Checklist " + equipe.nome + " já enviado. Ignorando.");
                    continue;
                }

                var toEquipe = RecipientsService.groupToEmails(equipe.grupo);
                var assuntoEquipe = "Rescisão de Contrato - Checklist " + equipe.nome + " - Solicitação " + proc;

                Mailer.sendHtml(
                    toEquipe,
                    [],
                    [],
                    assuntoEquipe,
                    montaEmailChecklistEquipe(equipe.nome)
                );

                hAPI.setCardValue(equipe.flag, "ENVIADO");

                _info("E-mail checklist " + equipe.nome + " enviado.");
            }

            return;
        }

        /**
         * Atividade 15
         * Envia para DP Rescisão, Gestor, ASO e cópias informadas
         */
        if (currState == ATIV_FORMULARIO_RESCISAO) {
            _info("Atividade 15 detectada. Enviando e-mail do formulário de ASO.");

            if (getStr("hd_email_aso_formulario") == "ENVIADO") {
                _info("E-mail do formulário ASO já enviado. Ignorando.");
                return;
            }

            var toASO = createEmailList();

            addGroupEmails(toASO, GRUPO_EMAIL_RESCISAO);
            addEmail(toASO, EMAIL_GESTOR);
            addEmail(toASO, EMAIL_ASO);

            var emailsCopiaASO = getEmailsFromField(CAMPO_EMAIL_COPIA);

            var assuntoASO =
                "Rescisão de Contrato - Agendamento ASO - Solicitação " + proc;

            Mailer.sendHtml(
                toASO,
                emailsCopiaASO,
                [],
                assuntoASO,
                montaEmailFormularioASO()
            );

            hAPI.setCardValue("hd_email_aso_formulario", "ENVIADO");

            return;
        }

        /**
         * Quando último checklist for concluído
         * Atividade ainda não informada
         */
        if (ATIV_CHECKLIST_CONCLUIDO != "" && currState == ATIV_CHECKLIST_CONCLUIDO) {
            if (getStr("hd_email_formulario_resc") == "ENVIADO") {
                return;
            }

            var toFormulario = RecipientsService.groupToEmails(GRUPO_EMAIL_RESCISAO);
            var assuntoFormulario = "Rescisão de Contrato - Checklist concluído - Solicitação " + proc;

            Mailer.sendHtml(
                toFormulario,
                [],
                [],
                assuntoFormulario,
                montaEmailFormularioRescisao()
            );

            hAPI.setCardValue("hd_email_formulario_resc", "ENVIADO");

            return;
        }

        /**
         * Ao clicar no botão enviar para geração da carta
         * Atividade ainda não informada
         */
        if (ATIV_ENVIO_CARTA_RESCISAO != "" && currState == ATIV_ENVIO_CARTA_RESCISAO) {
            if (getStr("hd_email_carta_rescisao") == "ENVIADO") {
                return;
            }

            var toCarta = RecipientsService.groupToEmails(GRUPO_EMAIL_RESCISAO);

            Mailer.sendHtml(
                toCarta,
                [],
                [],
                "Rescisão de Contrato - Geração da carta - Solicitação " + proc,
                montaEmailCartaRescisao()
            );

            hAPI.setCardValue("hd_email_carta_rescisao", "ENVIADO");

            return;
        }

        /**
         * Botão Notificar Gestor
         * Atividade ainda não informada
         */
        if (currState == ATIV_NOTIFICAR_GESTOR && getStr("hd_acao_devolucao") == "NOTIFICAR_GESTOR") {
            var toGestor = createEmailList();

            addEmail(toGestor, EMAIL_GESTOR);

            Mailer.sendHtml(
                toGestor,
                [],
                [],
                "Rescisão de Contrato - Devolução de equipamento - Solicitação " + proc,
                montaEmailNotificarGestor()
            );

            hAPI.setCardValue("hd_email_notificar_gestor", "ENVIADO");
            hAPI.setCardValue("dt_ultima_notificacao_gestor", getTodayBR());

            return;
        }

        _info("Nenhuma regra de e-mail configurada para atividade " + currState);

    } catch (e) {
        _err("afterTaskSave catch: " + e);
    }

    _info("afterTaskSave FIM (" + (_now() - TALL) + "ms)");
}