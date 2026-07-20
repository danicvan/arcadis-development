function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("status");
    dataset.addColumn("message");

    try {
        var nomeRemetente = getConstraintValue(constraints, "nomeRemetente");
        var assunto = getConstraintValue(constraints, "assunto");
        var conteudo = getConstraintValue(constraints, "conteudo");
        var destinatario = getConstraintValue(constraints, "destinatario");
        var copia = getConstraintValue(constraints, "copia");
        var anexos = getConstraintValue(constraints, "anexos");

        if (!nomeRemetente) {
            throw "Nome do remetente não informado.";
        }

        if (!assunto) {
            throw "Assunto não informado.";
        }

        if (!conteudo) {
            throw "Conteúdo não informado.";
        }

        if (!destinatario) {
            throw "Destinatário não informado.";
        }

        var ccList = copia ? JSON.parse(copia) : [];
        var attachmentList = anexos ? JSON.parse(anexos) : [];

        var cfg = getEmailConfig();

        enviarEmailComAnexoBase64(
            cfg,
            nomeRemetente,
            assunto,
            conteudo,
            destinatario,
            ccList,
            attachmentList
        );

        dataset.addRow(["SUCCESS", "E-mail enviado com sucesso."]);

    } catch (e) {
        dataset.addRow(["ERROR", String(e)]);
    }

    return dataset;
}

function enviarEmailComAnexoBase64(cfg, nomeRemetente, assunto, conteudo, destinatario, copia, anexos) {
    var props = new java.util.Properties();

    props.put("mail.smtp.auth", "true");
    props.put("mail.smtp.host", cfg.host);
    props.put("mail.smtp.port", cfg.port);
    props.put("mail.smtp.starttls.enable", "true");

    var session = javax.mail.Session.getInstance(props);
    var message = new javax.mail.internet.MimeMessage(session);

    message.setFrom(new javax.mail.internet.InternetAddress(cfg.from, nomeRemetente));
    message.setSubject(assunto, "UTF-8");

    message.addRecipient(
        javax.mail.Message.RecipientType.TO,
        new javax.mail.internet.InternetAddress(destinatario)
    );

    if (copia && copia.length) {
        for (var i = 0; i < copia.length; i++) {
            message.addRecipient(
                javax.mail.Message.RecipientType.CC,
                new javax.mail.internet.InternetAddress(copia[i])
            );
        }
    }

    var multipart = new javax.mail.internet.MimeMultipart("mixed");

    var bodyPart = new javax.mail.internet.MimeBodyPart();
    bodyPart.setContent(conteudo, "text/html; charset=utf-8");
    multipart.addBodyPart(bodyPart);

    if (anexos && anexos.length) {
        for (var j = 0; j < anexos.length; j++) {
            adicionaAnexoBase64(
                multipart,
                anexos[j].base64,
                anexos[j].fileName,
                anexos[j].mimeType
            );
        }
    }

    message.setContent(multipart);

    var transport = session.getTransport("smtp");

    try {
        transport.connect(cfg.host, cfg.username, cfg.password);
        transport.sendMessage(message, message.getAllRecipients());
    } finally {
        transport.close();
    }
}

function adicionaAnexoBase64(multipart, base64, fileName, mimeType) {
    if (!mimeType) {
        mimeType = "application/octet-stream";
    }

    var byteArray = java.util.Base64.getDecoder().decode(String(base64));

    var attachment = new javax.mail.internet.MimeBodyPart();

    attachment.setDataHandler(
        new javax.activation.DataHandler(
            new javax.mail.util.ByteArrayDataSource(byteArray, mimeType)
        )
    );

    attachment.setDisposition(javax.mail.internet.MimeBodyPart.ATTACHMENT);
    attachment.setFileName(fileName);

    multipart.addBodyPart(attachment);
}

function getEmailConfig() {
    var ds = DatasetFactory.getDataset(
        "dts_frm_parametros",
        null,
        null,
        null
    );

    if (!ds || ds.rowsCount == 0) {
        throw "Dataset dts_frm_parametros vazio ou não encontrado.";
    }

    return {
        host: ds.getValue(0, "txt_smtp_host"),
        port: ds.getValue(0, "txt_smtp_port"),
        username: ds.getValue(0, "txt_smtp_username"),
        password: ds.getValue(0, "txt_smtp_password"),
        from: ds.getValue(0, "txt_smtp_from")
    };
}

function getConstraintValue(constraints, name) {
    if (!constraints) {
        return "";
    }

    for (var i = 0; i < constraints.length; i++) {
        if (constraints[i].getFieldName() == name) {
            return constraints[i].getInitialValue();
        }
    }

    return "";
}