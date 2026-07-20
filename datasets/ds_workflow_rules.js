function createDataset(fields, constraints, sortFields) {
    var ds = DatasetBuilder.newDataset();

    var processId = getConstraint(constraints, "PROCESS_ID", "");
    var versionParam = getConstraint(constraints, "VERSION", "");
    var allTasks = String(getConstraint(constraints, "ALL_TASKS", "false")).toLowerCase() == "true";
    var debug = String(getConstraint(constraints, "DEBUG", "false")).toLowerCase() == "true";

    if (!processId) {
        ds.addColumn("erro");
        ds.addRow(["Constraint PROCESS_ID é obrigatória."]);
        return ds;
    }

    var ic = null;
    var conn = null;
    var stmt = null;
    var rs = null;

    try {
        ic = new javax.naming.InitialContext();
        conn = ic.lookup("/jdbc/AppDS").getConnection();

        var dbInfo = getDbInfo(conn);
        var dbType = dbInfo.type;
        var sql = buildSql(dbType, processId, versionParam);

        if (debug) {
            ds.addColumn("databaseProduct");
            ds.addColumn("databaseType");
            ds.addColumn("sql");
            ds.addRow([dbInfo.productName, dbType, sql]);
            return ds;
        }

        ds.addColumn("processId");
        ds.addColumn("version");
        ds.addColumn("atividade");
        ds.addColumn("nomeAtividade");
        ds.addColumn("grupo");
        ds.addColumn("papel");
        ds.addColumn("colleague");
        ds.addColumn("codMecanismo");
        ds.addColumn("nomeMecanismo");
        ds.addColumn("admin");
        ds.addColumn("databaseType");
        ds.addColumn("rawPreview");
        ds.addColumn("rawConfigEstado");
        ds.addColumn("rawConfigMecanismo");

        stmt = conn.createStatement();
        rs = stmt.executeQuery(sql);

        for (; rs.next();) {
            var version = nvl(rs.getString("NUM_VERS"));
            var atividade = nvl(rs.getString("NUM_SEQ"));
            var nomeAtividade = nvl(rs.getString("NOME_ATIVIDADE"));
            var codMecanismo = nvl(rs.getString("COD_MECAN_ATRIBUIC"));
            var nomeMecanismo = nvl(rs.getString("NOM_MECAN_ATRIBUIC"));

            var configEstado = cut(rs.getString("DSL_CONFIGUR_MECAN_ATRIBUIC"), 1000);
            var configMecanismo = cut(rs.getString("DSL_MECAN_ATRIBUIC"), 1000);

            var raw = configEstado;
            if (!raw) {
                raw = configMecanismo;
            }

            var rawFull = configEstado + " " + configMecanismo;

            var grupo = extractGroup(rawFull);
            var papel = extractRole(rawFull);
            var colleague = extractColleague(rawFull);

            if (!allTasks && !grupo && !papel && !colleague) {
                continue;
            }

            ds.addRow([
                processId,
                version,
                atividade,
                nomeAtividade,
                grupo,
                papel,
                colleague,
                codMecanismo,
                nomeMecanismo,
                "true",
                dbType,
                cut(rawFull, 200),
                configEstado,
                configMecanismo
            ]);
        }

        ds.addRow([
            processId,
            versionParam,
            "*",
            "Administrador",
            "",
            "admin",
            "",
            "",
            "Regra administrativa coringa",
            "true",
            dbType,
            "",
            "",
            ""
        ]);

    } catch (e) {
        log.error("[ds_workflow_regras_generico] ERRO: " + e);

        ds = DatasetBuilder.newDataset();
        ds.addColumn("erro");
        ds.addRow([String(e.message || e)]);

    } finally {
        if (rs != null) rs.close();
        if (stmt != null) stmt.close();
        if (conn != null) conn.close();
        if (ic != null) ic.close();
    }

    return ds;
}

function buildSql(dbType, processId, versionParam) {
    var p = escapeSql(processId);

    var nomeAtividade;
    if (dbType == "oracle") {
        nomeAtividade = "NVL(ep.DES_ESTADO, ep.NOM_ESTADO)";
    } else if (dbType == "sqlserver") {
        nomeAtividade = "ISNULL(ep.DES_ESTADO, ep.NOM_ESTADO)";
    } else {
        nomeAtividade = "IFNULL(ep.DES_ESTADO, ep.NOM_ESTADO)";
    }

    var versionFilter = "";
    if (versionParam) {
        versionFilter = " AND ep.NUM_VERS = " + parseInt(versionParam, 10) + " ";
    } else {
        versionFilter =
            " AND ep.NUM_VERS = ( " +
            "     SELECT MAX(v.NUM_VERS) " +
            "     FROM vers_def_proces v " +
            "     WHERE v.COD_EMPRESA = ep.COD_EMPRESA " +
            "       AND v.COD_DEF_PROCES = ep.COD_DEF_PROCES " +
            "       AND v.LOG_ATIV = 1 " +
            " ) ";
    }

    return (
        " SELECT DISTINCT " +
        "     ep.COD_DEF_PROCES, " +
        "     ep.NUM_VERS, " +
        "     ep.NUM_SEQ, " +
        "     " + nomeAtividade + " AS NOME_ATIVIDADE, " +
        "     ep.COD_MECAN_ATRIBUIC, " +
        "     ep.DSL_CONFIGUR_MECAN_ATRIBUIC, " +
        "     ma.NOM_MECAN_ATRIBUIC, " +
        "     ma.DSL_MECAN_ATRIBUIC " +
        " FROM estado_proces ep " +
        " LEFT JOIN mecan_atribuic ma " +
        "        ON ma.COD_EMPRESA = ep.COD_EMPRESA " +
        "       AND ma.COD_MECAN_ATRIBUIC = ep.COD_MECAN_ATRIBUIC " +
        " WHERE ep.COD_DEF_PROCES = '" + p + "' " +
        versionFilter +
        " ORDER BY ep.NUM_SEQ "
    );
}

function getDbInfo(conn) {
    var meta = conn.getMetaData();
    var productName = String(meta.getDatabaseProductName() || "");
    var productLower = productName.toLowerCase();

    var type = "unknown";

    if (productLower.indexOf("mysql") >= 0 || productLower.indexOf("mariadb") >= 0) {
        type = "mysql";
    } else if (productLower.indexOf("oracle") >= 0) {
        type = "oracle";
    } else if (
        productLower.indexOf("microsoft") >= 0 ||
        productLower.indexOf("sql server") >= 0
    ) {
        type = "sqlserver";
    }

    return {
        productName: productName,
        type: type
    };
}

function getConstraint(constraints, name, defaultValue) {
    if (!constraints) return defaultValue;

    for (var i = 0; i < constraints.length; i++) {
        if (String(constraints[i].fieldName).toUpperCase() == String(name).toUpperCase()) {
            return constraints[i].initialValue;
        }
    }

    return defaultValue;
}

function extractGroup(raw) {
    raw = nvl(raw);

    var m = raw.match(/Pool:Group:([A-Za-z0-9_\-.]+)/);
    if (m && m[1]) return cleanToken(m[1]);

    m = raw.match(/groupId["'=:\s]+([A-Za-z0-9_\-.]+)/i);
    if (m && m[1]) return cleanToken(m[1]);

    m = raw.match(/<group[^>]*>(.*?)<\/group>/i);
    if (m && m[1]) return cleanToken(m[1]);

    return "";
}

function extractRole(raw) {
    raw = nvl(raw);

    var m = raw.match(/Pool:Role:([A-Za-z0-9_\-.]+)/);
    if (m && m[1]) return cleanToken(m[1]);

    m = raw.match(/roleId["'=:\s]+([A-Za-z0-9_\-.]+)/i);
    if (m && m[1]) return cleanToken(m[1]);

    m = raw.match(/<role[^>]*>(.*?)<\/role>/i);
    if (m && m[1]) return cleanToken(m[1]);

    return "";
}

function extractColleague(raw) {
    raw = nvl(raw);

    var m = raw.match(/Pool:User:([A-Za-z0-9_\-.]+)/);
    if (m && m[1]) return cleanToken(m[1]);

    m = raw.match(/colleagueId["'=:\s]+([A-Za-z0-9_\-.]+)/i);
    if (m && m[1]) return cleanToken(m[1]);

    m = raw.match(/<colleague[^>]*>(.*?)<\/colleague>/i);
    if (m && m[1]) return cleanToken(m[1]);

    m = raw.match(/<user[^>]*>(.*?)<\/user>/i);
    if (m && m[1]) return cleanToken(m[1]);

    return "";
}

function cleanToken(value) {
    return String(value || "")
        .replace(/[",;<>]/g, "")
        .replace(/^\s+|\s+$/g, "");
}

function cut(value, size) {
    value = nvl(value);

    if (value.length > size) {
        return value.substring(0, size);
    }

    return value;
}

function nvl(value) {
    if (value == null || value == undefined) {
        return "";
    }

    return String(value);
}

function escapeSql(value) {
    return String(value || "").replace(/'/g, "''");
}