function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    // Definição das colunas
    dataset.addColumn("HOST");
    dataset.addColumn("PORT");
    dataset.addColumn("USERNAME");
    dataset.addColumn("PASSWORD");
    dataset.addColumn("FROM");

    // Linha com os parâmetros (pode ter só 1)
    dataset.addRow([
        "",	// HOST
        "",	// PORT
        "",	// USERNAME
        "",	// PASSWORD
        ""	// FROM
    ]);

    return dataset;
}
