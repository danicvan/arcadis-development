function servicetask77(attempt, message) {
    log.info("----- INTEGRAÇÃO RM - FOPFUNCDATA -> APP VAGAS")

    var nroSequence = DatasetFactory.getDataset("dts_getSequencialNROFicha", null, null, null)
    var nroFicha = parseInt(nroSequence.getValue(0, 'NROFICHA')) + 1

    var chapa = hAPI.getCardValue("txt_chapa_colab")
    var recebimento = 'M'
    var tipoContrat = ''
    var regimeContratacao = hAPI.getCardValue("rd_regime_contrat")
    if (regimeContratacao == 'estagio') {
        tipoContrat = 'T'
    }else if(regimeContratacao == 'aprendiz'){
        tipoContrat = 'Z'
    }else{
        tipoContrat = 'M'
    }
    
    
    var codFuncao = hAPI.getCardValue("hd_cod_cargo")
    var codSecao = hAPI.getCardValue("hd_cod_secao")
    var jornada = hAPI.getCardValue("txt_jornada")
    var codHorario = hAPI.getCardValue("hd_cod_horario")
    var salario = hAPI.getCardValue("hd_salario_aprov_clear")
    
    var splitDataAdmissao = hAPI.getCardValue("dt_admissao_final").split("-")
    var dataAdmissao = splitDataAdmissao[2] + "/" + splitDataAdmissao[1] + "/" + splitDataAdmissao[0]
    var nomeCandidatoAprovado = hAPI.getCardValue('txt_nome_candidato_aprovado')
    var sexo = hAPI.getCardValue('sl_genero_aprovado')
    var splitDtNascimento = hAPI.getCardValue("dt_adm_nascimento").split("-")
    var dtNascimento = splitDtNascimento[2] + "/" + splitDataAdmissao[1] + "/" + splitDataAdmissao[0]
    var cpf = hAPI.getCardValue("hd_adm_cpf")

    log.info("---------------- DADOS VAGA PROC: " + getValue("WKNumState"))
    log.info("CHAPA -> " + chapa)
    log.info("NROFICHA -> " + nroFicha)
    log.info("RECEBIMENTO -> " + recebimento)
    log.info("TIPO -> " + tipoContrat)
    log.info("SECAO -> " + codSecao)
    log.info("JORNADA -> " + jornada)
    log.info("FUNCAO -> " + codFuncao)
    log.info("CODHORARIO -> " + codHorario)
    log.info("SALARIO -> " + salario)
    log.info("DATAADMISSAO -> " + dataAdmissao)
    log.info("NOMEFUNC -> " + nomeCandidatoAprovado)
    log.info("SEXO -> " + sexo)
    log.info("DTNASCIMENTO -> " + dtNascimento)
    log.info("CPF -> " + cpf)
    var constraints = [
        DatasetFactory.createConstraint("CHAPA", chapa, chapa, ConstraintType.MUST),
        DatasetFactory.createConstraint("NROFICHA", nroFicha, nroFicha, ConstraintType.MUST),
        DatasetFactory.createConstraint("RECEBIMENTO", recebimento, recebimento, ConstraintType.MUST),
        DatasetFactory.createConstraint("TIPO", tipoContrat, tipoContrat, ConstraintType.MUST),
        DatasetFactory.createConstraint("SECAO", codSecao, codSecao, ConstraintType.MUST),
        DatasetFactory.createConstraint("JORNADA", jornada, jornada, ConstraintType.MUST),
        DatasetFactory.createConstraint("FUNCAO", codFuncao, codFuncao, ConstraintType.MUST),
        DatasetFactory.createConstraint("CODHORARIO", codHorario, codHorario, ConstraintType.MUST),
        DatasetFactory.createConstraint("SALARIO", salario, salario, ConstraintType.MUST),
        DatasetFactory.createConstraint("DATAADMISSAO", dataAdmissao, dataAdmissao, ConstraintType.MUST),
        DatasetFactory.createConstraint("NOMEFUNC", nomeCandidatoAprovado, nomeCandidatoAprovado, ConstraintType.MUST),
        DatasetFactory.createConstraint("SEXO", sexo, sexo, ConstraintType.MUST),
        DatasetFactory.createConstraint("DTNASCIMENTO", dtNascimento, dtNascimento, ConstraintType.MUST),
        DatasetFactory.createConstraint("CPF", cpf, cpf, ConstraintType.MUST)
    ];

    var dataset = DatasetFactory.getDataset("dts_rm_save_funcionario", null, constraints, null)

    if (dataset.rowsCount > 0) {
        if (dataset.getValue(0, 'STATUS') == "SUCESSO") {
            var result = dataset.getValue(0, 'RESPONSE').split('<SaveRecordResult>')[1].split("</SaveRecordResult>")[0]
            log.info("RESULT ==> ")
            log.info(result)
            log.info(result.length())
            log.info(result.length() > 9)
            if (result.length() > 9) {
                throw result
            }else{
                log.info("DEU MUITO CERTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO.")
                var chapaIntegracao = result.split(";")[1]
                hAPI.setTaskComments('admin', getValue("WKNumProces"),  0, "Funcionário criado com sucesso! Chapa no RM: " + chapaIntegracao)
            }
        }
    }else{
        log.info("ERRO AO EXECUTAR DATASET")
        log.dir(dataset)
        throw "Erro de Integração! Tente novamente ou contate a equipe de TI."
    }

}