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

        var myQuery = " SELECT * " +
            " FROM DOCUMENTO d " +
            " WHERE  d.VERSAO_ATIVA = 1  "
        
        if (constraints) {
            for (var x = 0; x < constraints.length; x++) {
                if (constraints[x].fieldName == 'DOCUMENTID') {
                    myQuery+= " AND d.ND_DOCUMENTO = '" + constraints[x].initialValue + "'  " 
                }
                
                if (constraints[x].fieldName == 'DOC_PAI') {
                    myQuery+= " AND d.NR_DOCUMENTO_PAI = '" + constraints[x].initialValue + "'  " 
                }
                
                if (constraints[x].fieldName == 'NOME_DOC') {
                    myQuery+= " AND d.DS_PRINCIPAL_DOCUMENTO LIKE '%" + constraints[x].initialValue + "%'  " 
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

