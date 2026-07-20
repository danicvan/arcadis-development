var LETTER_FOLDER_ID = "412";
var EMAIL_FOLDER_ID = "496";

function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("status");
    dataset.addColumn("type");
    dataset.addColumn("documentId");
    dataset.addColumn("documentName");

    try {
        var searchValue = getConstraintValue(constraints, "searchValue");
        var searchType = getConstraintValue(constraints, "searchType");

        if (isEmpty(searchValue)) {
            dataset.addRow(["erro", "", "", "searchValue não informado."]);
            return dataset;
        }

        if (searchType == "EMAIL") {
            addDocumentsToDataset(dataset, EMAIL_FOLDER_ID, "E-MAIL - " + searchValue, "EMAIL");
            return dataset;
        }

        if (searchType == "LETTER") {
            addDocumentsToDataset(dataset, LETTER_FOLDER_ID, "CARTA DESLIGAMENTO - " + searchValue, "LETTER");
            return dataset;
        }

        addDocumentsToDataset(dataset, LETTER_FOLDER_ID, "CARTA DESLIGAMENTO - " + searchValue, "LETTER");
        addDocumentsToDataset(dataset, EMAIL_FOLDER_ID, "E-MAIL - " + searchValue, "EMAIL");

    } catch (e) {
        dataset.addRow(["erro", "", "", "Erro ao buscar documentos: " + e.toString()]);
    }

    return dataset;
}

function addDocumentsToDataset(dataset, folderId, documentName, type) {
    var documents = getGedDocuments(folderId, documentName);

    if (documents.length == 0) {
        dataset.addRow(["sem_documento", type, "", ""]);
        return;
    }

    for (var i = 0; i < documents.length; i++) {
        dataset.addRow([
            "possui_documento",
            type,
            documents[i].documentId,
            documents[i].documentName
        ]);
    }
}

function getGedDocuments(folderId, nameDoc) {
    var documents = [];

    var constraints = [
        DatasetFactory.createConstraint("DOC_PAI", folderId, folderId, ConstraintType.MUST),
        DatasetFactory.createConstraint("NOME_DOC", nameDoc, nameDoc, ConstraintType.MUST)
    ];

    var ds = DatasetFactory.getDataset("dts_getDocumento", null, constraints, null);

    if (!ds || !ds.rowsCount) {
        return documents;
    }

    for (var i = 0; i < ds.rowsCount; i++) {
        var documentId = ds.getValue(i, "NR_DOCUMENTO");
        var documentName = ds.getValue(i, "DS_PRINCIPAL_DOCUMENTO");

        if (documentId && documentName) {
            documents.push({
                documentId: documentId,
                documentName: documentName
            });
        }
    }

    return documents;
}

function getConstraintValue(constraints, fieldName) {
    if (!constraints) return "";

    for (var i = 0; i < constraints.length; i++) {
        if (constraints[i].fieldName == fieldName) {
            return constraints[i].initialValue || "";
        }
    }

    return "";
}

function isEmpty(value) {
    return value == null || String(value).trim() == "";
}