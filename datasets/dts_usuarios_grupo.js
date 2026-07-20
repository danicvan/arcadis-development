function defineStructure() {

}

function onSync(lastSyncDate) {

}

function createDataset(fields, constraints, sortFields) {

    var oDataset = DatasetBuilder.newDataset();

    oDataset.addColumn("NOME");
    oDataset.addColumn("MATRICULA");
    oDataset.addColumn("EMAIL");

    var cGroup;

    if (constraints != null) {
        if (constraints[0].fieldName == 'GRUPO') {
            cGroup = constraints[0].initialValue.trim();
        }
    }

    var oGroupConstraint = DatasetFactory.createConstraint("colleagueGroupPK.groupId", cGroup, cGroup, ConstraintType.MUST);
    var oUserGroupDataset = DatasetFactory.getDataset("colleagueGroup", null, [oGroupConstraint], null);

    for (var a = 0; a < oUserGroupDataset.rowsCount; a++) {

        var cRegistration = oUserGroupDataset.getValue(a, 'colleagueGroupPK.colleagueId');

        var oRegistrationConstraint = DatasetFactory.createConstraint("colleaguePK.colleagueId", cRegistration, cRegistration, ConstraintType.MUST);
        var oUsersDataset = DatasetFactory.getDataset("colleague", null, [oRegistrationConstraint], null);

        for (var b = 0; b < oUsersDataset.rowsCount; b++) {

            oDataset.addRow([
                oUsersDataset.getValue(b, 'colleagueName'),
                cRegistration,
                oUsersDataset.getValue(b, 'mail')
            ]);
        }
    }

    return oDataset;
}

function onMobileSync(user) {

}