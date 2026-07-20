function createDataset(fields, constraints, sortFields) {
    var ds = DatasetBuilder.newDataset();

    ds.addColumn("success");
    ds.addColumn("fileName");
    ds.addColumn("pdfBase64");
    ds.addColumn("message");

    try {
        var documentIdTemplate = getConstraintValue(constraints, "documentIdTemplate");
        var nome = getConstraintValue(constraints, "nome");
        var chapa = getConstraintValue(constraints, "chapa");
        var cpf = getConstraintValue(constraints, "cpf");
        var cargo = getConstraintValue(constraints, "cargo");
        var empresa = getConstraintValue(constraints, "empresa");
        var filial = getConstraintValue(constraints, "filial");
        var dataDesligamento = getConstraintValue(constraints, "dataDesligamento");

        if (!documentIdTemplate) {
            throw "documentIdTemplate não informado.";
        }

        var templateBase64 = buscarArquivoGedBase64(documentIdTemplate);

        var payload = {
            templateBase64: templateBase64,
            nome: nome,
            chapa: chapa,
            cpf: cpf,
            cargo: cargo,
            empresa: empresa,
            filial: filial,
            dataDesligamento: dataDesligamento
        };

        var clientService = fluigAPI.getAuthorizeClientService();

        var data = {
            companyId: getValue("WKCompany") + "",
            serviceCode: "SPRING_FLUIG_INTEGRATOR",
            endpoint: "/pdf/desligamento/gerar-base64",
            method: "POST",
            timeoutService: "120",
            params: payload,
            headers: {
                "Content-Type": "application/json"
            }
        };

        var response = clientService.invoke(JSON.stringify(data));

        if (!response || !response.getResult()) {
            throw "Sem retorno da API.";
        }

        var result = JSON.parse(response.getResult());

        ds.addRow([
            result.success + "",
            result.fileName || "",
            result.pdfBase64 || "",
            result.message || ""
        ]);

    } catch (e) {
        ds.addRow([
            "false",
            "",
            "",
            String(e)
        ]);
    }

    return ds;
}

function buscarArquivoGedBase64(documentId) {
    var constraints = [
        DatasetFactory.createConstraint("documentId", documentId, documentId, ConstraintType.MUST)
    ];

    var dsGed = DatasetFactory.getDataset("dts_get_bytes_arquivo_ged", null, constraints, null);

    if (!dsGed || !dsGed.values || dsGed.values.length == 0) {
        throw "Não foi possível buscar o template no GED. documentId: " + documentId;
    }

    var row = dsGed.values[0];

    return row.base64 || row.fileBase64 || row.content || row.bytes || "";
}

function getConstraintValue(constraints, fieldName) {
    if (!constraints) return "";

    for (var i = 0; i < constraints.length; i++) {
        if (constraints[i].fieldName == fieldName) {
            return constraints[i].initialValue;
        }
    }

    return "";
}