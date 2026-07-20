function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("field");
    dataset.addColumn("value");

    try {
        var documentId = getConstraintValue(constraints, "documentId");

        if (!documentId) {
            throw "Informe a constraint documentId.";
        }

        var formDatasetId = "dts_frm_app_abertura_vagas";

        var c1 = DatasetFactory.createConstraint(
            "metadata#id",
            String(documentId),
            String(documentId),
            ConstraintType.MUST
        );

        var c2 = DatasetFactory.createConstraint(
            "metadata#active",
            "true",
            "true",
            ConstraintType.MUST
        );

        var ds = DatasetFactory.getDataset(
            formDatasetId,
            null,
            [c1, c2],
            null
        );

        if (!ds || ds.rowsCount == 0) {
            log.warn("[ds_card_get] Nenhum registro encontrado para metadata#id=" + documentId);
            return dataset;
        }

        var row = 0;

        log.info("[ds_card_get] documentId=" + documentId);
        log.info("[ds_card_get] rowsCount=" + ds.rowsCount);
        log.info("[ds_card_get] metadata#id=" + safeGet(ds, row, "metadata#id"));
        log.info("[ds_card_get] metadata#version=" + safeGet(ds, row, "metadata#version"));
        log.info("[ds_card_get] metadata#active=" + safeGet(ds, row, "metadata#active"));
        log.info("[ds_card_get] metadata#card_index_id=" + safeGet(ds, row, "metadata#card_index_id"));

        dataset.addRow(["__metadata_id__", String(safeGet(ds, row, "metadata#id") || "")]);
        dataset.addRow(["__metadata_version__", String(safeGet(ds, row, "metadata#version") || "")]);
        dataset.addRow(["__metadata_active__", String(safeGet(ds, row, "metadata#active") || "")]);
        dataset.addRow(["__metadata_card_index_id__", String(safeGet(ds, row, "metadata#card_index_id") || "")]);

        for (var c = 0; c < ds.columnsName.length; c++) {
            var field = String(ds.columnsName[c]);

            if (field.indexOf("metadata#") == 0) {
                continue;
            }

            dataset.addRow([
                field,
                String(safeGet(ds, row, field) || "")
            ]);
        }

    } catch (e) {
        log.error("[ds_card_get] ERRO: " + String(e.message || e));
        dataset.addRow(["__ERROR__", String(e.message || e)]);
    }

    return dataset;
}

function safeGet(ds, row, col) {
    try {
        return ds.getValue(row, col);
    } catch (e) {
        return "";
    }
}

function getConstraintValue(constraints, field) {
    if (!constraints) {
        return "";
    }

    for (var i = 0; i < constraints.length; i++) {
        if (String(constraints[i].fieldName || "") == String(field)) {
            return String(constraints[i].initialValue || "");
        }
    }

    return "";
}