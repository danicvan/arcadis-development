function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("status");
    dataset.addColumn("message");
    dataset.addColumn("documentId");
    dataset.addColumn("fileName");
    dataset.addColumn("mimeType");
    dataset.addColumn("base64");
    dataset.addColumn("downloadUrl");
    dataset.addColumn("response");

    try {
        var documentId = getConstraintValue(constraints, "documentId");

        if (!documentId) {
            dataset.addRow([
                "ERROR",
                "Constraint documentId não informada.",
                "",
                "",
                "",
                "",
                "",
                ""
            ]);
            return dataset;
        }

        var downloadUrlResponse = getDownloadUrl(documentId);
        var downloadUrl = extractDownloadUrl(downloadUrlResponse);

        if (!downloadUrl) {
            dataset.addRow([
                "ERROR",
                "Não foi possível obter a URL de download.",
                String(documentId),
                "",
                "",
                "",
                "",
                String(downloadUrlResponse)
            ]);
            return dataset;
        }

        var fileBytes = downloadFileAsBytes(downloadUrl);
        var base64 = java.util.Base64.getEncoder().encodeToString(fileBytes);

        var fileName = extractFileName(downloadUrl);

        dataset.addRow([
            "success",
            "Arquivo convertido para Base64 com sucesso.",
            String(documentId),
            String(fileName),
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            String(base64),
            String(downloadUrl),
            String(downloadUrlResponse)
        ]);

    } catch (e) {
        dataset.addRow([
            "ERROR",
            String(e),
            "",
            "",
            "",
            "",
            "",
            ""
        ]);
    }

    return dataset;
}

function getDownloadUrl(documentId) {
    var clientService = fluigAPI.getAuthorizeClientService();

    var data = {
        companyId: getValue("WKCompany") + "",
        serviceCode: "API_FLUIG",
        endpoint: "/api/public/ecm/document/downloadURL/" + documentId,
        method: "GET",
        timeoutService: "30000",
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

    return result.getResult();
}

function downloadFileAsBytes(fileUrl) {
    var url = new java.net.URL(fileUrl);
    var connection = url.openConnection();

    connection.setConnectTimeout(30000);
    connection.setReadTimeout(30000);

    var inputStream = connection.getInputStream();
    var outputStream = new java.io.ByteArrayOutputStream();

    var buffer = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 8192);
    var bytesRead = 0;

    while ((bytesRead = inputStream.read(buffer)) != -1) {
        outputStream.write(buffer, 0, bytesRead);
    }

    inputStream.close();

    return outputStream.toByteArray();
}

function extractDownloadUrl(response) {
    if (!response) {
        return "";
    }

    var json = JSON.parse(response);

    if (json.content) {
        return json.content;
    }

    return "";
}

function extractFileName(downloadUrl) {
    try {
        var cleanUrl = String(downloadUrl);
        var lastSlash = cleanUrl.lastIndexOf("/");

        if (lastSlash >= 0) {
            return cleanUrl.substring(lastSlash + 1);
        }

        return "template.docx";
    } catch (e) {
        return "template.docx";
    }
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