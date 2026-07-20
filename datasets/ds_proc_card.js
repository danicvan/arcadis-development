function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();
    dataset.addColumn("ok");
    dataset.addColumn("message");
    dataset.addColumn("numeroProcesso");
    dataset.addColumn("documentId");
    dataset.addColumn("state");

    try {
        var numeroProcesso = getConstraintValue(constraints, "numeroProcesso");
        if (!numeroProcesso) throw "Informe a constraint numeroProcesso.";

        var c1 = DatasetFactory.createConstraint("workflowProcessPK.processInstanceId", numeroProcesso, numeroProcesso, ConstraintType.MUST);
        var ds = DatasetFactory.getDataset("workflowProcess", null, [c1], null);

        if (!ds || ds.rowsCount == 0) throw "Processo não encontrado: " + numeroProcesso;

        var documentId = getValueSafe(ds, 0, "cardDocumentId");
        var state = getValueSafe(ds, 0, "stateSequence") || getValueSafe(ds, 0, "processStateSequence") || getValueSafe(ds, 0, "hd_wk_num_state");

        dataset.addRow(["true", "ok", numeroProcesso, documentId, state]);
    } catch (e) {
        dataset.addRow(["false", String(e), "", "", ""]);
    }

    return dataset;
}

function getConstraintValue(constraints, field) {
    if (!constraints) return "";
    for (var i = 0; i < constraints.length; i++) {
        if (constraints[i].fieldName == field) return constraints[i].initialValue;
    }
    return "";
}

function getValueSafe(ds, row, col) {
    try { return ds.getValue(row, col) || ""; } catch (e) { return ""; }
}
