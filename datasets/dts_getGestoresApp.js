function createDataset(fields, constraints, sortFields) {
    var newDatasetColleague = DatasetBuilder.newDataset();
    var colunas = ["LOGIN", "NOME", "MATRICULA", "GRUPO"]

    for (var c = 0; c < colunas.length; c++) {
        newDatasetColleague.addColumn(colunas[c])
    }

    var constraint = [
        DatasetFactory.createConstraint("colleagueGroupPK.groupId", "g_gestores", "g_gestores", ConstraintType.MUST)
    ]

    var dataset = DatasetFactory.getDataset("colleagueGroup", null, constraint, null)

    if (dataset.rowsCount > 0) {
        for (var x = 0; x < dataset.rowsCount; x++) {
            var matricula = dataset.getValue(x, 'colleagueGroupPK.colleagueId')

            var constraintColleague = [
                DatasetFactory.createConstraint("colleaguePK.colleagueId", matricula, matricula, ConstraintType.MUST)
            ]
            
            var colleague = DatasetFactory.getDataset("colleague", null, constraintColleague, null)

            if (colleague.rowsCount > 0) {
                newDatasetColleague.addRow([
                    colleague.getValue(0, "login"),
                    colleague.getValue(0, "colleagueName"),
                    matricula,
                    dataset.getValue(x, "colleagueGroupPK.groupId")
                ])
            }
        }
    }

    return newDatasetColleague
}