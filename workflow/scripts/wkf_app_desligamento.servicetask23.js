function servicetask23(attempt, message) {

    try {

        log.info("RM_RESCISAO | Iniciando Service Task 23");

        setIntegrationStatus(
            "PROCESSANDO",
            "",
            "",
            ""
        );

        var validationMessage =
            validateRequiredData();

        if (validationMessage != "") {

            log.info(
                "RM_RESCISAO | Validação falhou: "
                + validationMessage
            );

            setIntegrationStatus(
                "ERRO",
                validationMessage,
                "",
                ""
            );

            return;
        }

        var payloadXml =
            buildRmTerminationXml();

        log.info(
            "RM_RESCISAO | XML gerado:"
        );

        log.info(payloadXml);

        hAPI.setCardValue(
            "hd_payload_integracao_rm",
            payloadXml
        );

        var result =
            callRmSaveRescisaoDataset(
                payloadXml
            );

        log.info(
            "RM_RESCISAO | STATUS DATASET: "
            + result.status
        );

        log.info(
            "RM_RESCISAO | MESSAGE DATASET: "
            + result.message
        );

        log.info(
            "RM_RESCISAO | RESPONSE DATASET:"
        );

        log.info(
            result.response
        );

        hAPI.setCardValue(
            "hd_retorno_integracao_rm",
            result.response || ""
        );

        if (result.status == "SUCESSO") {

            log.info(
                "RM_RESCISAO | Integração concluída com sucesso."
            );

            setIntegrationStatus(
                "SUCESSO",
                "",
                payloadXml,
                result.response
            );

            return;
        }

        log.info(
            "RM_RESCISAO | Integração retornou erro."
        );

        setIntegrationStatus(
            "ERRO",
            result.message,
            payloadXml,
            result.response
        );

    } catch (e) {

        log.error(
            "RM_RESCISAO | EXCEPTION:"
        );

        log.error(
            String(e)
        );

        setIntegrationStatus(
            "ERRO",
            String(e),
            "",
            ""
        );
    }
}

function validateRequiredData() {
    var chapa = getCardValue("txt_chapa_colaborador");
    var dataDesligamento = getTerminationDate();
    var tipoDesligamento = getCardValue("sl_tipo_desligamento_final");

    if (chapa == "") {
        return "Campo txt_chapa_colaborador não informado.";
    }

    if (dataDesligamento == "") {
        return "Data de desligamento não informada.";
    }

    if (tipoDesligamento == "") {
        return "Campo sl_tipo_desligamento_final não informado.";
    }

    return "";
}

function buildRmTerminationXml() {
    var codColigada = "1";
    var chapa = getCardValue("txt_chapa_colaborador");

    var tipoDesligamento = getCardValue("sl_tipo_desligamento_final");
    var tipoAviso = getCardValue("sl_tipo_aviso_previo");
    var motivoDesligamento = getCardValue("sl_motivo_desligamento");

    var dataDesligamento = getTerminationDate();
    var dataAviso = getCardValue("dt_notificacao_dispensa");

    if (dataAviso == "") {
        dataAviso = dataDesligamento;
    }

    var dataPagamento = dataDesligamento;

    var tipoDemissao = getRmTipoDemissao(tipoDesligamento);
    var motivoDemissao = getRmMotivoDemissao(motivoDesligamento);
    var codSaqueFgts = getRmCodigoSaqueFgts(tipoDesligamento);
    var nroDiasAviso = getRmDiasAviso(tipoAviso);
    var descontaAviso = getRmDescontaAviso(tipoAviso);

    var xml = "";

    xml += "<FopRescisaoFunc>";
    xml += "  <PFunc>";
    xml += "    <CODCOLIGADA>" + escapeXml(codColigada) + "</CODCOLIGADA>";
    xml += "    <CHAPA>" + escapeXml(chapa) + "</CHAPA>";
    xml += "    <CODSITUACAO>D</CODSITUACAO>";
    xml += "    <DATADEMISSAO>" + toRmDate(dataDesligamento) + "</DATADEMISSAO>";
    xml += "    <TIPODEMISSAO>" + escapeXml(tipoDemissao) + "</TIPODEMISSAO>";
    xml += "    <MOTIVODEMISSAO>" + escapeXml(motivoDemissao) + "</MOTIVODEMISSAO>";
    xml += "    <DTDESLIGAMENTO>" + toRmDate(dataDesligamento) + "</DTDESLIGAMENTO>";
    xml += "    <DTULTIMOMOVIM>" + toRmDate(dataDesligamento) + "</DTULTIMOMOVIM>";
    xml += "    <DTPAGTORESCISAO>" + toRmDate(dataPagamento) + "</DTPAGTORESCISAO>";
    xml += "    <CODSAQUEFGTS>" + escapeXml(codSaqueFgts) + "</CODSAQUEFGTS>";
    xml += "    <DTAVISOPREVIO>" + toRmDate(dataAviso) + "</DTAVISOPREVIO>";
    xml += "    <NRODIASAVISO>" + escapeXml(nroDiasAviso) + "</NRODIASAVISO>";
    xml += "    <DESCONTAAVISOPREVIO>" + escapeXml(descontaAviso) + "</DESCONTAAVISOPREVIO>";
    xml += "    <DISPENSADOAVISO>" + escapeXml(getRmDispensadoAviso(tipoAviso)) + "</DISPENSADOAVISO>";
    xml += "    <RESCISAOCALCULADA>0</RESCISAOCALCULADA>";
    xml += "    <RESCISAOPRECISARECALC>1</RESCISAOPRECISARECALC>";
    xml += "  </PFunc>";
    xml += "</FopRescisaoFunc>";

    return xml;
}

function callRmSaveRescisaoDataset(payloadXml) {
    var constraints = [];

    constraints.push(
        DatasetFactory.createConstraint(
            "XML",
            payloadXml,
            payloadXml,
            ConstraintType.MUST
        )
    );

    var ds = DatasetFactory.getDataset(
        "dts_rm_save_rescisao",
        null,
        constraints,
        null
    );

    if (ds == null || ds.rowsCount == 0) {
        return {
            status: "ERRO",
            message: "Dataset dts_rm_save_rescisao não retornou dados.",
            response: ""
        };
    }

    return {
        status: String(ds.getValue(0, "STATUS") || ""),
        message: String(ds.getValue(0, "MESSAGE") || ""),
        response: String(ds.getValue(0, "RESPONSE") || "")
    };
}

function getTerminationDate() {
    var cartaSelecionada = getCardValue("hd_carta_selecionada");

    var fieldsByLetter = {
        "AVISO INDENIZADO": "dt_carta_ai_desligamento",
        "AVISO TRABALHADO": "dt_carta_at_desligamento",
        "DISPENSA DURANTE CONTRATO DETERMINADO": "dt_carta_dcd_desligamento",
        "DISPENSA DURANTE EXPERIÊNCIA": "dt_carta_de_desligamento",
        "TÉRMINO EXPERIÊNCIA": "dt_carta_te_desligamento",
        "TÉRMINO PRAZO DETERMINADO": "dt_carta_tpd_desligamento"
    };

    var fieldName = fieldsByLetter[cartaSelecionada];

    if (fieldName) {
        var letterDate = getCardValue(fieldName);

        if (letterDate != "") {
            return letterDate;
        }
    }

    var simpleDate = getCardValue("dt_carta_simples_desligamento");

    if (simpleDate != "") {
        return simpleDate;
    }

    return getCardValue("dt_previsao_desligamento");
}

function getRmTipoDemissao(tipoDesligamento) {
    var map = {
        "dispensa_com_justa_causa": "1",
        "dispensa_sem_justa_causa": "2",
        "pedido_demissao": "4",
        "estagio": "T",
        "falecimento": "8",
        "comum_acordo": "V"
    };

    return map[tipoDesligamento] || "2";
}

function getRmMotivoDemissao(motivoDesligamento) {
    var map = {
        "comportamento_excesso_faltas": "01",
        "comportamento_relacionamento_chefia": "02",

        "termino_contrato": "03",

        "falecimento": "05",
        "pedido_demissao": "06",

        "efetivacao_clt": "09",

        "desmobilizacao_encerramento_projeto": "11",
        "desmobilizacao_falta_mobilidade": "12",
        "reestruturacao_reducao_quadro": "13",
        "comportamento_relacionamento_equipe": "14",
        "desempenho_insatisfatorio": "15",
        "comportamento_falta_alinhamento_pgn": "16",

        "falta_grave_ato_improbidade": "17",
        "falta_grave_mau_procedimento": "18",
        "falta_grave_negociacao_habitual": "19",
        "falta_grave_condenacao_criminal": "20",
        "falta_grave_desidia": "21",
        "falta_grave_embriaguez": "22",
        "falta_grave_violacao_segredo": "23",
        "falta_grave_indisciplina": "24",
        "falta_grave_abandono_emprego": "25",
        "falta_grave_ato_lesivo_outrem": "26",
        "falta_grave_ato_lesivo_empregador": "27",
        "falta_grave_jogos_azar": "28",
        "falta_grave_ato_atentatorio": "29",

        "reestruturacao_transferencia_desinvestimento": "30"
    };

    return map[motivoDesligamento] || "07";
}

function getRmCodigoSaqueFgts(tipoDesligamento) {
    var map = {
        "dispensa_com_justa_causa": "00",
        "dispensa_sem_justa_causa": "01",
        "pedido_demissao": "00",
        "estagio": "04",
        "falecimento": "23",
        "comum_acordo": "07"
    };

    return map[tipoDesligamento] || "00";
}

function getRmDiasAviso(tipoAviso) {
    var map = {
        "indenizado": "0",
        "trabalhado": "30",
        "cumprimento_integral_30_dias": "30",
        "cumprimento_parcial_desconto_dias": "30",
        "cumprimento_parcial_dispensa_dias": "30",
        "sem_cumprimento_descontar_30_dias": "0",
        "sem_cumprimento_isentar_30_dias": "0"
    };

    return map[tipoAviso] || "0";
}

function getRmDescontaAviso(tipoAviso) {
    var map = {
        "indenizado": "0",
        "trabalhado": "0",
        "cumprimento_integral_30_dias": "0",
        "cumprimento_parcial_desconto_dias": "1",
        "cumprimento_parcial_dispensa_dias": "0",
        "sem_cumprimento_descontar_30_dias": "1",
        "sem_cumprimento_isentar_30_dias": "0"
    };

    return map[tipoAviso] || "0";
}

function getRmDispensadoAviso(tipoAviso) {
    var map = {
        "trabalhado": "Cumprimento total",
        "cumprimento_integral_30_dias": "Cumprimento total",
        "cumprimento_parcial_desconto_dias": "Cumprimento parcial por iniciativa do empregador",
        "cumprimento_parcial_dispensa_dias": "Cumprimento parcial por iniciativa do empregador",
        "indenizado": "Aviso prévio indenizado ou não exigível",
        "sem_cumprimento_descontar_30_dias": "Aviso prévio indenizado ou não exigível",
        "sem_cumprimento_isentar_30_dias": "Aviso prévio indenizado ou não exigível"
    };

    return map[tipoAviso] || "Aviso prévio indenizado ou não exigível";
}

function toRmDate(value) {
    if (value == null || String(value).trim() == "") {
        return "";
    }

    var date = String(value).trim();

    if (date.indexOf("T") >= 0) {
        return date;
    }

    return date + "T00:00:00";
}

function getCardValue(fieldName) {
    var value = hAPI.getCardValue(fieldName);

    if (value == null) {
        return "";
    }

    return String(value).trim();
}

function setIntegrationStatus(status, errorMessage, payload, response) {
    hAPI.setCardValue("hd_status_integracao_rm", status || "");
    hAPI.setCardValue("hd_erro_integracao_rm", errorMessage || "");

    if (payload != "") {
        hAPI.setCardValue("hd_payload_integracao_rm", payload || "");
    }

    if (response != "") {
        hAPI.setCardValue("hd_retorno_integracao_rm", response || "");
    }
}

function escapeXml(value) {
    if (value == null) return "";

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}