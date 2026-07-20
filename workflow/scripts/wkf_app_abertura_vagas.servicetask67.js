function servicetask67(attempt, message) {
    log.info("startProcess -- Movimentação de Pessoal Processo Interno Misto")
    //startProcess(processId, ativDest, listaColab, "obs", completarTarefa, valoresForm, modoGestor)

    var dataProcess = {
        processId   : "solicitacao_movimentacao_pessoal",
        ativDest    : 0,
        listUsers   : new java.util.ArrayList(),
        obs         : "Processo Seletivo Interno/Misto - Processo de Vagas: " + getValue("WKNumState"),
        completeTask: false,
        modoGestor  : false
    }

    var formData = new java.util.HashMap();

    var fields = [
        // Dados Atuais Colab
        {field: "nmColaborador",    value : hAPI.getCardValue("ztxt_colaborador")},
        {field: "chapaColaborador", value : hAPI.getCardValue("chapaColaborador")},
        {field: "cargoAtual", value : hAPI.getCardValue("cargoAtual")},
        {field: "secaoAtual", value : hAPI.getCardValue("secaoAtual")},
        {field: "bul1Atual", value : hAPI.getCardValue("bul1Atual")},
        {field: "bul2Atual", value : hAPI.getCardValue("bul2Atual")},
        {field: "jornadaAtual", value : hAPI.getCardValue("jornadaAtual")},
        {field: "horarioAtual", value : hAPI.getCardValue("horarioAtual")},
        {field: "regimeAtual", value : hAPI.getCardValue("regimeAtual")},
        {field: "localidadeAtual", value : hAPI.getCardValue("localidadeAtual")},
        {field: "gestorAtual", value : hAPI.getCardValue("gestorAtual")},
        {field: "divisaoAtual", value : hAPI.getCardValue("divisaoAtual")},
        {field: "salarioAtual", value : hAPI.getCardValue("salarioAtual")},
        // Cargo Futuro
        {field: "cargoProposta", value : hAPI.getCardValue("ztxt_cargo_prop")},
        {field: "centroCustoProposta", value : hAPI.getCardValue("ztxt_centro_custo")},
        {field: "secaoProposta", value : hAPI.getCardValue("ztxt_secao")},
        {field: "codSecaoProposta", value : hAPI.getCardValue("hd_cod_secao")},
        {field: "divisaoProposta", value : hAPI.getCardValue("ztxt_divisao")},
        {field: "codDivisaoProposta", value : hAPI.getCardValue("hd_cod_divisao")},
        {field: "bul1Proposta", value : hAPI.getCardValue("ztxt_bul1")},
        {field: "codBul1Proposta", value : hAPI.getCardValue("hd_cod_bul1")},
        {field: "horarioProposta", value : hAPI.getCardValue("ztxt_outros_horarios")},
        {field: "codHorario", value : hAPI.getCardValue("hd_cod_horario")},
        
        
        
        {field: "movOk", value : "sim"},
        {field: "lgpdConfidencialidade", value : "sim"},
        {field: "tipoMovimentacao", value : "Promoção"}
    ]

    for (var x = 0; x < fields.length; x++) {
        formData.put(fields[x].field, fields[x].value)
    }

    var start = hAPI.startProcess(
        dataProcess.processId, 
        dataProcess.ativDest, 
        dataProcess.listUsers, 
        dataProcess.obs, 
        dataProcess.completeTask, 
        formData, 
        dataProcess.modoGestor
    )

    log.info("START RODOU")
    log.dir(start)

    hAPI.setTaskComments('admin', getValue("WKNumProces"),  0, "Início de Processo Interno/Misto. Movimentação de Pessoal " + start.iProcess)
}