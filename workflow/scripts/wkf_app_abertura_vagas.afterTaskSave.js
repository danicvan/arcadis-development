var ENV = "HML"; // HML ou PROD
var EMAIL_TESTE = "jean.carlos@arcadis.com";
var LOGO_ARCADIS_BASE64 = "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";

var GRUPO_EMAIL_ENGENHARIA = "g_engenharia";
var GRUPO_EMAIL_CARGOS_SALARIOS = "g_cargos_salarios";
var GRUPO_EMAIL_DIRETORIA = "g_diretoria";
var GRUPO_EMAIL_PROCESSO_SELETIVO = "g_processo_seletivo";
var GRUPO_EMAIL_TI = "g_ti";

var ATIV_GATEWAY_ENGENHARIA_113 = "113";
var ATIV_ENGENHARIA_115 = "115";
var ATIV_CARGOS_SALARIOS_5 = "5";
var ATIV_GATEWAY_APROVACAO_CS_7 = "7";
var ATIV_GATEWAY_GP_28 = "28";
var ATIV_GATEWAY_DIRETORIA_32 = "32";
var ATIV_ACEITE_CARTA_PROPOSTA_48 = "48";
var ATIV_ENVIAR_DOCUMENTOS_52 = "52";

var FLAG_EMAIL_GATEWAY_113 = "hd_email_eng_gateway";
var FLAG_EMAIL_GESTOR_ABERTURA = "hd_email_gestor_abertura";
var FLAG_EMAIL_APROV_BUL2 = "hd_email_aprov_bul2";
var FLAG_EMAIL_GP_DIRETORIA = "hd_email_gp_diretoria";
var FLAG_EMAIL_GP_PS = "hd_email_gp_ps";
var FLAG_EMAIL_DIRETORIA_PS = "hd_email_diretoria_ps";
var FLAG_EMAIL_TI_EQUIPAMENTOS = "hd_email_ti_equipamentos";
var FLAG_EMAIL_ADMISSAO_CANDIDATO = "hd_email_admissao_candidato";

var GED_ZIP_ADMISSAO_FOLDER_ID = "600";
var GED_ZIP_ADMISSAO_DOCUMENT_IDS_BY_REGIME = {
    clt: "",
    estagio: "",
    aprendiz: ""
};

var GED_ZIP_ADMISSAO_FILE_NAMES_BY_REGIME = {
    clt: "DOCUMENTOS - CLT.zip",
    estagio: "DOCUMENTOS - ESTAGIÁRIO.zip",
    aprendiz: "DOCUMENTOS - APRENDIZ.zip"
};

var MIME_ZIP = "application/zip";

var LINK_PORTAL_ABERTURA_VAGAS =
    "https://arcadislogos187305.fluig.cloudtotvs.com.br";

var LINK_SOLICITACAO_ABERTURA_VAGAS =
    "https://arcadislogos187305.fluig.cloudtotvs.com.br/portal/p/1/pageworkflowview?app_ecm_workflowview_detailsProcessInstanceId={processId}";

var LINK_APP_ABERTURA_VAGAS =
    "https://arcadislogos187305.fluig.cloudtotvs.com.br/portal/p/1/pageworkflowview?processID=wkf_app_abertura_vagas";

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

function _now() {
    return new Date().getTime();
}

function _tag() {
    return "[afterTaskSave][AberturaVagas]";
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

function getFirstStr(fields) {
    for (var i = 0; i < fields.length; i++) {
        var value = getStr(fields[i]);

        if (value != "") {
            return value;
        }
    }

    return "";
}

function isSim(value) {
    value = String(value || "").trim().toLowerCase();

    return (
        value == "sim" ||
        value == "s" ||
        value == "yes" ||
        value == "true" ||
        value == "1"
    );
}

function htmlEscape(value) {
    value = String(value || "");

    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function valueOrDash(value) {
    value = String(value || "").trim();

    if (value == "") {
        return "-";
    }

    return htmlEscape(value);
}

function createEmailList() {
    return new java.util.ArrayList();
}

function addEmail(list, email) {
    var safe = safeEmail(email, "email direto");

    if (safe != "") {
        list.add(safe);
    }
}

function addGroupEmails(targetList, groupCode) {
    if (!groupCode || String(groupCode).trim() == "") {
        return;
    }

    if (!isProd()) {
        addEmail(targetList, EMAIL_TESTE);
        log.info("[EMAIL_HML] Grupo bloqueado: " + groupCode);
        return;
    }

    var groupEmails = RecipientsService.groupToEmails(groupCode);

    for (var i = 0; i < groupEmails.size(); i++) {
        addEmail(targetList, groupEmails.get(i));
    }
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

function getEmailConfig() {
    _info("getEmailConfig() lendo dts_frm_parametros...");

    var t0 = _now();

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
                    new javax.mail.internet.InternetAddress(
                        safeEmail(toList.get(j), "TO")
                    )
                );
            }

            if (ccList && ccList.length) {
                for (var i = 0; i < ccList.length; i++) {
                    message.addRecipient(
                        javax.mail.Message.RecipientType.CC,
                        new javax.mail.internet.InternetAddress(
                            safeEmail(ccList[i], "CC")
                        )
                    );
                }
            }

            if (bccList && bccList.length) {
                for (var k = 0; k < bccList.length; k++) {
                    message.addRecipient(
                        javax.mail.Message.RecipientType.BCC,
                        new javax.mail.internet.InternetAddress(
                            safeEmail(bccList[k], "BCC")
                        )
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

function montaBaseEmail(conteudo) {
    var logoSrc = "data:image/png;base64," + LOGO_ARCADIS_BASE64;

    var html = "";

    html += '<div style="background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#000000;">';

    html += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border-collapse:collapse;">';
    html += '<tr>';
    html += '<td align="center" style="padding:20px 10px;">';

    html += '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;border-collapse:collapse;">';

    html += '<tr>';
    html += '<td align="center" style="border-top:2px solid #f47c3c;border-bottom:2px solid #f47c3c;padding:18px 0 16px 0;">';
    html += '<img src="' + logoSrc + '" width="221" height="33" alt="Arcadis" style="display:block;width:221px;max-width:221px;height:auto;border:0;outline:none;text-decoration:none;margin:0 auto;">';
    html += '</td>';
    html += '</tr>';

    html += '<tr>';
    html += '<td style="padding:38px 20px 20px 20px;font-size:14px;line-height:1.45;color:#000000;">';
    html += conteudo;
    html += '</td>';
    html += '</tr>';

    html += '</table>';

    html += '</td>';
    html += '</tr>';
    html += '</table>';

    html += '</div>';

    return html;
}

function montaEmailAberturaVagasAprovacao() {
    var cargo = getFirstStr([
        "ztxt_cargo_prop",
        "sl_cargo_proposto",
        "txt_cargo_aprovado"
    ]);

    var salario = getFirstStr([
        "txt_salario_prop",
        "txt_salario_proposto",
        "txt_salario_aprovado"
    ]);

    var projeto = getFirstStr([
        "txt_projeto_alocacao",
        "txta_desc_projeto"
    ]);

    var secao = getFirstStr([
        "ztxt_secao",
        "txt_secao"
    ]);

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Abertura de Vagas</h2>';

    html += '<p>Olá,</p>';
    html += '<p>Uma nova solicitação de <b>Abertura de Vagas</b> foi criada.</p>';

    html += '<p><b>Cargo:</b> ' + valueOrDash(cargo) + '</p>';
    html += '<p><b>Salário Proposto:</b> ' + valueOrDash(salario) + '</p>';
    html += '<p><b>Projeto:</b> ' + valueOrDash(projeto) + '</p>';
    html += '<p><b>Seção:</b> ' + valueOrDash(secao) + '</p>';

    html += '<br>';
    html += '<p>Acesse o sistema no link abaixo para ver todos os detalhes.</p>';

    html += '<p>';
    html += '<a href="' + LINK_APP_ABERTURA_VAGAS + '" style="color:#f47c3c;text-decoration:underline;">';
    html += 'Clique aqui para Acessar o Sistema';
    html += '</a>';
    html += '</p>';

    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailGestorAberturaVagas() {
    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Abertura de Vagas</h2>';

    html += '<p>Prezado(a) Gestor(a),</p>';

    html += '<p>';
    html += 'A partir da criação da vaga ela passa pela análise de Cargos e Salários e Diretorias ';
    html += '(de Área e de Pessoas).';
    html += '</p>';

    html += '<p>';
    html += 'Após aprovações, a vaga seguirá com a etapa de <b>Processo Seletivo</b> e a equipe de ';
    html += '<b style="color:#f47c3c;">Talent Acquisition</b> conduzirá os seguintes passos:';
    html += '</p>';

    html += '<ul style="padding-left:20px;margin-top:0;">';
    html += '<li>Alinhamento do perfil da vaga com o Requisitante;</li>';
    html += '<li>';
    html += 'Divulgação da vaga, triagem dos currículos, entrevista comportamental, emissão de parecer ';
    html += 'e encaminhamento para entrevista técnica com o requisitante.';
    html += '</li>';
    html += '</ul>';

    html += '<p>';
    html += 'O envio dos currículos, o registro dos feedbacks de análise de currículo ou entrevista, ';
    html += 'e as agendas das etapas serão gerenciadas através da plataforma ';
    html += '<b style="color:#f47c3c;">SPO - Eightfold</b>. ';
    html += 'Então, fique atento às notificações em seu e-mail @arcadis.com.';
    html += '</p>';

    html += '<p>';
    html += 'Vale ressalvar a importância do seu rápido tempo de resposta dedicado no preenchimento ';
    html += 'do formulário Perfil do Candidato e na análise dos perfis dos candidatos mapeados, ';
    html += 'para a evolução do processo seletivo.';
    html += '</p>';

    html += '<p><b>Jovens Aprendizes:</b></p>';
    html += '<p>Tempo de recrutamento é aproximadamente 30 dias.</p>';
    html += '<p>';
    html += 'Processo Seletivo ocorre duas vezes no ano para entradas/admissões unificadas. ';
    html += 'Fique atento às comunicações de Talent Acquisition.';
    html += '</p>';

    html += '<p><b>Estagiários:</b></p>';
    html += '<p>';
    html += 'Acompanha a etapa de processo seletivo, porém o processo de admissão contempla ';
    html += 'o tempo de assinatura de contrato de devolução pela universidade.';
    html += '</p>';

    html += '<p><b>Mobilizações:</b></p>';
    html += '<p>Acompanha a etapa de processo seletivo.</p>';
    html += '<p>';
    html += 'Comunicar com máxima antecedência a demanda da curva de mobilização ao Time de ';
    html += 'Talent Acquisition para que o processo seletivo ocorra em até 30 dias antes da mobilização.';
    html += '</p>';

    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailAprovacaoBul2() {
    var proc = "" + getValue("WKNumProces");

    var solicitante = getFirstStr([
        "txt_solicitante",
        "txt_dados_nome_solicit"
    ]);

    var emailSolicitante = getFirstStr([
        "hd_email_gestor",
        "txt_email_solicitante",
        "txt_dados_email_solicit"
    ]);

    var aprovadorBul2 = getNomeAprovadorBul2();

    var requisitante = getFirstStr([
        "txt_solicitante",
        "ztxt_gestor",
        "txt_resp_aprov_bul2"
    ]);

    var cargo = getFirstStr([
        "txt_cargo_aprovado",
        "sl_cargo_proposto",
        "ztxt_cargo_prop"
    ]);

    var tipoMovimentacao = formatRadioLabel(getFirstStr([
        "rd_motivo_contrat",
        "sl_tipo_movimentacao",
        "txt_tipo_movimentacao"
    ]));

    var billability = formatRadioLabel(getStr("rd_info_projeto"));

    var projeto = getFirstStr([
        "txt_projeto_alocacao",
        "txta_desc_projeto"
    ]);

    var salario = getFirstStr([
        "txt_salario_aprovado",
        "txt_salario_proposto",
        "txt_salario_prop"
    ]);

    var cidade = getFirstStr([
        "txt_cidade_estado",
        "txt_cidade"
    ]);

    if (cidade != "" && getStr("txt_estado") != "" && cidade.indexOf(getStr("txt_estado")) == -1) {
        cidade += " - " + getStr("txt_estado");
    }

    var secao = getFirstStr([
        "txt_secao",
        "ztxt_secao"
    ]);

    var justPt = getStr("txta_just_pt");
    var justEn = getStr("txta_just_en");
    var gradeHay = getStr("txt_grade_hay");
    var arcadisLevel = getStr("txt_arcadis_level");
    var percFaixa = getStr("txt_perc_faixa");

    var linkSolicitacao = getProcessInstanceLink();

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Abertura de Vagas</h2>';

    html += '<p style="font-size:16px;"><b>Solicitação de Abertura de Vaga Nº ' + htmlEscape(proc) + '</b></p>';

    html += '<p>';
    html += 'Criado por <b>Fluig - Abertura de Vagas</b> ';
    html += '(<a href="' + LINK_PORTAL_ABERTURA_VAGAS + '" style="color:#f47c3c;text-decoration:underline;">' + LINK_PORTAL_ABERTURA_VAGAS + '</a>)';
    html += '</p>';

    html += '<p>';
    html += 'Solicitado para <b>' + valueOrDash(solicitante) + '</b>';
    if (emailSolicitante != "") {
        html += ' - ' + htmlEscape(emailSolicitante);
    }
    html += '</p>';

    html += '<p><b>Data de Criação:</b> ' + valueOrDash(getDataCriacaoSolicitacao()) + '</p>';

    html += '<p>';
    html += '<b>Link:</b> ';
    html += '<a href="' + linkSolicitacao + '" style="color:#f47c3c;text-decoration:underline;">Acessar solicitação</a>';
    html += '</p>';

    html += '<br>';

    html += '<p><b>Prezade ' + valueOrDash(aprovadorBul2) + ',</b></p>';

    html += '<p>A seguinte solicitação de vaga está pendente para sua aprovação:</p>';

    html += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-size:14px;">';

    html += montaLinhaResumo("Requisitante:", requisitante);
    html += montaLinhaResumo("Cargo:", cargo);
    html += montaLinhaResumo("Tipo de Movimentação:", tipoMovimentacao);
    html += montaLinhaResumo("Billability:", billability);
    html += montaLinhaResumo("Projeto:", projeto);
    html += montaLinhaResumo("Salário:", salario);
    html += montaLinhaResumo("Cidade:", cidade);
    html += montaLinhaResumo("Seção:", secao);
    html += montaLinhaResumo("Justificativa em Português:", justPt);
    html += montaLinhaResumo("Justificativa em Inglês:", justEn);
    html += montaLinhaResumo("Grade Hay:", gradeHay);
    html += montaLinhaResumo("Arcadis Level:", arcadisLevel);
    html += montaLinhaResumo("% Faixa:", percFaixa);

    html += '</table>';

    html += '<br>';

    html += '<p>Obrigada,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailAprovacaoDiretoria() {
    var proc = "" + getValue("WKNumProces");

    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Abertura de Vagas</h2>';

    html += '<p style="font-size:16px;"><b>Solicitação de Abertura de Vaga Nº ' + htmlEscape(proc) + '</b></p>';

    html += '<p>Prezados,</p>';
    html += '<p>A seguinte solicitação de vaga está pendente para aprovação da Diretoria:</p>';

    html += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-size:14px;">';
    html += montaLinhaResumo("Requisitante:", getSolicitanteVaga());
    html += montaLinhaResumo("Cargo:", getCargoAprovadoOuProposto());
    html += montaLinhaResumo("Salário:", getSalarioVaga());
    html += montaLinhaResumo("Cidade:", getCidadeVaga());
    html += montaLinhaResumo("Seção:", getSecaoVaga());
    html += montaLinhaResumo("Comentários:", getComentariosGP());
    html += '</table>';

    html += '<br>';
    html += '<p><a href="' + getProcessInstanceLink() + '" style="color:#f47c3c;text-decoration:underline;">Clique aqui para Acessar o Sistema</a></p>';

    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailProcessoSeletivo(origemAprovacao) {
    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Abertura de Vagas</h2>';

    html += '<p>A seguinte solicitação foi <b>Aprovada</b> ' + origemAprovacao + ':</p>';

    html += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-size:14px;">';
    html += montaLinhaResumo("Requisitante:", getSolicitanteVaga());
    html += montaLinhaResumo("Cargo:", getCargoAprovadoOuProposto());
    html += montaLinhaResumo("Salário:", getSalarioVaga());
    html += montaLinhaResumo("Cidade:", getCidadeVaga());
    html += montaLinhaResumo("Seção:", getSecaoVaga());

    if (origemAprovacao.indexOf("Diretor") > -1) {
        html += montaLinhaResumo("Comentários:", getComentariosDiretoria());
        html += montaLinhaResumo("Diretor:", getDiretorAprovador());
    } else {
        html += montaLinhaResumo("Comentários:", getComentariosGP());
    }

    html += '</table>';

    html += '<br>';
    html += '<p><a href="' + getProcessInstanceLink() + '" style="color:#f47c3c;text-decoration:underline;">Clique aqui para Acessar o Sistema</a></p>';

    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function montaEmailProcessoSeletivo(origemAprovacao) {
    var html = "";

    html += '<h2 style="color:#f47c3c;text-align:center;">Abertura de Vagas</h2>';

    html += '<p>A seguinte solicitação foi <b>Aprovada</b> ' + origemAprovacao + ':</p>';

    html += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-size:14px;">';
    html += montaLinhaResumo("Requisitante:", getSolicitanteVaga());
    html += montaLinhaResumo("Cargo:", getCargoAprovadoOuProposto());
    html += montaLinhaResumo("Salário:", getSalarioVaga());
    html += montaLinhaResumo("Cidade:", getCidadeVaga());
    html += montaLinhaResumo("Seção:", getSecaoVaga());

    if (origemAprovacao.indexOf("Diretor") > -1) {
        html += montaLinhaResumo("Comentários:", getComentariosDiretoria());
        html += montaLinhaResumo("Diretor:", getDiretorAprovador());
    } else {
        html += montaLinhaResumo("Comentários:", getComentariosGP());
    }

    html += '</table>';

    html += '<br>';
    html += '<p><a href="' + getProcessInstanceLink() + '" style="color:#f47c3c;text-decoration:underline;">Clique aqui para Acessar o Sistema</a></p>';

    html += '<p>Atenciosamente,</p>';
    html += '<p><b>Time de Pessoas - Arcadis Brasil</b></p>';

    return montaBaseEmail(html);
}

function enviarEmailTIEquipamentos(proc) {
    if (getStr(FLAG_EMAIL_TI_EQUIPAMENTOS) == "ENVIADO") {
        _info("E-mail de equipamentos para TI já enviado. Ignorando.");
        return;
    }

    var toTI = createEmailList();

    addGroupEmails(toTI, GRUPO_EMAIL_TI);

    Mailer.sendHtml(
        toTI,
        [],
        [],
        "Abertura de Vagas - Solicitação " + proc + " - Equipamentos TI",
        montaEmailTIEquipamentos()
    );

    hAPI.setCardValue(FLAG_EMAIL_TI_EQUIPAMENTOS, "ENVIADO");

    _info("E-mail de equipamentos para TI enviado.");
}

function getEmailGestorAbertura() {
    return getFirstStr([
        "hd_email_gestor",
        "txt_email_gestor",
        "txt_dados_email_solicit",
        "txt_email_solicitante"
    ]);
}

function getProcessInstanceLink() {
    var proc = "" + getValue("WKNumProces");

    return LINK_SOLICITACAO_ABERTURA_VAGAS.replace(/\{processId\}/g, proc);
}

function getDataCriacaoSolicitacao() {
    var data = getFirstStr([
        "dt_data_solicitacao",
        "dt_data_criacao",
        "dt_solicitacao"
    ]);

    if (data != "") {
        return formatDateBR(data);
    }

    return getTodayBR();
}

function formatRadioLabel(value) {
    value = String(value || "").trim();

    if (value == "") return "-";

    var map = {
        "direto": "Direto/Billable",
        "indireto": "Indireto/No Billable",
        "aumento_quadro": "Aumento de Quadro",
        "substituicao": "Substituição",
        "clt": "CLT",
        "aprendiz": "Jovem Aprendiz",
        "estagio": "Estagiário",
        "aprovada": "Aprovada",
        "reprovada": "Reprovada"
    };

    return map[value] || value;
}

function getEmailAprovadorBul2() {
    return getFirstStr([
        "hd_email_bul2",
        "txt_email_bul2",
        "hd_email_aprovador_bul2"
    ]);
}

function getNomeAprovadorBul2() {
    return getFirstStr([
        "txt_resp_aprov_bul2",
        "ztxt_bul2"
    ]);
}

function montaLinhaResumo(label, value) {
    return (
        '<tr>' +
            '<td style="width:190px;padding:6px 8px;border-bottom:1px solid #eeeeee;font-weight:bold;color:#000000;">' +
                htmlEscape(label) +
            '</td>' +
            '<td style="padding:6px 8px;border-bottom:1px solid #eeeeee;color:#000000;">' +
                valueOrDash(value) +
            '</td>' +
        '</tr>'
    );
}

function isAprovado(value) {
    value = String(value || "").trim().toLowerCase();

    return (
        value == "aprovado" ||
        value == "aprovada" ||
        value == "sim" ||
        value == "s"
    );
}

function getCargoAprovadoOuProposto() {
    return getFirstStr([
        "txt_cargo_aprovado",
        "sl_cargo_proposto",
        "ztxt_cargo_prop"
    ]);
}

function isCargoGerenteOuDiretor() {
    var cargo = getCargoAprovadoOuProposto()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    return (
        cargo.indexOf("gerente") > -1 ||
        cargo.indexOf("diretor") > -1 ||
        cargo.indexOf("diretora") > -1 ||
        cargo.indexOf("director") > -1 ||
        cargo.indexOf("manager") > -1
    );
}

function getSolicitanteVaga() {
    return getFirstStr([
        "txt_solicitante",
        "ztxt_gestor",
        "txt_dados_nome_solicit"
    ]);
}

function getSalarioVaga() {
    return getFirstStr([
        "txt_salario_aprovado",
        "txt_salario_proposto",
        "txt_salario_prop"
    ]);
}

function getCidadeVaga() {
    var cidade = getFirstStr([
        "txt_cidade_estado",
        "txt_cidade"
    ]);

    var estado = getStr("txt_estado");

    if (cidade != "" && estado != "" && cidade.indexOf(estado) == -1) {
        cidade += " - " + estado;
    }

    return cidade;
}

function getSecaoVaga() {
    return getFirstStr([
        "txt_secao",
        "ztxt_secao"
    ]);
}

function getCentroCustoVaga() {
    return getFirstStr([
        "ztxt_centro_custo",
        "txt_centro_custo",
        "hd_cod_ccusto"
    ]);
}

function getLocalVaga() {
    return getFirstStr([
        "txt_endereco",
        "txt_cidade_estado",
        "txt_cidade",
        "sl_regime_trab"
    ]);
}

function getDiretorAprovador() {
    return getFirstStr([
        "txt_diretor",
        "txt_resp_aprov_diretoria",
        "ztxt_diretor",
        "txt_resp_aprov_bul1",
        "ztxt_bul1"
    ]);
}

function getComentariosDiretoria() {
    return getFirstStr([
        "txta_coment_diretoria",
        "txta_coment_aprov_diretoria"
    ]);
}

function getComentariosGP() {
    return getFirstStr([
        "txta_coment_gp",
        "txta_coment_gestao_pessoas",
        "txta_coment_aprovacao"
    ]);
}

function montaLinhaResumo(label, value) {
    return (
        '<tr>' +
            '<td style="width:170px;padding:6px 8px;border-bottom:1px solid #eeeeee;font-weight:bold;color:#000000;vertical-align:top;">' +
                htmlEscape(label) +
            '</td>' +
            '<td style="padding:6px 8px;border-bottom:1px solid #eeeeee;color:#000000;vertical-align:top;">' +
                valueOrDash(value) +
            '</td>' +
        '</tr>'
    );
}

function getNomeCandidatoAprovado() {
    return getFirstStr([
        "txt_nome_candidato_aprovado",
        "txt_candidato_aprovado",
        "txt_nome_candidato",
        "nomeCandidatoAprovado"
    ]);
}

function getEmailCandidatoAprovado() {
    return getFirstStr([
        "txt_email_candidato",
        "txt_email_candidato_aprovado",
        "emailCandidatoAprovado",
        "txt_email"
    ]);
}

function montaEmailAdmissaoCandidato() {
    var nome = getNomeCandidatoAprovado();

    if (nome == "") {
        nome = "Candidato";
    }

    var html = "";

    html += '<div style="background:#252525;font-family:Arial,Helvetica,sans-serif;color:#ffffff;">';

    html += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#252525;border-collapse:collapse;">';
    html += '<tr>';
    html += '<td align="center" style="padding:24px 10px;">';

    html += '<table role="presentation" width="680" cellpadding="0" cellspacing="0" border="0" style="width:680px;max-width:680px;border-collapse:collapse;background:#252525;">';

    html += '<tr>';
    html += '<td style="padding:0 20px 24px 20px;text-align:right;">';
    html += '<img src="data:image/png;base64,' + LOGO_ARCADIS_BASE64 + '" width="160" alt="Arcadis" style="display:inline-block;width:160px;height:auto;border:0;">';
    html += '</td>';
    html += '</tr>';

    html += '<tr>';
    html += '<td style="padding:0 20px 10px 20px;">';
    html += '<h1 style="margin:0;color:#f47c3c;font-size:26px;line-height:1.2;font-weight:bold;">Arcadis : Processo de Admissão</h1>';
    html += '<h2 style="margin:18px 0 36px 0;color:#ffffff;font-size:18px;line-height:1.3;font-weight:bold;">Confira as primeiras informações sobre o processo</h2>';
    html += '</td>';
    html += '</tr>';

    html += '<tr>';
    html += '<td style="padding:0 20px 20px 20px;font-size:15px;line-height:1.6;color:#ffffff;">';

    html += '<p style="margin:0 0 24px 0;">Olá, <strong>' + htmlEscape(nome).toUpperCase() + '</strong></p>';

    html += '<p style="margin:0 0 22px 0;">';
    html += 'Estamos felizes com o seu aceite da proposta de trabalho! Falta pouco para você fazer parte do nosso time!';
    html += '</p>';

    html += '<p style="margin:0 0 22px 0;">';
    html += 'Agora que você aceitou sua oferta na Arcadis, você receberá uma notificação pelo e-mail ';
    html += '<strong>aberturadevagas@arcadis.com</strong> com instruções sobre como seguir com as próximas etapas do seu processo de admissão.';
    html += '</p>';

    html += '<p style="margin:0 0 22px 0;">';
    html += 'Lembre-se que a admissão está condicionada à entrega de todos os documentos obrigatórios e realização de exame médico.';
    html += '</p>';

    html += '<p style="margin:0 0 22px 0;">';
    html += 'A partir do recebimento da lista de documentação pelo e-mail ';
    html += '<strong>aberturadevagas@arcadis.com</strong>, você receberá um link através do e-mail ';
    html += '<strong>erptotvs@message.arcadis.com</strong> para anexar os documentos solicitados.';
    html += '</p>';

    html += '<p style="margin:34px 0 18px 0;">';
    html += 'Abaixo, você confere algumas informações sobre o processo:';
    html += '</p>';

    html += '<p style="margin:0 0 18px 0;">';
    html += '- Estamos enviando em anexo a lista de documentos e formulários para que você consiga se antecipar.';
    html += '</p>';

    html += '<p style="margin:0 0 18px 0;">';
    html += '- O registro da admissão será realizado na <strong>CTPS Digital</strong>, de acordo com a ';
    html += '<a href="https://www.in.gov.br/en/web/dou/-/portaria-n-1.065-de-23-de-setembro-de-2019-217773828" style="color:#d8b5ff;text-decoration:underline;">';
    html += 'PORTARIA Nº 1.065, DE 23 DE SETEMBRO DE 2019, Art. 7º';
    html += '</a>.';
    html += '</p>';

    html += '<p style="margin:0 0 34px 0;">';
    html += '- Você poderá assinar os formulários utilizando o <strong>GOV.BR</strong> ou de forma manuscrita.';
    html += '</p>';

    html += '<p style="margin:0 0 22px 0;">';
    html += 'Fique atento nas comunicações que você receberá e as conclua para que possamos nos ver em breve!';
    html += '</p>';

    html += '<p style="margin:28px 0 0 0;">Atenciosamente,</p>';
    html += '<p style="margin:4px 0 0 0;"><strong>Time de Pessoas - Arcadis Brasil</strong></p>';

    html += '</td>';
    html += '</tr>';

    html += '</table>';

    html += '</td>';
    html += '</tr>';
    html += '</table>';

    html += '</div>';

    return html;
}

function errorResult(message) {
    return {
        success: false,
        message: String(message || "Erro não identificado.")
    };
}

function successResult(data) {
    return {
        success: true,
        data: data || {}
    };
}

function isEmpty(value) {
    return value == null || String(value).trim() == "";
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

        return successResult({
            documentId: documentId,
            documentName: documentNameGed || documentName
        });

    } catch (e) {
        return errorResult("Erro inesperado em getGedDocumentByName: " + String(e));
    }
}

function getGedFileBase64(documentId) {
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

        if (status && String(status).toUpperCase() != "SUCCESS") {
            return errorResult("Erro ao buscar arquivo no GED: " + message);
        }

        var base64 = ds.getValue(0, "base64");

        if (isEmpty(base64)) {
            return errorResult("Dataset ds_get_ged_file_base64 não retornou base64.");
        }

        return successResult({
            base64: base64
        });

    } catch (e) {
        return errorResult("Erro inesperado em getGedFileBase64: " + String(e));
    }
}

function normalizeRegimeContratacao(value) {
    value = String(value || "").trim().toLowerCase();

    if (value == "clt") {
        return "clt";
    }

    if (
        value == "estagio" ||
        value == "estagiario" ||
        value == "estagiário" ||
        value == "estágio"
    ) {
        return "estagio";
    }

    if (
        value == "aprendiz" ||
        value == "jovem aprendiz" ||
        value == "jovem_aprendiz"
    ) {
        return "aprendiz";
    }

    return value;
}

function getRegimeContratacaoAdmissao() {
    var regime = getFirstStr([
        "rd_regime_contrat",
        "hd_regime_contrat",
        "sl_regime_contrat"
    ]);

    regime = normalizeRegimeContratacao(regime);

    if (regime == "") {
        regime = "clt";
    }

    return regime;
}

function getZipAdmissaoConfigByRegime() {
    var regime = getRegimeContratacaoAdmissao();

    var fileName = GED_ZIP_ADMISSAO_FILE_NAMES_BY_REGIME[regime];
    var documentId = GED_ZIP_ADMISSAO_DOCUMENT_IDS_BY_REGIME[regime];

    if (!fileName || String(fileName).trim() == "") {
        return errorResult(
            "Regime de contratação inválido para envio de documentos: " +
            regime +
            ". Valores esperados: clt, estagio ou aprendiz."
        );
    }

    return successResult({
        regime: regime,
        fileName: fileName,
        documentId: String(documentId || "").trim()
    });
}

function getZipAdmissaoGed() {
    try {
        var configResult = getZipAdmissaoConfigByRegime();

        if (!configResult.success) {
            return errorResult(configResult.message);
        }

        var regime = String(configResult.data.regime || "").trim();
        var documentId = String(configResult.data.documentId || "").trim();
        var fileName = String(configResult.data.fileName || "").trim();

        _info(
            "Buscando ZIP de admissão no GED. regime=" +
            regime +
            " fileName=" +
            fileName +
            " documentId=" +
            documentId
        );

        if (documentId == "") {
            var docResult = getGedDocumentByName(
                GED_ZIP_ADMISSAO_FOLDER_ID,
                fileName
            );

            if (!docResult.success) {
                return errorResult(docResult.message);
            }

            documentId = String(docResult.data.documentId || "").trim();
            fileName = String(docResult.data.documentName || fileName).trim();
        }

        var base64Result = getGedFileBase64(documentId);

        if (!base64Result.success) {
            return errorResult(base64Result.message);
        }

        return successResult({
            regime: regime,
            documentId: documentId,
            fileName: fileName,
            base64: base64Result.data.base64,
            mimeType: MIME_ZIP
        });

    } catch (e) {
        return errorResult("Erro inesperado em getZipAdmissaoGed: " + String(e));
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

        _info("[enviarEmailComAnexosBase64] E-mail enviado para: " + destinatario);

        return {
            success: true
        };

    } catch (e) {
        return errorResult("Erro inesperado em enviarEmailComAnexosBase64: " + String(e));
    }
}

function enviarEmailAdmissaoCandidato(proc) {
    if (getStr(FLAG_EMAIL_ADMISSAO_CANDIDATO) == "ENVIADO") {
        _info("E-mail de admissão ao candidato já enviado. Ignorando.");
        return;
    }

    var emailOriginal = getEmailCandidatoAprovado();

    if (emailOriginal == "") {
        _err("E-mail do candidato aprovado não encontrado. Verifique o campo de e-mail do candidato.");
        return;
    }

    var destinatario = safeEmail(emailOriginal, "admissao candidato");

    if (destinatario == "") {
        _err("Destinatário final vazio após safeEmail.");
        return;
    }

    var zipResult = getZipAdmissaoGed();

    if (!zipResult.success) {
        _err("Não foi possível buscar o ZIP de admissão no GED: " + zipResult.message);
        return;
    }

    _info(
        "ZIP de admissão selecionado: regime=" +
        zipResult.data.regime +
        " arquivo=" +
        zipResult.data.fileName +
        " documentId=" +
        zipResult.data.documentId
    );

    var anexos = [];

    anexos.push({
        fileName: String(zipResult.data.fileName || "documentos_admissao.zip"),
        base64: String(zipResult.data.base64 || ""),
        mimeType: String(zipResult.data.mimeType || MIME_ZIP)
    });

    var assunto = "Arcadis: Processo de Admissão";
    var html = montaEmailAdmissaoCandidato();

    var result = enviarEmailComAnexosBase64(
        "Arcadis Brasil",
        assunto,
        html,
        destinatario,
        anexos
    );

    if (!result.success) {
        _err("Erro ao enviar e-mail de admissão ao candidato: " + result.message);
        hAPI.setCardValue(FLAG_EMAIL_ADMISSAO_CANDIDATO, "ERRO");
        return;
    }

    hAPI.setCardValue(FLAG_EMAIL_ADMISSAO_CANDIDATO, "ENVIADO");

    _info("E-mail de admissão ao candidato enviado. Processo=" + proc + " destinatario=" + destinatario);
}

function afterTaskSave(colleagueId, nextSequenceId, userList) {
    var TALL = _now();

    _info("afterTaskSave INICIO");

    try {
        var currState = "" + getValue("WKNumState");
        var nextState = "" + (nextSequenceId || getValue("WKNextState"));
        var proc = "" + getValue("WKNumProces");

        _info("Contexto proc=" + proc + " currState=" + currState + " nextState=" + nextState);

        var passouPeloGateway113 =
            currState == ATIV_GATEWAY_ENGENHARIA_113 ||
            nextState == ATIV_GATEWAY_ENGENHARIA_113 ||
            nextState == ATIV_ENGENHARIA_115 ||
            nextState == ATIV_CARGOS_SALARIOS_5;

        if (passouPeloGateway113) {
            _info("Gateway 113 / rota de aprovação detectada.");

            var engenharia = isSim(getStr("hd_engenharia"));

            var grupoDestino = engenharia
                ? GRUPO_EMAIL_ENGENHARIA
                : GRUPO_EMAIL_CARGOS_SALARIOS;

            var nomeDestino = engenharia
                ? "Engenharia"
                : "Cargos e Salários";

            if (getStr(FLAG_EMAIL_GATEWAY_113) != "ENVIADO") {
                var toAprovacao = createEmailList();

                addGroupEmails(toAprovacao, grupoDestino);

                var assuntoGrupo =
                    "Abertura de Vagas - Solicitação " +
                    proc +
                    " - " +
                    nomeDestino;

                _info(
                    "Enviando e-mail para " +
                    nomeDestino +
                    ". Grupo=" +
                    grupoDestino +
                    " hd_engenharia=" +
                    getStr("hd_engenharia")
                );

                Mailer.sendHtml(
                    toAprovacao,
                    [],
                    [],
                    assuntoGrupo,
                    montaEmailAberturaVagasAprovacao()
                );

                hAPI.setCardValue(FLAG_EMAIL_GATEWAY_113, "ENVIADO");

                _info("E-mail do grupo aprovador enviado.");
            } else {
                _info("E-mail do grupo aprovador já enviado. Ignorando.");
            }

            if (getStr(FLAG_EMAIL_GESTOR_ABERTURA) != "ENVIADO") {
                var emailGestor = getEmailGestorAbertura();

                if (emailGestor == "") {
                    _err("E-mail do gestor/requisitante não encontrado. Campo hd_email_gestor vazio.");
                } else {
                    var toGestor = createEmailList();

                    addEmail(toGestor, emailGestor);

                    var assuntoGestor =
                        "Abertura de Vagas - Solicitação " +
                        proc +
                        " - Orientações do Processo Seletivo";

                    _info("Enviando e-mail orientativo para gestor/requisitante: " + emailGestor);

                    Mailer.sendHtml(
                        toGestor,
                        [],
                        [],
                        assuntoGestor,
                        montaEmailGestorAberturaVagas()
                    );

                    hAPI.setCardValue(FLAG_EMAIL_GESTOR_ABERTURA, "ENVIADO");

                    _info("E-mail orientativo para gestor/requisitante enviado.");
                }
            } else {
                _info("E-mail orientativo para gestor/requisitante já enviado. Ignorando.");
            }

            return;
        }

        if (
            currState == ATIV_CARGOS_SALARIOS_5 &&
            nextState == ATIV_GATEWAY_APROVACAO_CS_7 &&
            getStr("rd_aprovacao") == "aprovada"
        ) {
            _info("Cargos e Salários aprovado. Preparando e-mail para BUL2.");

            if (getStr(FLAG_EMAIL_APROV_BUL2) == "ENVIADO") {
                _info("E-mail de aprovação BUL2 já enviado. Ignorando.");
                return;
            }

            var emailBul2 = getEmailAprovadorBul2();

            if (emailBul2 == "") {
                _err("E-mail do aprovador BUL2 não encontrado. Verifique hd_email_bul2.");
                return;
            }

            var toBul2 = createEmailList();

            addEmail(toBul2, emailBul2);

            var assuntoBul2 =
                "Solicitação de Abertura de Vaga Nº " +
                proc +
                " - Pendente de Aprovação BUL2";

            Mailer.sendHtml(
                toBul2,
                [],
                [],
                assuntoBul2,
                montaEmailAprovacaoBul2()
            );

            hAPI.setCardValue(FLAG_EMAIL_APROV_BUL2, "ENVIADO");

            _info("E-mail de aprovação BUL2 enviado para: " + emailBul2);

            return;
        }

        if (
            (
                currState == ATIV_GATEWAY_GP_28 ||
                nextState == ATIV_GATEWAY_GP_28
            ) &&
            isAprovado(getStr("rd_aprov_gp"))
        ) {
            _info("Gateway 28 detectado com Gestão de Pessoas aprovada.");

            if (isCargoGerenteOuDiretor()) {
                _info("Cargo Gerente/Diretor detectado. Enviando para Diretoria.");

                if (getStr(FLAG_EMAIL_GP_DIRETORIA) == "ENVIADO") {
                    _info("E-mail para Diretoria já enviado. Ignorando.");
                    return;
                }

                var toDiretoria = createEmailList();

                addGroupEmails(toDiretoria, GRUPO_EMAIL_DIRETORIA);

                Mailer.sendHtml(
                    toDiretoria,
                    [],
                    [],
                    "Abertura de Vagas - Solicitação " + proc + " - Aprovação Diretoria",
                    montaEmailAprovacaoDiretoria()
                );

                hAPI.setCardValue(FLAG_EMAIL_GP_DIRETORIA, "ENVIADO");

                _info("E-mail para Diretoria enviado.");

                return;
            }

            _info("Cargo não é Gerente/Diretor. Enviando para Processo Seletivo e TI.");

            if (getStr(FLAG_EMAIL_GP_PS) != "ENVIADO") {
                var toPS = createEmailList();

                addGroupEmails(toPS, GRUPO_EMAIL_PROCESSO_SELETIVO);

                Mailer.sendHtml(
                    toPS,
                    [],
                    [],
                    "Abertura de Vagas - Solicitação " + proc + " - Processo Seletivo",
                    montaEmailProcessoSeletivo("pela Gestão de Pessoas")
                );

                hAPI.setCardValue(FLAG_EMAIL_GP_PS, "ENVIADO");

                _info("E-mail para Processo Seletivo enviado após GP.");
            } else {
                _info("E-mail para Processo Seletivo após GP já enviado. Ignorando.");
            }

            enviarEmailTIEquipamentos(proc);

            return;
        }

        if (
            (
                currState == ATIV_GATEWAY_DIRETORIA_32 ||
                nextState == ATIV_GATEWAY_DIRETORIA_32
            ) &&
            isAprovado(getStr("rd_aprov_diretoria"))
        ) {
            _info("Gateway 32 detectado com Diretoria aprovada.");

            if (getStr(FLAG_EMAIL_DIRETORIA_PS) != "ENVIADO") {
                var toProcessoSeletivo = createEmailList();

                addGroupEmails(toProcessoSeletivo, GRUPO_EMAIL_PROCESSO_SELETIVO);

                Mailer.sendHtml(
                    toProcessoSeletivo,
                    [],
                    [],
                    "Abertura de Vagas - Solicitação " + proc + " - Aprovada pela Diretoria",
                    montaEmailProcessoSeletivo("pelo Diretor")
                );

                hAPI.setCardValue(FLAG_EMAIL_DIRETORIA_PS, "ENVIADO");

                _info("E-mail para Processo Seletivo enviado após Diretoria.");
            } else {
                _info("E-mail para Processo Seletivo após Diretoria já enviado. Ignorando.");
            }

            enviarEmailTIEquipamentos(proc);

            return;
        }

        if (
            currState == ATIV_ACEITE_CARTA_PROPOSTA_48 &&
            getStr("hd_decisao_aceite_carta") == "enviar_documentos"
        ) {
            var regimeAdmissao = getRegimeContratacaoAdmissao();

            _info(
                "Atividade 48 detectada com decisão enviar_documentos. " +
                "Regime de contratação=" +
                regimeAdmissao +
                ". Preparando e-mail de admissão ao candidato."
            );

            enviarEmailAdmissaoCandidato(proc);

            return;
        }

        _info("Nenhuma regra de e-mail configurada para currState=" + currState + " nextState=" + nextState);

    } catch (e) {
        _err("afterTaskSave catch: " + e);
    }

    _info("afterTaskSave FIM (" + (_now() - TALL) + "ms)");
}