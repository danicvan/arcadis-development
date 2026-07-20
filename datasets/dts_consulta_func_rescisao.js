function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("ERRO");
    dataset.addColumn("NOME_COLABORADOR");
    dataset.addColumn("CHAPA_FUNC");
    dataset.addColumn("COD_FUNCAO");
    dataset.addColumn("DESCRICAO_FUNCAO");
    dataset.addColumn("COD_SECAO");
    dataset.addColumn("DESCRICAO_SECAO");
    dataset.addColumn("AREANEGF");
    dataset.addColumn("AREANEG");
    dataset.addColumn("TIPO_MODALIDADE");
    dataset.addColumn("DESCRICAO_MODALIDADE");
    dataset.addColumn("DATA_ADMISSAO");

    var codSentenca = "INTE_RESCISAO1";
    var codSistema = "V";
    var filtro = "";
    var limite = 5;

    if (constraints !== null && constraints.length > 0) {
        for (var i = 0; i < constraints.length; i++) {
            if (String(constraints[i].fieldName) == "FILTRO") {
                filtro = constraints[i].initialValue;
            }

            if (String(constraints[i].fieldName) == "searchValue") {
                filtro = constraints[i].initialValue;
            }

            if (String(constraints[i].fieldName) == "NOME_COLABORADOR") {
                filtro = constraints[i].initialValue;
            }

            if (String(constraints[i].fieldName) == "CHAPA_FUNC") {
                filtro = constraints[i].initialValue;
            }
        }
    }

    try {
        var servico = ServiceManager.getServiceInstance("wsConsultaSQL");
        var instancia = servico.instantiate("com.totvs.WsConsultaSQL");
        var ws = instancia.getRMIwsConsultaSQL();
        var serviceHelper = servico.getBean();

        var authService = serviceHelper.getBasicAuthenticatedClient(
            ws,
            "com.totvs.IwsConsultaSQL",
            "moove",
            "}PW{$8%FeytaqK7-}eQx"
        );

        var parametros = "";

        if (filtro != null && String(filtro).trim() != "") {
            filtro = String(filtro).trim();
            parametros = "FILTRO=%" + filtro + "%";
        }

        var result = authService.realizarConsultaSQL(
            codSentenca,
            1,
            codSistema,
            parametros
        );

        var xml = new XML(result);
        var registros = xml.Resultado;

        var contador = 0;
        
        for each (var item in registros) {
            // if (contador >= limite) {
            //     break;
            // }
            
            log.info("ITENS COLABS: " + item.toString());

            dataset.addRow([
                "",
                getXmlValue(item.NOME_COLABORADOR),
                getXmlValue(item.CHAPA_FUNC),
                getXmlValue(item.COD_FUNCAO),
                getXmlValue(item.DESCRICAO_FUNCAO),
                getXmlValue(item.COD_SECAO),
                getXmlValue(item.DESCRICAO_SECAO),
                getXmlValue(item.AREANEGF),
                getXmlValue(item.AREANEG),
                getXmlValue(item.TIPO_MODALIDADE),
                getXmlValue(item.DESCRICAO_MODALIDADE),
                getXmlValue(item.DATA_ADMISSAO)
            ]);

            // contador++;
        }

    } catch (e) {
        dataset.addRow([
            "Erro: " + getErrorMessage(e),
            "", "", "", "", "", "", "", "", "", "", ""
        ]);
    }

    return dataset;
}

function getXmlValue(value) {
    if (value == null || value == undefined) {
        return "";
    }

    return value.toString();
}

function getErrorMessage(e) {
    if (e == null || e == undefined) {
        return "Erro desconhecido";
    }

    if (e.message) {
        return e.message;
    }

    return String(e);
}