function createDataset(fields, constraints, sortFields) {
    var ds = DatasetBuilder.newDataset();

    ds.addColumn("userCode");
    ds.addColumn("canEdit");
    ds.addColumn("message");

    try {
        var userCode = getValue("WKUser");

        ds.addRow([
            String(userCode),
            "false",
            "Usuário capturado pelo servidor Fluig"
        ]);

    } catch (e) {
        ds.addRow([
            "",
            "false",
            "Erro: " + e
        ]);
    }

    return ds;
}