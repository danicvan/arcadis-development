importClass(Packages.org.apache.http.impl.client.HttpClients);
importClass(Packages.org.apache.http.client.methods.HttpPost);
importClass(Packages.org.apache.http.entity.StringEntity);
importClass(Packages.org.apache.http.util.EntityUtils);
importClass(Packages.java.util.Base64);

var RM_ENDPOINT = "https://arcadis-teste.rm.cloudtotvs.com.br:8051/wsDataServer/IwsDataServer";
var RM_USERNAME = "moove";
var RM_PASSWORD = "}PW{$8%FeytaqK7-}eQx";
var RM_DATASERVER = "FopRescisaoData";
var RM_CONTEXTO = "CODCOLIGADA=1;CODAPLICACAO=P;CODUSUARIO=moove";

function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("STATUS");
    dataset.addColumn("MESSAGE");
    dataset.addColumn("RESPONSE");
    dataset.addColumn("SOAP");

    try {
        log.info("RM_SAVE_RESCISAO | Iniciando dataset");

        var params = getConstraintsAsObject(constraints);
        var xml = params.XML || "";

        log.info("RM_SAVE_RESCISAO | XML recebido:");
        log.info(xml);

        if (xml == "") {
            dataset.addRow([
                "ERRO",
                "Constraint XML não informada.",
                "",
                ""
            ]);

            return dataset;
        }

        var soapEnvelope = buildSaveRecordEnvelope(
            RM_DATASERVER,
            xml,
            RM_CONTEXTO
        );

        log.info("RM_SAVE_RESCISAO | SOAP montado:");
        log.info(soapEnvelope);

        var result = executeSoapRequest(
            RM_ENDPOINT,
            RM_USERNAME,
            RM_PASSWORD,
            soapEnvelope
        );

        var statusCode = result.statusCode;
        var response = result.response;

        log.info("RM_SAVE_RESCISAO | HTTP Status: " + statusCode);
        log.info("RM_SAVE_RESCISAO | Retorno RM:");
        log.info(response);

        if (statusCode != 200) {
            dataset.addRow([
                "ERRO",
                "RM retornou HTTP " + statusCode,
                response,
                soapEnvelope
            ]);

            return dataset;
        }

        if (isFaultResponse(response)) {
            dataset.addRow([
                "ERRO",
                "RM retornou erro/Fault na integração.",
                response,
                soapEnvelope
            ]);

            return dataset;
        }

        if (
            String(response).indexOf("<SaveRecordResult>") < 0 &&
            String(response).indexOf(":SaveRecordResult>") < 0
        ) {
            dataset.addRow([
                "ERRO",
                "RM respondeu HTTP 200, mas não retornou SaveRecordResult.",
                response,
                soapEnvelope
            ]);

            return dataset;
        }

        dataset.addRow([
            "SUCESSO",
            "Registro enviado ao RM com sucesso.",
            response,
            soapEnvelope
        ]);

        return dataset;

    } catch (e) {
        log.error("RM_SAVE_RESCISAO | ERRO:");
        log.error(String(e));

        dataset.addRow([
            "ERRO",
            String(e),
            "",
            ""
        ]);

        return dataset;
    }
}

function getConstraintsAsObject(constraints) {
    var params = {};

    if (constraints == null) {
        return params;
    }

    for (var i = 0; i < constraints.length; i++) {
        var fieldName = String(constraints[i].fieldName || "").toUpperCase();
        var initialValue = String(constraints[i].initialValue || "");

        params[fieldName] = initialValue;
    }

    return params;
}

function buildSaveRecordEnvelope(dataServerName, xml, contexto) {
    var soap = "";

    soap += '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tot="http://www.totvs.com/">';
    soap += "   <soapenv:Header/>";
    soap += "   <soapenv:Body>";
    soap += "      <tot:SaveRecord>";
    soap += "         <tot:DataServerName>" + escapeXml(dataServerName) + "</tot:DataServerName>";
    soap += "         <tot:XML><![CDATA[" + xml + "]]></tot:XML>";
    soap += "         <tot:Contexto>" + escapeXml(contexto) + "</tot:Contexto>";
    soap += "      </tot:SaveRecord>";
    soap += "   </soapenv:Body>";
    soap += "</soapenv:Envelope>";

    return soap;
}

function executeSoapRequest(endpoint, username, password, soapEnvelope) {
    log.info("RM_SAVE_RESCISAO | Endpoint: " + endpoint);

    var client = HttpClients.createDefault();
    var post = new HttpPost(endpoint);

    post.addHeader("Content-Type", "text/xml; charset=utf-8");
    post.addHeader("SOAPAction", "http://www.totvs.com/IwsDataServer/SaveRecord");

    var auth = username + ":" + password;

    var encodedAuth = Base64.getEncoder().encodeToString(
        new java.lang.String(auth).getBytes("UTF-8")
    );

    post.addHeader("Authorization", "Basic " + encodedAuth);

    post.setEntity(
        new StringEntity(
            soapEnvelope,
            "UTF-8"
        )
    );

    log.info("RM_SAVE_RESCISAO | Executando chamada SOAP...");

    var response = client.execute(post);

    try {
        var statusCode = response.getStatusLine().getStatusCode();

        var responseText = "";

        if (response.getEntity() != null) {
            responseText = EntityUtils.toString(
                response.getEntity(),
                "UTF-8"
            );
        }

        return {
            statusCode: statusCode,
            response: responseText
        };

    } finally {
        response.close();
        client.close();
    }
}

function isFaultResponse(response) {
    if (response == null) {
        return true;
    }

    var text = String(response);

    return (
        text.indexOf("<s:Fault>") >= 0 ||
        text.indexOf("<soap:Fault>") >= 0 ||
        text.indexOf(":Fault>") >= 0 ||
        text.indexOf("InternalServiceFault") >= 0
    );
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