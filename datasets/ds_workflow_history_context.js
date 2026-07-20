function createDataset(fields, constraints, sortFields) {
    var dsOut = DatasetBuilder.newDataset();

    dsOut.addColumn("ok");
    dsOut.addColumn("message");
    dsOut.addColumn("processInstanceId");
    dsOut.addColumn("historyJson");

    try {
        var processInstanceId = getConstraintValueAny(constraints, [
            "PROCESS_INSTANCE_ID",
            "processInstanceId",
            "NUM_PROCESSO",
            "numProcesso"
        ]);

        if (!processInstanceId) {
            throw "Informe PROCESS_INSTANCE_ID ou NUM_PROCESSO.";
        }

        var c1 = DatasetFactory.createConstraint(
            "processHistoryPK.processInstanceId",
            String(processInstanceId),
            String(processInstanceId),
            ConstraintType.MUST
        );

        var dsHist = DatasetFactory.getDataset(
            "processHistory",
            null,
            [c1],
            ["processHistoryPK.movementSequence"]
        );

        var rows = [];
        var userCache = {};

        var total = getDatasetRowsCount(dsHist);

        for (var i = 0; i < total; i++) {
            var movementSequence = getDatasetValue(dsHist, i, [
                "processHistoryPK.movementSequence",
                "movementSequence"
            ]);

            var stateSequence = getDatasetValue(dsHist, i, [
                "stateSequence",
                "processHistoryPK.stateSequence",
                "choosedState",
                "choosedSequence",
                "targetState",
                "state"
            ]);

            var colleagueId = getDatasetValue(dsHist, i, [
                "colleagueId",
                "userId",
                "processHistoryPK.colleagueId",
                "processUser",
                "approverId"
            ]);

            var movementDate = getDatasetValue(dsHist, i, [
                "movementDate",
                "date",
                "processHistoryPK.movementDate",
                "createDate",
                "deadlineDate"
            ]);

            var movementHour = getDatasetValue(dsHist, i, [
                "movementHour",
                "hour",
                "processHistoryPK.movementHour"
            ]);

            var observation = getDatasetValue(dsHist, i, [
                "observation",
                "comments",
                "comment",
                "processHistoryPK.observation",
                "complement"
            ]);

            var colleagueName = "";

            if (colleagueId) {
                colleagueName = getColleagueNameCached(String(colleagueId), userCache);
            }

            movementSequence = cleanNumber(movementSequence);
            stateSequence = cleanNumber(stateSequence);

            rows.push({
                movementSequence: movementSequence,
                stateSequence: stateSequence,
                colleagueId: String(colleagueId || ""),
                colleagueName: String(colleagueName || ""),
                movementDate: normalizeDateOut(movementDate),
                movementHour: normalizeHourOut(movementHour),
                observation: String(observation || "")
            });
        }

        dsOut.addRow([
            "true",
            "Histórico carregado com sucesso.",
            String(processInstanceId),
            toJson(rows)
        ]);
    } catch (e) {
        dsOut.addRow([
            "false",
            e && e.message ? e.message : String(e),
            "",
            "[]"
        ]);
    }

    return dsOut;
}

function getDatasetRowsCount(ds) {
    if (!ds) return 0;

    try {
        if (ds.rowsCount != null && ds.rowsCount != undefined) {
            return parseInt(ds.rowsCount, 10);
        }
    } catch (e) {}

    try {
        if (ds.values && ds.values.length) {
            return ds.values.length;
        }
    } catch (e2) {}

    return 0;
}

function getDatasetValue(ds, rowIndex, keys) {
    if (!ds) return "";

    for (var i = 0; i < keys.length; i++) {
        var key = keys[i];

        try {
            var v = ds.getValue(rowIndex, key);

            if (v != null && v != undefined && String(v) != "") {
                return v;
            }
        } catch (e) {}

        try {
            if (ds.values && ds.values[rowIndex]) {
                var row = ds.values[rowIndex];

                if (row.hasOwnProperty(key)) {
                    var v2 = row[key];

                    if (v2 != null && v2 != undefined && String(v2) != "") {
                        return v2;
                    }
                }
            }
        } catch (e2) {}
    }

    return "";
}

function getConstraintValueAny(constraints, names) {
    if (!constraints) return "";

    for (var i = 0; i < constraints.length; i++) {
        var field = String(constraints[i].fieldName || "").toUpperCase();

        for (var j = 0; j < names.length; j++) {
            if (field == String(names[j]).toUpperCase()) {
                return constraints[i].initialValue;
            }
        }
    }

    return "";
}

function cleanNumber(v) {
    if (v == null || v == undefined) return "";

    return String(v).replace(".0", "").trim();
}

function normalizeDateOut(v) {
    if (v == null || v == undefined || String(v) == "") return "";

    try {
        return new java.text.SimpleDateFormat("dd/MM/yyyy").format(v);
    } catch (e) {}

    return String(v);
}

function normalizeHourOut(v) {
    if (v == null || v == undefined || String(v) == "") return "";

    try {
        return new java.text.SimpleDateFormat("HH:mm").format(v);
    } catch (e) {}

    var s = String(v).trim();

    if (/^\d{4}$/.test(s)) {
        return s.substring(0, 2) + ":" + s.substring(2, 4);
    }

    return s;
}

function toJson(obj) {
    try {
        return JSONUtil.toJSON(obj);
    } catch (e) {
        try {
            return JSON.stringify(obj);
        } catch (e2) {
            return "[]";
        }
    }
}

function getColleagueNameCached(colleagueId, cache) {
    if (!colleagueId) return "";

    if (cache[colleagueId]) {
        return cache[colleagueId];
    }

    try {
        var c1 = DatasetFactory.createConstraint(
            "colleaguePK.colleagueId",
            colleagueId,
            colleagueId,
            ConstraintType.MUST
        );

        var ds = DatasetFactory.getDataset("colleague", null, [c1], null);

        if (ds && ds.rowsCount > 0) {
            var name =
                String(ds.getValue(0, "colleagueName") || "") ||
                String(ds.getValue(0, "mail") || "") ||
                colleagueId;

            cache[colleagueId] = name;

            return name;
        }
    } catch (e) {}

    cache[colleagueId] = colleagueId;

    return colleagueId;
}

function onMobileSync(user) {}
function defineStructure() {}
function onSync(lastSyncDate) {}