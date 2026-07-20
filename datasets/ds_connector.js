function createDataset(fields, constraints, sortFields) {
    var ds = DatasetBuilder.newDataset();

    ds.addColumn("ENV");
    ds.addColumn("FLUIG_BASE_URL");
    ds.addColumn("FLUIG_START_PROCESS_ENDPOINT");
    ds.addColumn("FLUIG_API_CONSUMER_KEY");
    ds.addColumn("FLUIG_API_CONSUMER_SECRET");
    ds.addColumn("FLUIG_API_ACCESS_TOKEN");
    ds.addColumn("FLUIG_API_TOKEN_SECRET");
    ds.addColumn("FLUIG_USER");
    ds.addColumn("FLUIG_PASSWORD");

    var env = getConstraintValue(constraints, "ENV") || "";

    ds.addRow([
        "HML",
        "https://arcadislogos187305.fluig.cloudtotvs.com.br",
        "/process-management/api/v2/processes/{processId}/start",
        "arcadis-oauth",
        "arcadis-oauth",
        "36974660-da1a-4e89-8ccf-c13487c26c12",
        "9575c8d4-2728-4797-a3ff-b37dba8a2bc05e07fb2d-8165-44a1-84c9-7c49746fbe9d",
        "jean.carlos",
        "jcFluig@2026",
       ]);
    return ds;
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