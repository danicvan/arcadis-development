function createDataset(fields, constraints, sortFields) {
    var dataset = DatasetBuilder.newDataset();

    dataset.addColumn("NomeCombo");
    dataset.addColumn("TipoDesligamento");
    dataset.addColumn("TipoAviso");
    dataset.addColumn("MotivoDesligamento");

    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Abandono de emprego");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Ato atentatório contra a seg. nacional");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Ato de improbidade");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Ato de indisciplina ou insubordinação");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Ato lesivo contra o empregador");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Ato lesivo contra outrem");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Condenação criminal");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Desídia no emprego da função");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Embriaguez habitual ou em serviço");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Incont. de conduta ou mau procedimento");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Negociação habitual por conta própria");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Prática constante de jogos de azar");
    addRow(dataset, "MotivoDesligamento", "Dispensa com justa causa", "", "Falta grave - Violação de segredo da empresa");
    addRow(dataset, "TipoAviso", "Dispensa com justa causa", "", "");

    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Indenizado", "Comportamento - Excesso de faltas");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Trabalhado", "Comportamento - Excesso de faltas");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Indenizado", "Comportamento - Falta de alinhamento ao PGN");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Trabalhado", "Comportamento - Falta de alinhamento ao PGN");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Indenizado", "Comportamento - Relacionamento com a chefia");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Trabalhado", "Comportamento - Relacionamento com a chefia");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Indenizado", "Comportamento - Relacionamento com a equipe");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Trabalhado", "Comportamento - Relacionamento com a equipe");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Indenizado", "Desempenho - Desempenho insatisfatório");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Trabalhado", "Desempenho - Desempenho insatisfatório");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Indenizado", "Desmobilização - Encerramento de projeto");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Trabalhado", "Desmobilização - Encerramento de projeto");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Indenizado", "Desmobilização - Falta de mobilidade");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Trabalhado", "Desmobilização - Falta de mobilidade");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Indenizado", "Reestruturação - Redução de quadro");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Trabalhado", "Reestruturação - Redução de quadro");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Indenizado", "Reestruturação - Transferência por desinvestimento");
    addRow(dataset, "MotivoDesligamento", "Dispensa sem justa causa", "Trabalhado", "Reestruturação - Transferência por desinvestimento");
    addRow(dataset, "TipoAviso", "Dispensa sem justa causa", "Indenizado", "");
    addRow(dataset, "TipoAviso", "Dispensa sem justa causa", "Trabalhado", "");

    addRow(dataset, "MotivoDesligamento", "Estágio", "", "Efetivação CLT");
    addRow(dataset, "MotivoDesligamento", "Estágio", "", "Termino de contrato");

    addRow(dataset, "MotivoDesligamento", "Falecimento", "", "");
    addRow(dataset, "TipoAviso", "Falecimento", "", "");

    addRow(dataset, "TipoAviso", "Pedido de demissão", "Cumprimento integral (30 dias de aviso)", "");
    addRow(dataset, "TipoAviso", "Pedido de demissão", "Cumprimento parcial (com desconto dos dias faltantes)", "");
    addRow(dataset, "TipoAviso", "Pedido de demissão", "Cumprimento parcial (com dispensa dos dias faltantes)", "");
    addRow(dataset, "TipoAviso", "Pedido de demissão", "Sem cumprimento de aviso (Descontar 30 dias de aviso do colaborador)", "");
    addRow(dataset, "TipoAviso", "Pedido de demissão", "Sem cumprimento de aviso (Isentar o colaborador do desconto de 30 dias de aviso)", "");

    return dataset;
}

function addRow(dataset, nomeCombo, tipoDesligamento, tipoAviso, motivoDesligamento) {
    dataset.addRow([
        nomeCombo,
        tipoDesligamento,
        tipoAviso,
        motivoDesligamento
    ]);
}