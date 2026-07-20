importClass(Packages.com.fluig.sdk.api.document.DocumentVO);
importClass(Packages.java.util.Base64);

function defineStructure() {}

function onSync(lastSyncDate) {}

function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("status");
    dataset.addColumn("message");
    dataset.addColumn("documentId");
    dataset.addColumn("version");
    dataset.addColumn("fileName");

    try {
        var parentFolder = getConstraintValue(constraints, "parentFolder", "");
        var fileName = getConstraintValue(constraints, "fileName", "");
        var base64 = getConstraintValue(constraints, "base64", "");
        var description = getConstraintValue(constraints, "description", fileName);

        if (!parentFolder) throw "Parâmetro parentFolder é obrigatório.";
        if (!fileName) throw "Parâmetro fileName é obrigatório.";
        if (!base64) throw "Parâmetro base64 é obrigatório.";

        var bytes = Base64.getDecoder().decode(String(base64));

        fluigAPI.getContentFilesService().upload(fileName, bytes);

        var doc = new DocumentVO();

        doc.setDeleted(false);
        doc.setDocumentDescription(description);
        doc.setPhisicalFile(fileName);
        doc.setDocumentType("2");
        doc.setDownloadEnabled(true);
        doc.setInheritSecurity(true);
        doc.setParentDocumentId(parseInt(String(parentFolder), 10));
        doc.setPrivateDocument(false);
        doc.setUpdateIsoProperties(true);
        doc.setUserNotify(false);
        doc.setIndexed(true);
        doc.setActiveVersion(true);
        doc.setTranslated(false);
        doc.setImutable(false);
        doc.setInternalVisualizer(true);

        var created = fluigAPI.getDocumentService().createDocument(doc);

        dataset.addRow([
            "success",
            "Documento salvo no GED com sucesso.",
            String(created.getDocumentId()),
            String(created.getVersion()),
            fileName
        ]);

    } catch (e) {
        dataset.addRow([
            "error",
            String(e && e.message ? e.message : e),
            "",
            "",
            ""
        ]);
    }

    return dataset;
}

function onMobileSync(user) {}

function getConstraintValue(constraints, fieldName, defaultValue) {
    if (constraints != null) {
        for (var i = 0; i < constraints.length; i++) {
            if (String(constraints[i].fieldName) == fieldName) {
                return constraints[i].initialValue;
            }
        }
    }

    return defaultValue;
}