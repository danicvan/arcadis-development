/**
 *
 *
 * @param {string[]} fields Campos Solicitados
 * @param {Constraint[]} constraints Filtros
 * @param {string[]} sorts Campos da Ordenação
 * @returns {Dataset}
 */
function createDataset(fields, constraints, sorts) {
    var dataset = DatasetBuilder.newDataset();
        
        var mlPrincipal = "ML001061" // hml

        var myQuery = " SELECT  " +
            "     ml.txt_gestor, " +
            "     ml.hd_mat_gestor, " +
            "     ml.hd_login_gestor, " +
            "     ml.txt_colaborador, " +
            "     ml.hd_mat_colab, " +
            "     ml.hd_login_colab, " +
            "     ml.documentid " +
            " FROM " + mlPrincipal + " ml " +
            " INNER JOIN DOCUMENTO d ON ml.documentid = d.NR_DOCUMENTO " +
            " WHERE  " +
            "   ml.version = (SELECT   " +
            "         MAX(ml2.VERSION)  " +
            "     FROM  " +
            "         " + mlPrincipal + " ml2  " +
            "     WHERE  " +
            "         ml.documentid = ml2.documentid)  AND d.VERSAO_ATIVA = 1 "
        
        if (constraints) {
            for (var x = 0; x < constraints.length; x++) {
                if (constraints[x].fieldName == 'DOCUMENTID') {
                    myQuery+= " AND ml.documentid = '" + constraints[x].initialValue + "'  " 
                }
                
                if (constraints[x].fieldName == 'GESTOR') {
                    myQuery+= " AND ml.hd_mat_gestor = '" + constraints[x].initialValue + "'  " 
                }
                
                if (constraints[x].fieldName == 'COLAB_DELEGADO') {
                    myQuery+= " AND ml.hd_mat_colab = '" + constraints[x].initialValue + "'  " 
                }

            }
        }
        
        try {
            var ic = new javax.naming.InitialContext();
            var conn = ic.lookup("/jdbc/AppDS").getConnection();
            var stmt = conn.createStatement();
            var rs = stmt.executeQuery(myQuery);
            var rsMeta = rs.getMetaData();
            var columnCount = rsMeta.getColumnCount();
            var i = 0;
        
            // Preenchendo automaticamente o nome das colunas do dataset
            for (i = 1; i <= columnCount; ++i) {
                dataset.addColumn(rsMeta.getColumnName(i));
            }
        
            // Preenchendo o dataset
            while (rs.next()) {
                var row = [];
                for (i = 1; i <= columnCount; ++i) {
                    row.push(rs.getString(i));
                }
                dataset.addRow(row);
            }
        } catch (e) {
            log.error("ERRO => " + e.message);
        } finally {
            if (rs != null) {
                rs.close();
            }
            if (stmt != null) {
                stmt.close();
            }
            if (conn != null) {
                conn.close();
            }
            if (ic != null) {
                ic.close();
            }
        }
        
    return dataset;
}

