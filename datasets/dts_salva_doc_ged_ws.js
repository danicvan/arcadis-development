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
        var user = getConstraintValue(constraints, "user", "");
        var password = getConstraintValue(constraints, "password", "");
        var companyId = getConstraintValue(constraints, "companyId", getValue("WKCompany"));
        var parentFolder = getConstraintValue(constraints, "parentFolder", "");
        var fileName = getConstraintValue(constraints, "fileName", "");
        var base64 = getConstraintValue(constraints, "base64", "");

        if (!user) throw "Parâmetro user é obrigatório.";
        if (!password) throw "Parâmetro password é obrigatório.";
        if (!parentFolder) throw "Parâmetro parentFolder é obrigatório.";
        if (!fileName) throw "Parâmetro fileName é obrigatório.";
        if (!base64) throw "Parâmetro base64 é obrigatório.";

        var result = createSimpleDocumentGED(
            user,
            password,
            companyId,
            parentFolder,
            fileName,
            base64
        );

        dataset.addRow([
            "success",
            "Documento salvo no GED com sucesso.",
            String(result.getDocumentId()),
            String(result.getVersion()),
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

function createSimpleDocumentGED(user, password, companyId, parentFolder, fileName, base64) {
    var serviceManager = ServiceManager.getService("ECMDocumentService");
    var serviceHelper = serviceManager.getBean();

    var attachmentArray = serviceHelper.instantiate("com.totvs.technology.ecm.dm.ws.AttachmentArray");
    var attachment = serviceHelper.instantiate("com.totvs.technology.ecm.dm.ws.Attachment");

    var serviceClass = serviceHelper.instantiate("com.totvs.technology.ecm.dm.ws.ECMDocumentServiceService");
    var service = serviceClass.getDocumentServicePort();

    attachment.setFileName(fileName);
    attachment.setFileSize(1);
    attachment.setAttach(true);
    attachment.setEditing(false);
    attachment.setPrincipal(true);
    attachment.setFilecontent(
        java.util.Base64.getMimeDecoder().decode(
            new java.lang.String(base64).getBytes()
        )
    );

    attachmentArray.getItem().add(attachment);

    var result = service.createSimpleDocument(
        user,
        password,
        parseInt(companyId),
        parseInt(parentFolder),
        user,
        fileName,
        attachmentArray
    );

    if (result == null || result.getItem().size() == 0) {
        throw "Erro ao criar documento no GED.";
    }

    return result.getItem().get(0);
}