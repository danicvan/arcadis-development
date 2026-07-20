function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("status");
    dataset.addColumn("message");
    dataset.addColumn("documentId");
    dataset.addColumn("downloadUrl");
    dataset.addColumn("response");

    try {
        var documentId = getConstraintValue(constraints, "documentId");

        if (!documentId) {
            dataset.addRow(["ERROR", "Constraint documentId não informada.", "", "", ""]);
            return dataset;
        }

        var clientService = fluigAPI.getAuthorizeClientService();

        var data = {
            companyId: getValue("WKCompany") + "",
            serviceCode: "API_FLUIG",
            endpoint: "/api/public/ecm/document/downloadURL/" + documentId,
            method: "GET",
            timeoutService: "3000",
            options: {
                encoding: "UTF-8",
                mediaType: "application/json"
            },
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            }
        };

        var result = clientService.invoke(JSONUtil.toJSON(data));

        var statusCode = result.getHttpStatusResult();
        var response = result.getResult();

        if (!response) {
            dataset.addRow([
                "ERROR",
                "Resposta vazia da API.",
                String(documentId),
                "",
                ""
            ]);
            return dataset;
        }

        if (response.indexOf("<html") >= 0 || response.indexOf("SAMLRequest") >= 0) {
            dataset.addRow([
                "ERROR",
                "A API redirecionou para login SSO/SAML. Verifique se o serviço fluig está autenticando corretamente.",
                String(documentId),
                "",
                String(response)
            ]);
            return dataset;
        }

        var downloadUrl = extractDownloadUrl(response);

        if (statusCode >= 200 && statusCode < 300) {
            dataset.addRow([
                "SUCCESS",
                "URL de download obtida com sucesso.",
                String(documentId),
                String(downloadUrl),
                String(response)
            ]);
        } else {
            dataset.addRow([
                "ERROR",
                "Erro ao consultar API. HTTP " + statusCode,
                String(documentId),
                "",
                String(response)
            ]);
        }

    } catch (e) {
        dataset.addRow([
            "ERROR",
            String(e),
            "",
            "",
            ""
        ]);
    }

    return dataset;
}

function getConstraintValue(constraints, fieldName) {
    if (!constraints) {
        return "";
    }

    for (var i = 0; i < constraints.length; i++) {
        if (constraints[i].fieldName == fieldName) {
            return constraints[i].initialValue;
        }
    }

    return "";
}

function extractDownloadUrl(response) {
    try {
        var json = JSON.parse(response);

        if (json.content) return json.content;
        if (json.downloadUrl) return json.downloadUrl;
        if (json.url) return json.url;

        return response;
    } catch (e) {
        return response;
    }
}