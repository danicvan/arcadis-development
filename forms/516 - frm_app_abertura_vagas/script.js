var PAINEIS_CANDIDATO_INDICADO = [
    {
        painel: "#painelPerfilCandidato",
        collapse: "#divPerfilCandidato"
    },
    {
        painel: "#painelCompetencias",
        collapse: "#divCompetencias"
    }
];

$(document).ready(() => {
    const state = getWKState();
    if (state == 0) {
        setCentroCusto();

        const isManager = validateManager(dfUser);
        if (isManager.length > 0) {
            $("#hd_mat_gestor").val(dfUser);
        } else {
            const isDelegate = validateColab(dfUser);
            if (isDelegate.length > 0) {
                setTimeout(() => {
                    $("#gestor").show();
                    reloadZoomFilterValues("ztxt_gestor", "COLAB_DELEGADO," + dfUser);

                    FLUIGC.toast({
                        title: "Seleção de Gestor: ",
                        message:
                            "Você foi delegado para realizar processos, selecione o gestor para prosseguir.",
                        type: "info",
                    });
                }, 800);
            } else {
                $("#form_vagas").hide();

                FLUIGC.toast({
                    title: "Erro ao realizar processo: ",
                    message:
                        "Você não tem permissão para realizar o fluxo. Contate a equipe de TI para mais informações.",
                    type: "danger",
                });

                return;
            }
        }

        setTimeout(() => {
            reloadZoomFilterValues("lista_kit_tecnologia", "KIT,kitTecnologia");

            reloadZoomFilterValues("lista_kit_perifericos", "KIT,kitPerifericos");

            reloadZoomFilterValues("lista_kit_ergonomia", "KIT,kitErgonomia");

            reloadZoomFilterValues("lista_kit_uniformes", "KIT,kitUniformes");

            reloadZoomFilterValues("lista_kit_epi", "TIPOKIT,kitEPI");
        }, 1000);
    }

    if (state == 37) {
        const setTextFields = [
            { field: "nome_solic", text: $("#txt_solicitante").val() },
            { field: "secao", text: $("#ztxt_secao").val() },
            {
                field: "tipo_projeto",
                text: `${document.querySelector('[name="rd_info_projeto"]').value}`,
            },
            { field: "nome_projeto", text: `${$("#txt_projeto_alocacao").val()}` },
            {
                field: "horario",
                text: $("#txt_horario_desc").val() || $("#ztxt_outros_horarios").val(),
            },
            { field: "cc", text: $("#ztxt_centro_custo").val() },
            { field: "divisao", text: $("#ztxt_divisao").val() },
            { field: "bul_1", text: $("#ztxt_bul1").val() },
            { field: "bul_2", text: $("#ztxt_bul2").val() },
            { field: "prazo_contrato", text: $("#txt_prazo_contrato").val() },
            { field: "cargo_aprovado", text: $("#ztxt_cargo_prop").val() },
            { field: "salario_aprovado", text: $("#txt_salario_prop").val() },
            {
                field: "tipo_ctr",
                text: document.querySelector('[name="rd_regime_contrat"]').value,
            },
            { field: "obs_cargos_salario", text: $("#txta_coment_aprovacao").val() },
        ];

        setTextFields.forEach((data) => $(`#${data.field}`).text(data.text));

		if ($("#hd_aprov_process_selet").val() == "carta") {
			$("#painelCartaProposta").show();
		}
    }

	if (state == 60) {
		const setTextFields = [
            { field: "solic", text: $("#txt_solicitante").val() },
			{ field: "centro_custo", text: $("#ztxt_centro_custo").val() },
            { field: "secao_ad", text: $("#ztxt_secao").val() },
            {
				field: "horario_ad",
                text: $("#txt_horario_desc").val() || $("#ztxt_outros_horarios").val(),
            },
			{ field: "candidato", text: $("#txt_nome_candidato_aprovado").val() },
            { field: "prazo_contrato_ad", text: $("#txt_prazo_contrato").val() },
            {
                field: "tipo_ctr_ad",
                text: document.querySelector('[name="rd_regime_contrat"]').value,
            },
            { field: "resp_envio", text: '' }
        ];

        setTextFields.forEach((data) => $(`#${data.field}`).text(data.text));
	}
});

const clearBRL = value => {
	if (value != "") {
		
		$("#hd_salario_aprov_clear").val(value.replaceAll(".", "").replace(",", ".").replace("R$", ""))
		return
	}

	$("#hd_salario_aprov_clear").val("")
}

const clearCPF = value => {
	if (value != "") {
		
		$("#hd_adm_cpf").val(value.replaceAll(".", "").replace("-",""))
		return 
	}

	$("#hd_adm_cpf").val("")
}

function validateColab(colleagueId) {
    var constraint = [
        DatasetFactory.createConstraint(
            "COLAB_DELEGADO",
            colleagueId,
            colleagueId,
            ConstraintType.MUST,
        ),
    ];

    var dataset = DatasetFactory.getDataset(
        "dts_getDelegacoesVagas",
        null,
        constraint,
        null,
    ).values;

    return dataset;
}

function validateManager(colleagueId) {
    var constraint = [
        DatasetFactory.createConstraint(
            "colleagueGroupPK.groupId",
            "g_gestores",
            "g_gestores",
            ConstraintType.MUST,
        ),
        DatasetFactory.createConstraint(
            "colleagueGroupPK.colleagueId",
            colleagueId,
            colleagueId,
            ConstraintType.MUST,
        ),
    ];

    var dataset = DatasetFactory.getDataset(
        "colleagueGroup",
        null,
        constraint,
        null,
    ).values;

    return dataset;
}

const setCentroCusto = () => {
    const constraint = [
        DatasetFactory.createConstraint(
            "COLAB_DELEGADO",
            dfUser,
            dfUser,
            ConstraintType.MUST,
        ),
    ];

    const dataset = DatasetFactory.getDataset(
        "dts_getCadCentrosCustoVagas",
        null,
        constraint,
    ).values;

    if (dataset.length == 0) {
        FLUIGC.toast({
            title: "Erro ao consultar Centro de Custo!",
            message:
                "Você não tem centros de custo cadastrados, contate seu superior.",
            type: "danger",
        });

        return;
    }

    const settingsExampleDataset = {
        source: dataset,
        displayKey: "txt_cc",
        style: {
            tableSelectedLineClass: "info",
        },
        table: {
            header: [
                {
                    title: "Código",
                    size: "col-xs-3",
                    dataorder: "hd_cod_cc",
                },
                {
                    title: "Nome",
                    size: "col-xs-9",
                    dataorder: "txt_cc",
                    standard: true,
                },
            ],
            renderContent: ["hd_cod_cc", "txt_cc"],
        },
    };

    const filter = FLUIGC.filter("#ztxt_centro_custo", settingsExampleDataset);

    filter.on("fluig.filter.item.added", (data) =>
        $("#hd_cod_ccusto").val(data.item.hd_cod_cc),
    );
    filter.on("fluig.filter.itemRemoved", () => $("#hd_cod_ccusto").val(""));
};

const getSelectedKits = (tipoKit, kit) => {
    const getKits = DatasetFactory.getDataset("dts_kits_vagas", null, [
        DatasetFactory.createConstraint(
            "TIPOKIT",
            tipoKit,
            tipoKit,
            ConstraintType.MUST,
        ),
        DatasetFactory.createConstraint("KIT", kit, kit, ConstraintType.MUST),
    ]).values;

    return getKits;
};

const brlValue = (value) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
        value,
    );

const getDescCargo = (id) => {
    let desc = "";

    switch (id) {
        case "cargoAtual":
            desc = "Cargo Atual";
            break;
        case "secaoAtual":
            desc = "Seção Atual";
            break;
        case "bul1Atual":
            desc = "BUL1 Atual";
            break;
        case "bul2Atual":
            desc = "BUL2 Atual";
            break;
        case "jornadaAtual":
            desc = "Jornada Atual";
            break;
        case "horarioAtual":
            desc = "Horário Atual";
            break;
        case "regimeAtual":
            desc = "Regime Atual";
            break;
        case "localidadeAtual":
            desc = "Localidade Atual";
            break;
        case "gestorAtual":
            desc = "Gestor Atual";
            break;
        case "divisaoAtual":
            desc = "Divisão Atual";
            break;
        case "salarioAtual":
            desc = "Salário Atual";
            break;

        default:
            break;
    }

    return desc;
};

function setSelectedZoomItem(selectedItem) {
    if (selectedItem.inputId == 'ztxt_gestor') {
		$("#hd_mat_gestor").val(selectedItem.hd_mat_gestor);
	}
	
	if (selectedItem.inputId == "ztxt_divisao") {
        $("#hd_cod_divisao").val(selectedItem.IDDIVISAO);
        window.ztxt_bul1.disable(false);
        reloadZoomFilterValues("ztxt_bul1", "CODIGO," + selectedItem.IDDIVISAO);
    }

    if (selectedItem.inputId == "ztxt_bul1") {
        $("#hd_cod_bul1").val(selectedItem.IDBUL1);
        window.ztxt_bul2.disable(false);
        reloadZoomFilterValues("ztxt_bul2", "CODIGO," + selectedItem.IDBUL1);
    }

    if (selectedItem.inputId == "ztxt_bul2") {
        $("#hd_cod_bul2").val(selectedItem.IDBUL2 || "");
        $("#txt_resp_aprov_bul2").val(selectedItem.Responsavel || "");
        $("#hd_email_bul2").val(selectedItem.EmailResponsavel || "")

		const constraint = [
			DatasetFactory.createConstraint("mail", selectedItem.EmailResponsavel, selectedItem.EmailResponsavel, ConstraintType.MUST )
		]

		const dataset = DatasetFactory.getDataset("colleague", null, constraint).values

		const matricula = dataset.length > 0 ? dataset[0]['colleaguePK.colleagueID'] : 'dd8a037b-10ab-4f51-a739-fc4d41b433d4' //matrícula dev

		$("#hd_matricula_bul2").val(matricula)

		if (dataset.length == 0) {
			FLUIGC.toast({
				title 	: "Erro ao buscar aprovador BUL2: ",
				message : `Responsável ${selectedItem.Responsavel} não foi encontrado no Fluig. Entre em contato com o time de TI ou RH.`,
				type	: "warning"
			})
		}
    }

    if (selectedItem.inputId == "ztxt_secao") {
        const { RUA, CIDADE, ESTADO, BAIRRO, COMPLEMENTO, CEP, CODIGO, NUMERO } =
            selectedItem;

        const fields = [
            { field: "txt_endereco", value: `${RUA}, ${NUMERO}` },
            { field: "txt_complemento", value: COMPLEMENTO },
            { field: "txt_bairro", value: BAIRRO },
            { field: "txt_cidade", value: CIDADE },
            { field: "txt_estado", value: ESTADO },
            { field: "txt_cep", value: CEP },
            { field: "hd_cod_secao", value: CODIGO },
        ];

        fields.forEach((f) => $(`#${f.field}`).val(f.value));
    }

    if (selectedItem.inputId == "ztxt_cargo_prop") {
        const cargo = selectedItem.CARGO;

        $("#hd_engenharia").val(selectedItem.ENGENHARIA);

        $("#sl_cargo_proposto").val(cargo);
        $("#hd_cod_cargo").val(selectedItem.CODIGO);
    }

    if (selectedItem.inputId == "ztxt_colaborador") {
        const constraint = [
            DatasetFactory.createConstraint(
                "CHAPA",
                selectedItem.CHAPA,
                selectedItem.CHAPA,
                ConstraintType.MUST,
            ),
        ];
        const dsSituacao = DatasetFactory.getDataset(
            "ds_consulta_situacao_colaborador",
            null,
            constraint,
            null,
        ).values;

        if (dsSituacao.length > 0 && dsSituacao[0].ERRO == "") {
            const {
                CARGO,
                SECAO,
                BUL1,
                BUL2,
                JORNADA,
                HORARIO,
                REGIME,
                LOCALIDADE,
                GESTOR,
                DIVISAO,
                SALARIO,
            } = dsSituacao[0];

            const fields = [
                { field: "cargoAtual", value: CARGO },
                { field: "secaoAtual", value: SECAO },
                { field: "bul1Atual", value: BUL1 },
                { field: "bul2Atual", value: BUL2 },
                { field: "jornadaAtual", value: JORNADA },
                { field: "horarioAtual", value: HORARIO },
                { field: "regimeAtual", value: REGIME },
                { field: "localidadeAtual", value: LOCALIDADE },
                { field: "gestorAtual", value: GESTOR },
                { field: "divisaoAtual", value: DIVISAO },
                { field: "salarioAtual", value: SALARIO },
                { field: "chapaColaborador", value: selectedItem.CHAPA },
            ];

            fields.forEach((f) => $(`#${f.field}`).val(f.value));

            const structureInfos = fields
                .map(
                    (f) =>
                        `<p><span style="font-weight: bold;">${getDescCargo(f.field)}</span>: ${f.value}</p>`,
                )
                .join("");
            $("#dados_rm").html(structureInfos);
        } else {
            FLUIGC.toast({
                title: "Atenção",
                message: "Não foram localizadas as informações do colaborador",
                type: "warning",
            });
        }
    }

    if (selectedItem.inputId == "ztxt_outros_horarios") {
        $("#hd_cod_horario").val(selectedItem.CODIGO);
    }

    const kits = {
        lista_kit_tecnologia: () => {
            const getKitsSelected = getSelectedKits("kitTecnologia", selectedItem.ID);

            const kitsSelected = getKitsSelected
                .map((k) => `* ${k.NOMEPRODUTO} \n`)
                .join("");
            $("#txt_kit_tecnologia_desc").val(kitsSelected);
        },
        lista_kit_perifericos: () => {
            const getKitsSelected = getSelectedKits(
                "kitPerifericos",
                selectedItem.ID,
            );

            const kitsSelected = getKitsSelected
                .map((k) => `* ${k.NOMEPRODUTO} \n`)
                .join("");
            $("#txt_kit_perifericos_desc").val(kitsSelected);

            const valueKit = parseFloat(getKitsSelected[0].VALORUNITARIO);

            const totalValue = $("#txt_valor_total")
                .val()
                .split("R$")[1]
                .replaceAll(".", "")
                .replaceAll(",", ".");
            const newValue = valueKit + parseFloat(totalValue);
            const formatValue = brlValue(newValue);
            $("#txt_valor_total").val(formatValue);
            $("#valor_periferico").text(brlValue(valueKit));
        },
        lista_kit_ergonomia: () => {
            const getKitsSelected = getSelectedKits("kitErgonomia", selectedItem.ID);

            const kitsSelected = getKitsSelected
                .map((k) => `* ${k.NOMEPRODUTO} \n`)
                .join("");
            $("#txt_kit_ergonomia_desc").val(kitsSelected);

            const valueErg = getKitsSelected
                .map((value) => parseFloat(value.VALORUNITARIO))
                .reduce((a, b) => a + b, 0);
            const valueKit = parseFloat(valueErg);

            const totalValue = $("#txt_valor_total")
                .val()
                .split("R$")[1]
                .replaceAll(".", "")
                .replaceAll(",", ".");
            const newValue = valueKit + parseFloat(totalValue);
            const formatValue = brlValue(newValue);
            $("#txt_valor_total").val(formatValue);
            $("#valor_ergonomia").text(brlValue(valueKit));
        },
        lista_kit_uniformes: () => {
            const getKitsSelected = getSelectedKits("kitUniformes", selectedItem.ID);

            const kitsSelected = getKitsSelected
                .map((k) => `* ${k.NOMEPRODUTO} \n`)
                .join("");
            // $("#txt_kit_tecnologia_desc").val(kitsSelected)

            const valueUniformes = getKitsSelected
                .map((value) => parseFloat(value.VALORUNITARIO))
                .reduce((a, b) => a + b, 0);
            const valueKit = parseFloat(valueUniformes);

            const totalValue = $("#txt_valor_total")
                .val()
                .split("R$")[1]
                .replaceAll(".", "")
                .replaceAll(",", ".");
            const newValue = valueKit + parseFloat(totalValue);
            const formatValue = brlValue(newValue);
            $("#txt_valor_total").val(formatValue);
            $("#valor_uniforme").text(brlValue(valueKit));
        },
        lista_kit_epi: () => {
            const getKitsSelected = getSelectedKits("kitEPI", selectedItem.ID);

            const kitsSelected = selectedItem.nomeProduto;
            $("#txt_kit_epi_desc").val(kitsSelected);

            const valueEPI = getKitsSelected
                .map((value) => parseFloat(value.VALORUNITARIO))
                .reduce((a, b) => a + b, 0);
            const valueKit = parseFloat(valueEPI);

            const totalValue = $("#txt_valor_total")
                .val()
                .split("R$")[1]
                .replaceAll(".", "")
                .replaceAll(",", ".");
            const newValue = valueKit + parseFloat(totalValue);
            const formatValue = brlValue(newValue);
            $("#txt_valor_total").val(formatValue);
            $("#valor_epi").text(brlValue(valueKit));
        },
    };

    if (kits[selectedItem.inputId]) {
        kits[selectedItem.inputId]();
    }
}

function removedZoomItem(removedItem) {
    if (removedItem.inputId == 'ztxt_gestor') {
		$("#hd_mat_gestor").val('');
	}

    if (removedItem.inputId == "ztxt_divisao") {
        $("#hd_cod_divisao").val("");
        window.ztxt_bul1.clear();
        window.ztxt_bul1.disable(true);
        window.ztxt_bul2.clear();
        window.ztxt_bul2.disable(true);
    }

    if (removedItem.inputId == "ztxt_bul1") {
        window.ztxt_bul2.clear();
        window.ztxt_bul2.disable(true);
    }

    if (removedItem.inputId == "ztxt_bul2") {
        $("#txt_resp_aprov_bul2").val("");
    }

    if (removedItem.inputId == "ztxt_cargo_prop") {
        $("#hd_engenharia").val("");
        $("#sl_cargo_proposto").val("");
    }

    if (removedItem.inputId == "ztxt_outros_horarios") {
        $("#hd_cod_horario").val("");
    }

    if (removedItem.inputId == "ztxt_secao") {
        const fields = [
            "txt_endereco",
            "txt_complemento",
            "txt_bairro",
            "txt_cidade",
            "txt_estado",
            "txt_cep",
        ];

        fields.forEach((f) => $(`#${f}`).val(""));
    }

    if (removedItem.inputId == "ztxt_colaborador") {
        const fields = [
            "cargoAtual",
            "secaoAtual",
            "bul1Atual",
            "bul2Atual",
            "jornadaAtual",
            "horarioAtual",
            "regimeAtual",
            "localidadeAtual",
            "gestorAtual",
            "divisaoAtual",
            "salarioAtual",
            "chapaColaborador",
        ];

        fields.forEach((f) => $(`#${f}`).val(""));

        $("#dados_rm").html("");
    }

    const kits = {
        lista_kit_tecnologia: () => {
            $("#txt_kit_tecnologia_desc").val("");
        },
        lista_kit_perifericos: () => {
            const getKitsSelected = getSelectedKits("kitPerifericos", removedItem.ID);
            $("#txt_kit_perifericos_desc").val("");

            const valueKit = parseFloat(getKitsSelected[0].VALORUNITARIO);

            const totalValue = $("#txt_valor_total")
                .val()
                .split("R$")[1]
                .replaceAll(".", "")
                .replaceAll(",", ".");
            const newValue = parseFloat(totalValue) - valueKit;
            const formatValue = brlValue(newValue);
            $("#txt_valor_total").val(formatValue);
            $("#valor_periferico").text("R$0,00");
        },
        lista_kit_ergonomia: () => {
            const getKitsSelected = getSelectedKits("kitErgonomia", removedItem.ID);

            $("#txt_kit_ergonomia_desc").val("");

            const valueErg = getKitsSelected
                .map((value) => parseFloat(value.VALORUNITARIO))
                .reduce((a, b) => a + b, 0);
            const valueKit = parseFloat(valueErg);

            const totalValue = $("#txt_valor_total")
                .val()
                .split("R$")[1]
                .replaceAll(".", "")
                .replaceAll(",", ".");
            const newValue = parseFloat(totalValue) - valueKit;
            const formatValue = brlValue(newValue);
            $("#txt_valor_total").val(formatValue);
            $("#valor_ergonomia").text("R$0,00");
        },
        lista_kit_uniformes: () => {
            const getKitsSelected = getSelectedKits("kitUniformes", removedItem.ID);

            const valueUniformes = getKitsSelected
                .map((value) => parseFloat(value.VALORUNITARIO))
                .reduce((a, b) => a + b, 0);
            const valueKit = parseFloat(valueUniformes);

            const totalValue = $("#txt_valor_total")
                .val()
                .split("R$")[1]
                .replaceAll(".", "")
                .replaceAll(",", ".");
            const newValue = parseFloat(totalValue) - valueKit;
            const formatValue = brlValue(newValue);
            $("#txt_valor_total").val(formatValue);
            $("#valor_uniforme").text("R$0,00");
        },
        lista_kit_epi: () => {
            const getKitsSelected = getSelectedKits("kitEPI", removedItem.ID);

            $("#txt_kit_epi_desc").val("");

            const valueEPI = getKitsSelected
                .map((value) => parseFloat(value.valorUnitario))
                .reduce((a, b) => a + b, 0);
            const valueKit = parseFloat(valueEPI);

            const totalValue = $("#txt_valor_total")
                .val()
                .split("R$")[1]
                .replaceAll(".", "")
                .replaceAll(",", ".");
            const newValue = valueKit + parseFloat(totalValue);
            const formatValue = brlValue(newValue);
            $("#txt_valor_total").val(formatValue);
            $("#valor_epi").text(brlValue(valueKit));
        },
    };

    if (kits[removedItem.inputId]) {
        kits[removedItem.inputId]();
    }
}

const setFormNoBilable = () => {
    const hmtl = `
        <div>
            <p>
                A solicitação de abertura de vaga para contratação de indiretos
                (no billable) requer o envio do formulário Recruitment Request Non Fee Erning
                devidamente preenchido em inglês. O não envio deste formulário implica no cancelamento
                automático da solicitação. Por favor, entre em contato com o time de Recrutamento & Seleção
                para orientações. 
            </p>
            <button class="btn btn-info" onclick="JSInterface.showCamera('RRNFE - Recruitment Request Non Fee Erning')">Anexar</button>
        </div>
    `;
    FLUIGC.modal(
        {
            title: "",
            content: hmtl,
            id: "fluig-modal",
            actions: [
                {
                    label: "Fechar",
                    autoClose: true,
                },
            ],
        },
        function (err, data) {
            if (err) {
                // Tratar Erro
            } else {
                // Fazer algo com os dados (data)
            }
        },
    );
};

const selectedTypeClock = (radioValue) => {
    if (radioValue == "administrativo") {
        window.ztxt_outros_horarios.clear();
        $("#zoom-horarios").hide();
        $("#horário-proposto").show();
    } else {
        $("#zoom-horarios").show();
        $("#horário-proposto").hide();
    }
};

const setSalarial = (salario) => $("#txt_salario_proposto").val(salario);

const processoInternoMisto = () => {
    $("#hd_aprov_process_selet").val("interno");

    $("#painelCriarMovimentacao").show();

    const fieldsValue = [
        { field: "txt_cargo_aprovado", value: $("#ztxt_cargo_prop").val()[0] },
        { field: "txt_secao", value: $("#ztxt_secao").val()[0] },
        {
            field: "txt_cidade_estado",
            value: `${$("#txt_cidade").val()} - ${$("#txt_estado").val()}`,
        },
        {
            field: "txt_horario",
            value:
                $("#txt_horario_desc").val() || $("#ztxt_outros_horarios").val()[0],
        },
    ];

    fieldsValue.forEach((f) => $(`#${f.field}`).val(f.value));
};

(function (window, $) {
    if (!$) {
        return;
    }

    window.WKFApplyUiRules = function () {
        var rule = window.WKF_UI_RULE;

        if (!rule) {
            $("#form_vagas").show();
            return;
        }

        injectWkfUiCss();

        $("#form_vagas").show();

        var allPanels = [
            "painelDadosGerais",
            "painelDadosVaga",
            "painelDadosAdicionais",
            "painelKitsAdmissionais",
            "painelPerfilCandidato",
            "painelCompetencias",
            "painelAprovacaoSalarios",
            "painelAprovacaoBUL2",
            "painelAprovacaoGP",
            "painelAprovacaoEngenharia",
            "painelAprovacaoDiretoria",
            "painelProcessoSeletivo",
            "painelResumoProcessoSeletivo",
            "painelCriarMovimentacao",
            "painelAdmissao",
            "painelAdmissaoDevolucao",
            "painelAdmissaoAsoBradesco",
            "painelAdmissaoChecklist",
            "painelAdmissaoUniformeEpi",
            "painelAdmissaoExportar",
            "painelAdmissaoFinalizar",
			"painelAceiteCartaProposta"
        ];

        var visiblePanels = wkfCsv(rule.visiblePanels);
        var visibleFields = wkfCsv(rule.visibleFields);
        var editableFields = wkfCsv(rule.editableFields);
        var readonlyFields = wkfCsv(rule.readonlyFields);
        var hiddenFields = wkfCsv(rule.hiddenFields);
        var requiredFields = wkfCsv(rule.requiredFields);

        var allFields = wkfUnique(
            []
                .concat(visibleFields)
                .concat(editableFields)
                .concat(readonlyFields)
                .concat(hiddenFields),
        );

        applyPanelsVisibility(allPanels, visiblePanels);

        for (var i = 0; i < allFields.length; i++) {
            var fieldName = allFields[i];

            if (isOnlyHiddenInput(fieldName)) {
                continue;
            }

            var isHidden = wkfContains(hiddenFields, fieldName);
            var isVisible = wkfContains(visibleFields, fieldName) && !isHidden;
            var isEditable = wkfContains(editableFields, fieldName) && !isHidden;
            var isRequired = wkfContains(requiredFields, fieldName) && isVisible;

            setFieldVisible(fieldName, isVisible);
            setFieldRequiredVisual(fieldName, isRequired);

            if (isVisible && isEditable) {
                unlockField(fieldName);
            } else {
                lockField(fieldName);
            }
        }

        installZoomGlobalGuards();

        $("#form_vagas").show();
    };

    function applyPanelsVisibility(allPanels, visiblePanels) {
        for (var i = 0; i < allPanels.length; i++) {
            var panelId = allPanels[i];
            var $panel = $("#" + panelId);

            if (!$panel.length) {
                continue;
            }

            if (wkfContains(visiblePanels, panelId)) {
                $panel.show();
            } else {
                $panel.hide();
            }
        }
    }

    function setFieldVisible(fieldName, visible) {
        var $wrap = getFieldWrapper(fieldName);

        if (!$wrap.length) {
            return;
        }

        if (visible) {
            $wrap.show();
        } else {
            $wrap.hide();
        }
    }

    function lockField(fieldName) {
        if (isOnlyHiddenInput(fieldName)) {
            return;
        }

        var $els = getFieldElements(fieldName);

        if (!$els.length) {
            return;
        }

        storeOriginalValue(fieldName);

        $els.each(function () {
            var $el = $(this);
            var kind = getFieldKind($el);

            if (kind == "hidden") {
                return;
            }

            $el.attr("data-wkf-locked", "true");
            $el.addClass("wkf-field-locked");

            if (
                kind == "text" ||
                kind == "textarea" ||
                kind == "number" ||
                kind == "date"
            ) {
                $el.attr("readonly", "readonly");
                bindRestoreEvents(fieldName, $el);
                return;
            }

            if (kind == "select") {
                lockSelect(fieldName, $el);
                return;
            }

            if (kind == "radio" || kind == "checkbox") {
                lockRadioOrCheckbox(fieldName, $el);
                return;
            }

            if (kind == "zoom") {
                lockZoom(fieldName, $el);
                return;
            }

            $el.attr("readonly", "readonly");
            bindRestoreEvents(fieldName, $el);
        });
    }

    function unlockField(fieldName) {
        if (isOnlyHiddenInput(fieldName)) {
            return;
        }

        var $els = getFieldElements(fieldName);
        var $wrap = getFieldWrapper(fieldName);

        if (!$els.length) {
            return;
        }

        $els.each(function () {
            var $el = $(this);

            $el.removeAttr("readonly");
            $el.removeAttr("data-wkf-locked");
            $el.removeAttr("tabindex");
            $el.removeClass("wkf-field-locked");
            $el.removeClass("wkf-select-locked");
            $el.removeClass("wkf-choice-locked");
            $el.removeClass("wkf-zoom-locked");
            $el.off(".wkfLock");
        });

        $wrap.removeClass("wkf-wrapper-locked");
        $wrap.off(".wkfLock");
        $wrap
            .find(
                ".select2-container, .bootstrap-tagsinput, .input-group-addon, .fluigicon, .fs-cursor-pointer",
            )
            .removeClass("wkf-ui-locked")
            .off(".wkfLock");
    }

    function lockSelect(fieldName, $el) {
        $el.addClass("wkf-select-locked");
        $el.attr("tabindex", "-1");

        bindRestoreEvents(fieldName, $el);

        $el.off("change.wkfLock").on("change.wkfLock", function () {
            restoreOriginalValue(fieldName);
        });
    }

    function lockRadioOrCheckbox(fieldName, $el) {
        var $wrap = getFieldWrapper(fieldName);

        $el.addClass("wkf-choice-locked");
        $el.attr("tabindex", "-1");

        $wrap.addClass("wkf-wrapper-locked");

        $wrap.off("click.wkfLock mousedown.wkfLock keydown.wkfLock change.wkfLock");
        $wrap.on(
            "click.wkfLock mousedown.wkfLock keydown.wkfLock change.wkfLock",
            "input",
            function (e) {
                e.preventDefault();
                e.stopImmediatePropagation();

                setTimeout(function () {
                    restoreOriginalValue(fieldName);
                }, 1);

                return false;
            },
        );
    }

    function lockZoom(fieldName, $el) {
        var $wrap = getFieldWrapper(fieldName);

        $el.addClass("wkf-zoom-locked");
        $el.attr("readonly", "readonly");
        $el.attr("tabindex", "-1");

        $wrap.addClass("wkf-wrapper-locked");

        bindRestoreEvents(fieldName, $el);

        $wrap
            .find(
                ".select2-container, .bootstrap-tagsinput, .input-group-addon, .fluigicon, .fs-cursor-pointer",
            )
            .addClass("wkf-ui-locked")
            .off("click.wkfLock mousedown.wkfLock keydown.wkfLock")
            .on("click.wkfLock mousedown.wkfLock keydown.wkfLock", function (e) {
                e.preventDefault();
                e.stopImmediatePropagation();

                setTimeout(function () {
                    restoreOriginalValue(fieldName);
                }, 1);

                return false;
            });

        $wrap.off(
            "click.wkfLockZoom mousedown.wkfLockZoom keydown.wkfLockZoom",
            "input",
        );
        $wrap.on(
            "click.wkfLockZoom mousedown.wkfLockZoom keydown.wkfLockZoom",
            "input",
            function (e) {
                e.preventDefault();
                e.stopImmediatePropagation();

                setTimeout(function () {
                    restoreOriginalValue(fieldName);
                }, 1);

                return false;
            },
        );
    }

    function bindRestoreEvents(fieldName, $el) {
        $el.off(
            "keydown.wkfLock keypress.wkfLock paste.wkfLock beforeinput.wkfLock input.wkfLock change.wkfLock",
        );

        $el.on(
            "keydown.wkfLock keypress.wkfLock paste.wkfLock beforeinput.wkfLock",
            function (e) {
                if ($(this).attr("data-wkf-locked") == "true") {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    return false;
                }
            },
        );

        $el.on("input.wkfLock change.wkfLock", function () {
            if ($(this).attr("data-wkf-locked") == "true") {
                restoreOriginalValue(fieldName);
            }
        });
    }

    function setFieldRequiredVisual(fieldName, required) {
        var $wrap = getFieldWrapper(fieldName);

        if (!$wrap.length) {
            return;
        }

        var $label = $wrap.find("label").first();

        if (!$label.length) {
            return;
        }

        $label.find(".wkf-required-marker").remove();

        if (required) {
            $label.prepend(
                '<span class="wkf-required-marker" style="color:#d9534f;">* </span>',
            );
        }
    }

    function getFieldElements(fieldName) {
        return $(
            '[name="' + escapeAttr(fieldName) + '"], #' + escapeId(fieldName),
        ).filter("input, select, textarea");
    }

    function getFieldWrapper(fieldName) {
        var $els = getFieldElements(fieldName);

        if (!$els.length) {
            return $();
        }

        if (isOnlyHiddenInput(fieldName)) {
            return $();
        }

        var $wrap = $els.first().closest(".form-group");

        if (!$wrap.length) {
            $wrap = $els.first().closest(".checkbox, .radio");
        }

        return $wrap;
    }

    function getFieldKind($el) {
        var tag = String($el.prop("tagName") || "").toLowerCase();
        var type = String($el.attr("type") || "").toLowerCase();

        if (type == "hidden") {
            return "hidden";
        }

        if (type == "zoom" || $el.attr("data-zoom")) {
            return "zoom";
        }

        if (tag == "select" && $el.attr("type") == "zoom") {
            return "zoom";
        }

        if (tag == "select") {
            return "select";
        }

        if (tag == "textarea") {
            return "textarea";
        }

        if (type == "radio") {
            return "radio";
        }

        if (type == "checkbox") {
            return "checkbox";
        }

        if (type == "number") {
            return "number";
        }

        if (type == "date") {
            return "date";
        }

        return "text";
    }

    function isOnlyHiddenInput(fieldName) {
        var $els = getFieldElements(fieldName);

        if (!$els.length) {
            return false;
        }

        var total = $els.length;
        var hiddenCount = 0;

        $els.each(function () {
            if (String($(this).attr("type") || "").toLowerCase() == "hidden") {
                hiddenCount++;
            }
        });

        return total == hiddenCount;
    }

    function storeOriginalValue(fieldName) {
        var $els = getFieldElements(fieldName);

        if (!$els.length || isOnlyHiddenInput(fieldName)) {
            return;
        }

        if ($els.first().attr("data-wkf-original-stored") == "true") {
            return;
        }

        var value = getCurrentValue(fieldName);

        $els.attr("data-wkf-original-value", value);
        $els.attr("data-wkf-original-stored", "true");
    }

    function getOriginalValue(fieldName) {
        var $els = getFieldElements(fieldName);

        if (!$els.length) {
            return "";
        }

        return $els.first().attr("data-wkf-original-value") || "";
    }

    function restoreOriginalValue(fieldName) {
        var $els = getFieldElements(fieldName);

        if (!$els.length || isOnlyHiddenInput(fieldName)) {
            return;
        }

        var original = getOriginalValue(fieldName);
        setCurrentValue(fieldName, original);
    }

    function getCurrentValue(fieldName) {
        var $els = getFieldElements(fieldName);

        if (!$els.length) {
            return "";
        }

        var kind = getFieldKind($els.first());

        if (kind == "radio") {
            var $checked = $els.filter(":checked");
            return $checked.length ? String($checked.val()) : "";
        }

        if (kind == "checkbox") {
            var values = [];

            $els.filter(":checked").each(function () {
                values.push(String($(this).val()));
            });

            return values.join("||");
        }

        var value = $els.first().val();

        if (value == null || value == undefined) {
            return "";
        }

        return String(value);
    }

    function setCurrentValue(fieldName, value) {
        var $els = getFieldElements(fieldName);

        if (!$els.length || isOnlyHiddenInput(fieldName)) {
            return;
        }

        var kind = getFieldKind($els.first());

        if (kind == "radio") {
            $els.prop("checked", false);

            $els.each(function () {
                if (String($(this).val()) == String(value)) {
                    $(this).prop("checked", true);
                }
            });

            return;
        }

        if (kind == "checkbox") {
            var selected = String(value || "").split("||");

            $els.each(function () {
                $(this).prop("checked", wkfContains(selected, String($(this).val())));
            });

            return;
        }

        $els.first().val(value);
    }

    function installZoomGlobalGuards() {
        if (window.WKF_ZOOM_GUARD_INSTALLED) {
            return;
        }

        window.WKF_ZOOM_GUARD_INSTALLED = true;

        var originalSetSelectedZoomItem = window.setSelectedZoomItem;
        var originalRemovedZoomItem = window.removedZoomItem;

        window.setSelectedZoomItem = function (selectedItem) {
            var zoomField = getZoomFieldNameFromItem(selectedItem);

            if (zoomField && isFieldLockedByRule(zoomField)) {
                setTimeout(function () {
                    restoreOriginalValue(zoomField);
                }, 1);

                return false;
            }

            if (typeof originalSetSelectedZoomItem == "function") {
                return originalSetSelectedZoomItem.apply(this, arguments);
            }
        };

        window.removedZoomItem = function (removedItem) {
            var zoomField = getZoomFieldNameFromItem(removedItem);

            if (zoomField && isFieldLockedByRule(zoomField)) {
                setTimeout(function () {
                    restoreOriginalValue(zoomField);
                }, 1);

                return false;
            }

            if (typeof originalRemovedZoomItem == "function") {
                return originalRemovedZoomItem.apply(this, arguments);
            }
        };
    }

    function getZoomFieldNameFromItem(item) {
        if (!item) {
            return "";
        }

        return item.inputId || item.inputName || item.name || item.id || "";
    }

    function isFieldLockedByRule(fieldName) {
        var rule = window.WKF_UI_RULE;

        if (!rule) {
            return false;
        }

        if (isOnlyHiddenInput(fieldName)) {
            return false;
        }

        var editableFields = wkfCsv(rule.editableFields);
        var hiddenFields = wkfCsv(rule.hiddenFields);

        if (wkfContains(hiddenFields, fieldName)) {
            return true;
        }

        return !wkfContains(editableFields, fieldName);
    }

    function injectWkfUiCss() {
        if ($("#wkf-ui-rules-css").length) {
            return;
        }

        var css = "";
        css += "<style id='wkf-ui-rules-css'>";
        css +=
            ".wkf-field-locked{background-color:#f5f5f5!important;cursor:not-allowed!important;}";
        css += ".wkf-wrapper-locked{cursor:not-allowed!important;}";
        css += ".wkf-wrapper-locked label{cursor:not-allowed!important;}";
        css +=
            ".wkf-ui-locked{pointer-events:none!important;opacity:.75;cursor:not-allowed!important;}";
        css +=
            ".wkf-select-locked{pointer-events:none!important;background-color:#f5f5f5!important;cursor:not-allowed!important;}";
        css +=
            ".wkf-choice-locked{pointer-events:none!important;cursor:not-allowed!important;}";
        css +=
            ".wkf-zoom-locked{background-color:#f5f5f5!important;cursor:not-allowed!important;}";
        css += "</style>";

        $("head").append(css);
    }

    function wkfCsv(value) {
        var out = [];

        if (!value) {
            return out;
        }

        var parts = String(value).split(",");

        for (var i = 0; i < parts.length; i++) {
            var item = $.trim(parts[i]);

            if (item) {
                out.push(item);
            }
        }

        return out;
    }

    function wkfContains(arr, value) {
        arr = arr || [];
        value = String(value || "");

        for (var i = 0; i < arr.length; i++) {
            if (String(arr[i]) == value) {
                return true;
            }
        }

        return false;
    }

    function wkfUnique(arr) {
        var out = [];

        arr = arr || [];

        for (var i = 0; i < arr.length; i++) {
            if (arr[i] && !wkfContains(out, arr[i])) {
                out.push(arr[i]);
            }
        }

        return out;
    }

    function escapeAttr(value) {
        return String(value || "").replace(/"/g, '\\"');
    }

    function escapeId(value) {
        return String(value || "").replace(
            /([ #;?%&,.+*~\':"!^$[\]()=>|\/@])/g,
            "\\$1",
        );
    }

    $(document).ready(function () {
        window.WKFApplyUiRules();

        setTimeout(function () {
            window.WKFApplyUiRules();
        }, 500);

        setTimeout(function () {
            window.WKFApplyUiRules();
        }, 1500);
    });
})(window, window.jQuery);

document.addEventListener("DOMContentLoaded", function () {
    var activity = String(document.getElementById("hd_wk_num_state").value);
    if (activity === "0" || activity === "1" || activity === "4" || activity === "") {
        showReturnNoticeModal();
    }
});

function showReturnNoticeModal() {
    setTimeout(function () {
        FLUIGC.modal({
            title: "",
            content:
                '<div style="font-size:16px; line-height:1.6;">' +
                "<p>" +
                "Caro Gestor(a), " +
                "\n\n" +
                "As vagas criadas para cargos de Engenharia (diversas disciplinas, exceto Ambiental - Florestal, Agrimensor, Agrônomo), TI, Segurança do Trabalho, Minas, Planejamento e para Analista Técnico, serão consideradas para a análise da Gestão Técnica de D&E Process, no início do Fluxo de Abertura de Vagas." +
                "</p>" +
                "</div>",

            id: "modal-prazo-devolucao",

            size: "full",

            actions: [
                {
                    label: "Continuar",
                    autoClose: true,
                },
            ],
        });
    }, 3000);
}

function showAndUnlockContainer(containerSelector) {
    var $container = $(containerSelector);

    if (!$container.length) {
        return;
    }

    $container.show().css("display", "");

    $container
        .find(".form-group, .row, .checkbox, .radio, .alert, .col-md-1, .col-md-2, .col-md-3, .col-md-4, .col-md-5, .col-md-6, .col-md-7, .col-md-8, .col-md-9, .col-md-10, .col-md-11, .col-md-12")
        .show()
        .css("display", "")
        .removeClass("wkf-wrapper-locked")
        .off(".wkfLock")
        .off(".wkfLockZoom")
        .css("pointer-events", "");

    $container
        .find(".wkf-wrapper-locked")
        .removeClass("wkf-wrapper-locked")
        .show()
        .css("display", "")
        .off(".wkfLock")
        .off(".wkfLockZoom");

    $container
        .find("input, textarea, select, button")
        .each(function () {
            unlockFieldElement($(this));
        });

    $container
        .find(".select2-container, .bootstrap-tagsinput, .input-group-addon, .fluigicon, .fs-cursor-pointer")
        .removeClass("wkf-ui-locked")
        .off(".wkfLock")
        .off(".wkfLockZoom")
        .css("pointer-events", "");

    unlockZoomInsideContainer($container);
}

function unlockFieldElement($field) {
    if (!$field || !$field.length) {
        return;
    }

    var tagName = String($field.prop("tagName") || "").toLowerCase();
    var type = String($field.attr("type") || "").toLowerCase();

    // remove eventos diretamente no campo
    $field.off(".frontLock");
    $field.off(".wkfLock");

    // remove eventos no wrapper, que é onde checkbox/radio ficam travados
    $field
        .closest(".form-group, .checkbox, .radio")
        .off(".frontLock")
        .off(".wkfLock")
        .off(".wkfLockZoom");

    $field
        .prop("readonly", false)
        .prop("disabled", false)
        .removeAttr("readonly")
        .removeAttr("disabled")
        .removeAttr("tabindex")
        .removeAttr("data-front-locked")
        .removeAttr("data-wkf-locked")
        .removeAttr("data-locked-value");

    $field.removeClass(
        "field-front-locked wkf-field-locked wkf-choice-locked wkf-select-locked wkf-zoom-locked"
    );

    if (type === "radio" || type === "checkbox" || tagName === "select") {
        $field.css("pointer-events", "");
    }

    $field
        .closest(".form-group, .checkbox, .radio")
        .show()
        .css("display", "")
        .removeClass("wkf-wrapper-locked")
        .css("pointer-events", "");
}

function unlockZoomInsideContainer($container) {
    $container
        .find("input[type='zoom'], input[data-zoom], .zoomField")
        .each(function () {
            var $zoom = $(this);
            var id = $zoom.attr("id");

            unlockFieldElement($zoom);

            if (id) {
                $("#" + id)
                    .removeClass("field-front-locked wkf-field-locked")
                    .off(".frontLock")
                    .prop("readonly", false)
                    .removeAttr("readonly")
                    .removeAttr("data-front-locked")
                    .removeAttr("data-wkf-locked");

                $("#" + id)
                    .closest(".form-group")
                    .find("input, button, span, div")
                    .removeClass("field-front-locked wkf-field-locked wkf-choice-locked")
                    .off(".frontLock")
                    .removeAttr("data-front-locked")
                    .removeAttr("data-wkf-locked")
                    .removeAttr("tabindex")
                    .css("pointer-events", "");
            }
        });
}

function hideContainer(containerSelector, clearFields) {
    var $container = $(containerSelector);

    if (!$container.length) {
        return;
    }

    if (clearFields === true) {
        clearContainerFields(containerSelector);
    }

    $container.hide();
}

function clearContainerFields(containerSelector) {
    var $container = $(containerSelector);

    $container
        .find("input[type='text'], input[type='number'], input[type='date'], input[type='email'], textarea, select")
        .val("");

    $container
        .find("input[type='radio'], input[type='checkbox']")
        .prop("checked", false);
}

function mostrarPerfilCandidato() {
    showAndUnlockContainer("#painelPerfilCandidato");

    $("#divPerfilCandidato")
        .show()
        .css("display", "")
        .collapse("show");

    showAndUnlockContainer("#divPerfilCandidato");
}

function esconderPerfilCandidato() {
    $("#divPerfilCandidato").collapse("hide");
    hideContainer("#painelPerfilCandidato", true);
}

function togglePerfilCandidato() {
    var valor = $('input[name="rd_cand_indicado"]:checked').val();

    if (valor === "nao") {
        mostrarPerfilCandidato();
    } else {
        esconderPerfilCandidato();
    }
}

$(document).ready(function () {
    bindCandIndicado();
    togglePaineisCandidatoIndicado();
});

function bindCandIndicado() {
    $('input[name="rd_cand_indicado"]')
        .off("change.togglePaineisCandidatoIndicado")
        .on("change.togglePaineisCandidatoIndicado", function () {
            togglePaineisCandidatoIndicado();
        });
}

function togglePaineisCandidatoIndicado() {
    var valor = $('input[name="rd_cand_indicado"]:checked').val();

    if (valor === "nao") {
        mostrarPaineisCandidatoIndicado();
    } else {
        esconderPaineisCandidatoIndicado();
    }
}

function mostrarPaineisCandidatoIndicado() {
    for (var i = 0; i < PAINEIS_CANDIDATO_INDICADO.length; i++) {
        var item = PAINEIS_CANDIDATO_INDICADO[i];

        showAndUnlockContainer(item.painel);

        if (item.collapse) {
            $(item.collapse)
                .show()
                .css("display", "")
                .collapse("show");

            showAndUnlockContainer(item.collapse);
        }
    }

    atualizarPercentuaisCompetencias();
}

function esconderPaineisCandidatoIndicado() {
    for (var i = 0; i < PAINEIS_CANDIDATO_INDICADO.length; i++) {
        var item = PAINEIS_CANDIDATO_INDICADO[i];

        if (item.collapse) {
            $(item.collapse).collapse("hide");
        }

        hideContainer(item.painel, true);
    }

    $("#sp_perc_comp").text("0%");
    $("#sp_perc_req").text("0%");
}

var WKF_COMPETENCIAS = [
    "chk_gestao_equipe",
    "chk_negociacao",
    "chk_comunicacao",
    "chk_organizacao",
    "chk_inovacao",
    "chk_visao_estrat",
    "chk_gestao_tecnica",
    "chk_visao_sistem",
    "chk_senso_urgencia",
    "chk_foco_result",
    "chk_trab_equipe",
    "chk_foco_solucao",
    "chk_pontualidade",
    "chk_foco_cliente",
    "chk_planejamento",
    "chk_proatividade",
    "chk_rel_interp"
];

var WKF_REQUISITOS = [
    "chk_form_acad_req",
    "chk_exp_especifica",
    "chk_conh_tec_req"
];

function calcularPercentualCheckboxes(campos) {
    if (!campos || campos.length === 0) {
        return 0;
    }

    var total = campos.length;
    var marcados = 0;

    for (var i = 0; i < campos.length; i++) {
        var id = campos[i];

        if ($("#" + id).is(":checked")) {
            marcados++;
        }
    }

    return Math.round((marcados / total) * 100);
}

function atualizarPercentuaisCompetencias() {
    var percComp = calcularPercentualCheckboxes(WKF_COMPETENCIAS);
    var percReq = calcularPercentualCheckboxes(WKF_REQUISITOS);

    $("#sp_perc_comp").text(percComp + "%");
    $("#sp_perc_req").text(percReq + "%");
}

function bindPercentuaisCompetencias() {
    var campos = WKF_COMPETENCIAS.concat(WKF_REQUISITOS);

    for (var i = 0; i < campos.length; i++) {
        $("#" + campos[i])
            .off("change.percentuaisCompetencias")
            .on("change.percentuaisCompetencias", function () {
                atualizarPercentuaisCompetencias();
            });
    }

    atualizarPercentuaisCompetencias();
}

$(document).ready(function () {
    bindPercentuaisCompetencias();
});

function direcionarProcessoSeletivo(acao) {
	var config = {
		fim_cancelado: {
			label: "Cancelar Solicitação",
			message: "Ao enviar a solicitação, o processo será finalizado como cancelado.",
			type: "warning"
		},
		carta: {
			label: "Carta Proposta",
			message: "Preencha o painel de Carta Proposta. Depois, gere o PDF e envie ao candidato, se necessário.",
			type: "info"
		},
		pj: {
			label: "Finalizar Contratação PJ",
			message: "Ao enviar a solicitação, o fluxo seguirá para finalização da contratação PJ.",
			type: "info"
		},
		interno: {
			label: "Processo Interno / Misto",
			message: "Ao enviar a solicitação, o processo seguirá como Processo Interno / Misto.",
			type: "info"
		},
		alterar: {
			label: "Alterar Solicitação",
			message: "Ao enviar a solicitação, o fluxo seguirá para alteração da solicitação.",
			type: "info"
		}
	};

	$("#hd_aprov_process_selet").val(acao || "");

	if (acao == "carta") {
		$("#painelCartaProposta").show();
        $("#painelCriarMovimentacao").hide()
		setTimeout(function () {
			if ($("#painelCartaProposta").length) {
				$("html, body").animate({
					scrollTop: $("#painelCartaProposta").offset().top - 80
				}, 400);
			}
		}, 200);
	} else {
		$("#painelCartaProposta").hide();

        if (acao == 'interno') {
            processoInternoMisto()
        }
	}

	var item = config[acao];

	if (item) {
		FLUIGC.toast({
			title: item.label + ": ",
			message: item.message,
			type: item.type
		});
	}
}

var FOLDER_TEMPLATES_CARTA_PROPOSTA_HTML = "496";
var TEMPLATE_CARTA_PROPOSTA_HTML = "E-MAIL - CARTA PROPOSTA.html";
var DATASET_ENVIO_EMAIL_CARTA_PROPOSTA = "dts_envia_email_com_anexo_base64";

function getHtmlPdfEndpointCartaProposta() {
	return window.location.origin + "/fluig-integrator/html-pdf/generate";
}

function visualizarCartaProposta() {
	processarCartaProposta(false);
}

function enviarCartaProposta() {
	processarCartaProposta(true);
}

function processarCartaProposta(enviarEmail) {
	var loading = FLUIGC.loading(window);

	try {
		var validacao = validarDadosCartaProposta(enviarEmail);

		if (!validacao.success) {
			FLUIGC.toast({
				title: "Carta Proposta: ",
				message: validacao.message,
				type: "warning"
			});
			return;
		}

		$("#hd_status_carta_proposta").val("GERANDO");
		$("#hd_msg_carta_proposta").val("");

		loading.show();

		var templateResult = getHtmlTemplateCartaPropostaFromGed();

		if (!templateResult.success) {
			throw templateResult.message;
		}

		var variables = getCartaPropostaVariables();
        console.log("variables")
        console.log(variables)
		var htmlFinal = renderTemplateCartaProposta(templateResult.html, variables);

		var fileName = montarNomeArquivoCartaProposta();

		$("#hd_nome_arquivo_carta_proposta").val(fileName);

		fetch(getHtmlPdfEndpointCartaProposta(), {
			method: "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				fileName: fileName,
				html: htmlFinal
			})
		})
			.then(function (response) {
				return response.text().then(function (text) {
					console.log("Status PDF Carta Proposta:", response.status);
					console.log("Resposta PDF Carta Proposta:", text);

					if (!response.ok) {
						throw text;
					}

					return JSON.parse(text);
				});
			})
			.then(function (data) {
				if (!data || !data.base64) {
					throw "API HTML/PDF não retornou base64.";
				}

				if (!enviarEmail) {
					abrirPdfBase64CartaProposta(data.base64);

					$("#hd_status_carta_proposta").val("VISUALIZADO");
					$("#hd_msg_carta_proposta").val("PDF gerado para visualização.");

					FLUIGC.toast({
						title: "Carta Proposta: ",
						message: "PDF gerado para visualização.",
						type: "success"
					});

					return;
				}

				enviarCartaPropostaPorEmail(data.base64, fileName);

				$("#hd_status_carta_proposta").val("ENVIADO");
				$("#hd_msg_carta_proposta").val("Carta Proposta enviada ao candidato com sucesso.");

				FLUIGC.toast({
					title: "Carta Proposta: ",
					message: "Carta Proposta enviada ao candidato com sucesso.",
					type: "success"
				});
			})
			.catch(function (error) {
				console.error("Erro Carta Proposta:", error);

				$("#hd_status_carta_proposta").val("ERRO");
				$("#hd_msg_carta_proposta").val(String(error));

				FLUIGC.toast({
					title: "Erro Carta Proposta: ",
					message: "Não foi possível processar a Carta Proposta.",
					type: "danger"
				});
			})
			.finally(function () {
				loading.hide();
			});

	} catch (e) {
		loading.hide();

		console.error("Erro Carta Proposta:", e);

		$("#hd_status_carta_proposta").val("ERRO");
		$("#hd_msg_carta_proposta").val(String(e));

		FLUIGC.toast({
			title: "Erro Carta Proposta: ",
			message: String(e),
			type: "danger"
		});
	}
}

function validarDadosCartaProposta(enviarEmail) {
	var nome = getFieldValueCartaProposta("txt_nome_candidato_aprovado");
	var email = getFieldValueCartaProposta("txt_email_candidato");
	var telefone = getFieldValueCartaProposta("txt_telefone_candidato");

	if (isEmptyCartaProposta(nome)) {
		return {
			success: false,
			message: "Informe o Nome do Candidato Aprovado."
		};
	}

	if (isEmptyCartaProposta(telefone)) {
		return {
			success: false,
			message: "Informe o Telefone do Candidato."
		};
	}

	if (enviarEmail) {
		if (isEmptyCartaProposta(email)) {
			return {
				success: false,
				message: "Informe o E-mail do Candidato para enviar a Carta Proposta."
			};
		}

		if (!isValidEmailCartaProposta(email)) {
			return {
				success: false,
				message: "Informe um e-mail válido para o candidato."
			};
		}
	}

	return {
		success: true,
		message: ""
	};
}

function getHtmlTemplateCartaPropostaFromGed() {
	try {
		var constraints = [
			DatasetFactory.createConstraint(
				"DOC_PAI",
				FOLDER_TEMPLATES_CARTA_PROPOSTA_HTML,
				FOLDER_TEMPLATES_CARTA_PROPOSTA_HTML,
				ConstraintType.MUST
			),
			DatasetFactory.createConstraint(
				"NOME_DOC",
				TEMPLATE_CARTA_PROPOSTA_HTML,
				TEMPLATE_CARTA_PROPOSTA_HTML,
				ConstraintType.MUST
			)
		];

		var ds = DatasetFactory.getDataset("dts_getDocumento", null, constraints, null);

		if (!ds || !ds.values || ds.values.length == 0) {
			return {
				success: false,
				message: "Template da Carta Proposta não encontrado no GED. Pasta: " +
					FOLDER_TEMPLATES_CARTA_PROPOSTA_HTML +
					" | Nome: " +
					TEMPLATE_CARTA_PROPOSTA_HTML
			};
		}

		var documentId = ds.values[0]["NR_DOCUMENTO"];

		if (isEmptyCartaProposta(documentId)) {
			return {
				success: false,
				message: "Template encontrado, mas o campo NR_DOCUMENTO está vazio."
			};
		}

		var base64 = getTemplateBase64CartaPropostaFromGed(documentId);

		if (isEmptyCartaProposta(base64)) {
			return {
				success: false,
				message: "Não foi possível obter o base64 do template da Carta Proposta."
			};
		}

		return {
			success: true,
			html: decodeBase64Utf8CartaProposta(base64)
		};

	} catch (e) {
		return {
			success: false,
			message: "Erro ao buscar template da Carta Proposta no GED: " + String(e)
		};
	}
}

function getTemplateBase64CartaPropostaFromGed(documentId) {
	var c1 = DatasetFactory.createConstraint(
		"documentId",
		documentId,
		documentId,
		ConstraintType.MUST
	);

	var ds = DatasetFactory.getDataset(
		"ds_get_ged_file_base64",
		null,
		[c1],
		null
	);

	if (!ds || !ds.values || ds.values.length == 0) {
		throw "Dataset ds_get_ged_file_base64 não retornou dados.";
	}

	return ds.values[0].base64 || "";
}
function getCartaPropostaVariables() {
	var dados = getDadosBaseCartaProposta();

	return {
		ESTADO: dados.estado,
		DIA_ATUAL: dados.diaAtual,
		MES: dados.mes,
		ANO: dados.ano,
        NOME_CANDIDATO : $("#txt_nome_candidato_aprovado").val(),
		CARGO: dados.cargo,
        SALARIO : brlValue(dados.salario),
		HORARIO: gerarHorarioCartaProposta(dados),
		REGIME_TRABALHO: dados.regimeTrabalho,
		REFEICAO: gerarRefeicaoCartaProposta(dados),
		VT: gerarValeTransporteCartaProposta(dados),
		AUX_HOME: gerarAuxilioHomeOfficeCartaProposta(dados),
		CONVENIO: gerarConvenioMedicoCartaProposta(dados),
		CONVENIO_ODONTO: gerarConvenioOdontoCartaProposta(dados),
		AUX_CRECHE: gerarAuxilioCrecheCartaProposta(dados),
		SEGURO_vIDA: gerarSeguroVidaCartaProposta(dados),
		GYMPASS: gerarGympassCartaProposta(dados),
		PREVIDENCIA_PRIVADA: gerarPrevidenciaPrivadaCartaProposta(dados),
		PLANO_CARREIRA: gerarPlanoCarreiraCartaProposta(dados),
		BEM_ESTAR: gerarBemEstarCartaProposta(dados),
		GESTOR: dados.gestor
	};
}

function getDadosBaseCartaProposta() {
	var hoje = new Date();

	var regimeContratacao = getRadioTextCartaProposta("rd_regime_contrat");
	var salario = getFirstValueCartaProposta([
		"txt_salario_aprovado",
		"txt_salario_proposto",
		"txt_salario_prop",
		"salario_aprovado"
	]);

	var regimeTrabalho = getSelectTextCartaProposta("sl_regime_trab");

	return {
		diaAtual: String(hoje.getDate()).padStart(2, "0"),
		mes: getMesExtensoCartaProposta(hoje),
		ano: String(hoje.getFullYear()),

		estado: getFirstValueCartaProposta([
			"txt_estado"
		]),

		cidade: getFirstValueCartaProposta([
			"txt_cidade"
		]),

		secao: getFirstValueCartaProposta([
			"ztxt_secao",
			"txt_secao",
			"secao"
		]),

		cargo: getFirstValueCartaProposta([
			"txt_cargo_aprovado",
			"sl_cargo_proposto",
			"ztxt_cargo_prop",
			"cargo_aprovado"
		]),

		horario: getFirstValueCartaProposta([
			"txt_horario",
			"txt_horario_desc",
			"ztxt_outros_horarios",
			"horario"
		]),

		regimeContratacao: normalizarRegimeContratacaoCartaProposta(regimeContratacao),
		regimeTrabalho: regimeTrabalho,

		salarioTexto: salario,
		salario: moneyToNumberCartaProposta(salario),

		prazoContrato: getFirstValueCartaProposta([
			"txt_prazo_contrato"
		]),

		refeicaoLocal: getRadioValueCartaProposta("rd_refeicao_local") == "sim",

		gestor: getFirstValueCartaProposta([
			"txt_solicitante",
			"ztxt_gestor",
			"nome_solic"
		]),

		valorVR: getValorVRCartaProposta(),
		valorHomeOffice: getValorHomeOfficeCartaProposta(),
		salarioPlanoSaude: getSalarioPlanoSaudeCartaProposta()
	};
}

function gerarHorarioCartaProposta(dados) {
	if (dados.regimeContratacao == "Jovem Aprendiz") {
		return "Jornada de Trabalho: 4 horas por dia. ";
	}

	if (!dados.horario) {
		return "";
	}

	return String(dados.horario).toLowerCase();
}

function gerarRefeicaoCartaProposta(dados) {
	var homeOffice = dados.regimeTrabalho;
	var secao = dados.secao;
	var tipo = dados.regimeContratacao;
	var salario = Number(dados.salario || 0);
	var valorVR = dados.regimeContratacao == "Jovem Aprendiz" ? "R$21,00" : "R$47,08"
	var refeicaoLocal = dados.refeicaoLocal;

	var homeOfficeEspecifico =
		homeOffice == "Presencial Preponderante - 4 dias Presencial/semana" ||
		homeOffice == "100% Home Office - todos os dias Home Office" ||
		homeOffice == "Presencial Preponderante - 3 dias Presencial/semana";

	if (homeOfficeEspecifico && secao == "CORREDOR SUL VALE - RIO DE JANEIRO - RJ") {
		return "Vale Refeição: Será concedido vale refeição correspondente a " +
			valorVR +
			" por dia útil de trabalho em regime de Home Office. No modelo híbrido, nos dias de trabalho presencial, a refeição será disponibilizada no refeitório local.\nObservação: o benefício de Vale Refeição terá aplicação de desconto conforme previsto na Convenção Coletiva de Trabalho (CCT). ";
	}

	if (!homeOfficeEspecifico && secao == "CORREDOR SUL VALE - RIO DE JANEIRO - RJ") {
		return "Refeição no Local; ";
	}

	if (
		refeicaoLocal &&
		(
			secao == "SAMARCO PM PLANEJAMENTO GERMANO – MARIANA – MG" ||
			secao == "SAMARCO PM PLANEJAMENTO UBU – ANCHIETA – ES"
		)
	) {
		return "Refeição no Local; Auxilio cesta - R$ 500,00; ";
	}

	if (
		refeicaoLocal &&
		(
			secao == "INF - GERDAU - GERENCIAMENTO - OURO PRETO - MG" ||
			secao == "INF - GERDAU - GERENCIAMENTO - OURO BRANCO - MG"
		)
	) {
		return "Refeição no Local; Auxilio cesta - R$ 400,00; ";
	}

	if (
		refeicaoLocal &&
		(
			secao == "VALE - GERENCIAMENTO CORREDOR NORTE - SÃO LUIS – MA" ||
			secao == "VALE - GERENCIAMENTO CORREDOR NORTE - PARÁ - PA"
		)
	) {
		return "Refeição no Local; Vale Alimentação - R$ 350,00; ";
	}

	if (refeicaoLocal) {
		return "Refeição no Local; ";
	}

	if (!refeicaoLocal && tipo == "CLT" && salario <= 1499.99) {
		return "Vale Refeição/Alimentação flexível - (" +
			valorVR +
			" por dia útil). A Arcadis seguindo as orientações de cada Convenção Coletiva de Trabalho, poderá, caso o colaborador seja remanejado para um local em que há refeitório para o colaborador, alterar o benefício de VR para refeição no local e vice-versa. ";
	}

	if (!refeicaoLocal && tipo == "CLT" && salario >= 1500 && salario <= 3999.99) {
		return "Vale Refeição/Alimentação flexível - (" +
			valorVR +
			" por dia útil) - desconto de 10% do valor mensal em folha de pagamento. A Arcadis seguindo as orientações de cada Convenção Coletiva de Trabalho, poderá, caso o colaborador seja remanejado para um local em que há refeitório para o colaborador, alterar o benefício de VR para refeição no local e vice-versa. ";
	}

	if (!refeicaoLocal && tipo == "CLT" && salario >= 4000) {
		return "Vale Refeição/Alimentação flexível - (" +
			valorVR +
			" por dia útil) - desconto de 20% do valor mensal em folha de pagamento. A Arcadis seguindo as orientações de cada Convenção Coletiva de Trabalho, poderá, caso o colaborador seja remanejado para um local em que há refeitório para o colaborador, alterar o benefício de VR para refeição no local e vice-versa. ";
	}

	if (!refeicaoLocal && tipo == "Estagiário") {
		return "Vale Refeição/Alimentação flexível - (" + valorVR + " por dia útil). ";
	}

	if (!refeicaoLocal && tipo == "Jovem Aprendiz") {
		return "Vale Refeição/Alimentação flexível - (" + valorVR + " por dia útil). ";
	}

	return "";
}

function gerarValeTransporteCartaProposta(dados) {
	if (dados.regimeContratacao == "Jovem Aprendiz") {
		return "Vale transporte; ";
	}

	return "Vale transporte: adesão opcional; ";
}

function gerarAuxilioHomeOfficeCartaProposta(dados) {
	var tipo = dados.regimeContratacao;
	var regime = dados.regimeTrabalho || "";
	var valor = dados.valorHomeOffice || "0,00";

	if (
		tipo == "Jovem Aprendiz" &&
		regime != "100% Presencial - todos os dias Presencial"
	) {
		return "Auxilio Home Office - R$ " + valor + " mensais; ";
	}

	if (containsCartaProposta(regime, "100% Home Office")) {
		return "Auxilio Home Office - R$ " + valor + " mensais; ";
	}

	if (containsCartaProposta(regime, "Home Office Preponderante")) {
		return "Auxilio Home Office - R$ " + valor + " mensais; ";
	}

	return "";
}

function gerarConvenioMedicoCartaProposta(dados) {
	if (dados.regimeContratacao == "Jovem Aprendiz") {
		return "Convênio Médico; ";
	}

	var tipoPlano = Number(dados.salario || 0) > Number(dados.salarioPlanoSaude || 0)
		? "Top Nacional Apartamento"
		: "Top Nacional Enfermaria";

	return "Convênio Médico - Bradesco Saúde. Tipo: " +
		tipoPlano +
		".Seguro viagem nacional e internacional; Desconto nas farmácias credenciadas de até 85%; Clube de vantagens Bradesco Seguros (compras on-line).";
}

function gerarConvenioOdontoCartaProposta(dados) {
	if (dados.regimeContratacao == "CLT") {
		return "Convênio Odontológico - Odontoprev - opcional; ";
	}

	return "";
}

function gerarAuxilioCrecheCartaProposta(dados) {
	if (dados.regimeContratacao == "CLT") {
		return "Auxilio Creche - Critérios estabelecidos em Convenção Coletiva; ";
	}

	return "";
}

function gerarSeguroVidaCartaProposta(dados) {
	if (dados.regimeContratacao == "Jovem Aprendiz") {
		return "Seguro de Vida. ";
	}

	return "Seguro de Vida em grupo; ";
}

function gerarGympassCartaProposta(dados) {
	if (dados.regimeContratacao == "Jovem Aprendiz") {
		return "";
	}

	return "Gympass adesão opcional; ";
}

function gerarPrevidenciaPrivadaCartaProposta(dados) {
	var salario = Number(dados.salario || 0);

	if (dados.regimeContratacao != "CLT") {
		return "";
	}

	if (salario <= 6101.99) {
		return "Previdência Privada - contribuição voluntária mínima de R$ 40,00 sem contrapartida da Arcadis. ";
	}

	if (salario >= 6102 && salario <= 14999.99) {
		return "Previdência Privada - contribuição básica de 1% do salário bruto + mesmo valor de contribuição por parte da Arcadis.\nSe desejar, além da contribuição básica também é possível incluir uma contribuição mensal fixa como voluntária para complemento do aporte no valor mínimo de R$ 80,00. Para esta contribuição não há contrapartida da empresa. ";
	}

	if (salario >= 15000 && salario <= 25999.99) {
		return "Previdência Privada - contribuição básica de 1,5% do salário bruto + mesmo valor de contribuição por parte da Arcadis.\nSe desejar, além da contribuição básica também é possível incluir uma contribuição mensal fixa como voluntária para complemento do aporte no valor mínimo de R$ 80,00. Para esta contribuição não há contrapartida da empresa. ";
	}

	if (salario >= 26000 && salario <= 29999.99) {
		return "Previdência Privada - contribuição básica de 2% do salário bruto + mesmo valor de contribuição por parte da Arcadis.\nSe desejar, além da contribuição básica também é possível incluir uma contribuição mensal fixa como voluntária para complemento do aporte no valor mínimo de R$ 80,00. Para esta contribuição não há contrapartida da empresa. ";
	}

	if (salario >= 30000 && salario <= 32999.99) {
		return "Previdência Privada - contribuição básica de 3% do salário bruto + mesmo valor de contribuição por parte da Arcadis.\nSe desejar, além da contribuição básica também é possível incluir uma contribuição mensal fixa como voluntária para complemento do aporte no valor mínimo de R$ 80,00. Para esta contribuição não há contrapartida da empresa. ";
	}

	if (salario >= 33000) {
		return "Previdência Privada - contribuição básica de 4,5% do salário bruto + mesmo valor de contribuição por parte da Arcadis.\nSe desejar, além da contribuição básica também é possível incluir uma contribuição mensal fixa como voluntária para complemento do aporte no valor mínimo de R$ 80,00. Para esta contribuição não há contrapartida da empresa. ";
	}

	return "";
}

function gerarPlanoCarreiraCartaProposta(dados) {
	if (dados.regimeContratacao != "CLT") {
		return "";
	}

	return "Oportunidades para Desenvolvimento de Carreira:" +
		"\nGPS (Grow, Perform, Succeed): Abordagem global da Arcadis para tratar o tema de gestão de desempenho, com objetivo de consolidar uma cultura de feedback contínuo e colocar o colaborador em posição de protagonista de sua carreira; " +
		"\nPlano de carreira em Y; " 
}

function gerarBemEstarCartaProposta(dados) {
	if (dados.regimeContratacao == "CLT") {
		return "Programa de Bem-Estar e temas Educacionais:" +
			"Parceria com o SESC; \n" +
			"Programa de Saúde Emocional gratuito; \n" +
			"Programa de Orientação Nutricional gratuita; \n" +
			"Programa de Doenças Crônicas gratuito; \n" +
			"Telemedicina; \n" +
			"Campanhas e ações de promoção à saúde; \n" +
			"Parcerias Educacionais e de Idiomas; \n" +
			"Programa de Mentoria - desenvolvimento de líderes; \n" +
			"Programas Globais. \n"
	}

	if (dados.regimeContratacao == "Estagiário") {
		return "Programa de Bem-Estar e temas Educacionais: \n" +
			"Parceria com o SESC; \n" +
			"Programa de Saúde Emocional gratuito; \n" +
			"Programa de Orientação Nutricional gratuita; \n" +
			"Programa de Doenças Crônicas gratuito; \n" +
			"Telemedicina; \n" +
			"Campanhas e ações de promoção à saúde; \n" +
			"Parcerias Educacionais. \n" 
	}

	return "";
}

function getValorVRCartaProposta() {
	var valor = getFirstValueCartaProposta([
		"txt_valor_vr",
		"txt_vr",
		"txt_vale_refeicao",
		"txt_valor_vale_refeicao"
	]);

	return valor || "R$ 0,00";
}

function getValorHomeOfficeCartaProposta() {
	var valor = getFirstValueCartaProposta([
		"txt_valor_home_office",
		"txt_aux_home",
		"txt_valor_aux_home"
	]);

	return valor || "0,00";
}

function getSalarioPlanoSaudeCartaProposta() {
	var valor = getFirstValueCartaProposta([
		"txt_salario_plano_saude",
		"hd_salario_plano_saude",
		"hd_sal_plano_saude"
	]);

	return moneyToNumberCartaProposta(valor);
}

function normalizarRegimeContratacaoCartaProposta(value) {
	var texto = String(value || "").toLowerCase();

	if (texto.indexOf("clt") >= 0) return "CLT";
	if (texto.indexOf("aprendiz") >= 0) return "Jovem Aprendiz";
	if (texto.indexOf("estagi") >= 0) return "Estagiário";

	return value || "";
}

function getMesExtensoCartaProposta(date) {
	var meses = [
		"janeiro",
		"fevereiro",
		"março",
		"abril",
		"maio",
		"junho",
		"julho",
		"agosto",
		"setembro",
		"outubro",
		"novembro",
		"dezembro"
	];

	return meses[date.getMonth()];
}

function getRadioValueCartaProposta(name) {
	var $checked = $("input[name='" + name + "']:checked");
	return $checked.length ? String($checked.val() || "").trim() : "";
}

function containsCartaProposta(text, search) {
	return String(text || "").indexOf(search) >= 0;
}

function moneyToNumberCartaProposta(value) {
	if (value === null || value === undefined) {
		return 0;
	}

	var clean = String(value)
		.replace("R$", "")
		.replace(/\s/g, "")
		.replace(/\./g, "")
		.replace(",", ".");

	var number = Number(clean);

	return isNaN(number) ? 0 : number;
}

function renderTemplateCartaProposta(template, variables) {
	var html = String(template || "");

	for (var key in variables) {
		if (!variables.hasOwnProperty(key)) {
			continue;
		}

		var value = escapeHtmlCartaProposta(String(variables[key] || ""));

		html = replaceAllCartaProposta(html, "${" + key + "}", value);
		html = replaceAllCartaProposta(html, "{{" + key + "}}", value);
		html = replaceAllCartaProposta(html, "<" + key + ">", value);
		html = replaceAllCartaProposta(html, "${" + key + "!''}", value);
	}

	return html;
}

function enviarCartaPropostaPorEmail(pdfBase64, fileName) {
	var destinatario = getFieldValueCartaProposta("txt_email_candidato");
	var nomeCandidato = getFieldValueCartaProposta("txt_nome_candidato_aprovado");

	var assunto = "Carta Proposta - Arcadis Brasil";
	var conteudo = montarCorpoEmailCartaProposta(nomeCandidato);

	var anexos = [{
		base64: pdfBase64,
		fileName: fileName,
		mimeType: "application/pdf"
	}];

	var copia = [];

	var constraints = [
		DatasetFactory.createConstraint(
			"nomeRemetente",
			"Time de Pessoas - Arcadis Brasil",
			"Time de Pessoas - Arcadis Brasil",
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"assunto",
			assunto,
			assunto,
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"conteudo",
			conteudo,
			conteudo,
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"destinatario",
			destinatario,
			destinatario,
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"copia",
			JSON.stringify(copia),
			JSON.stringify(copia),
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"anexos",
			JSON.stringify(anexos),
			JSON.stringify(anexos),
			ConstraintType.MUST
		)
	];

	var ds = DatasetFactory.getDataset(
		DATASET_ENVIO_EMAIL_CARTA_PROPOSTA,
		null,
		constraints,
		null
	);

	if (!ds || !ds.values || ds.values.length == 0) {
		throw "Dataset de envio não retornou dados.";
	}

	var status = ds.values[0].status || "";
	var message = ds.values[0].message || "";

	if (status != "SUCCESS") {
		throw message || "Erro ao enviar e-mail da Carta Proposta.";
	}

	return true;
}

var LOGO_ARCADIS_BASE64 = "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";

function montaBaseEmailCartaProposta(conteudo) {
	var logoSrc = "data:image/png;base64," + LOGO_ARCADIS_BASE64;

	var html = "";

	html += '<div style="background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#000000;">';

	html += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border-collapse:collapse;">';
	html += '<tr>';
	html += '<td align="center" style="padding:20px 10px;">';

	html += '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;border-collapse:collapse;">';

	html += '<tr>';
	html += '<td align="center" style="border-top:2px solid #f47c3c;border-bottom:2px solid #f47c3c;padding:18px 0 16px 0;">';
	html += '<img src="' + logoSrc + '" width="221" height="33" alt="Arcadis" style="display:block;width:221px;max-width:221px;height:auto;border:0;outline:none;text-decoration:none;margin:0 auto;">';
	html += '</td>';
	html += '</tr>';

	html += '<tr>';
	html += '<td style="padding:38px 20px 20px 20px;font-size:14px;line-height:1.45;color:#000000;">';
	html += conteudo;
	html += '</td>';
	html += '</tr>';

	html += '</table>';

	html += '</td>';
	html += '</tr>';
	html += '</table>';

	html += '</div>';

	return html;
}

function montarCorpoEmailCartaProposta(nomeCandidato) {
	var nome = escapeHtmlCartaProposta(nomeCandidato || "");

	var conteudo = "";

	conteudo += "<p>Olá, <strong>" + nome + "</strong>,</p>";
	conteudo += "<p>Esperamos que esteja bem.</p>";
	conteudo += "<p>Encaminhamos em anexo sua <strong>Carta Proposta</strong> para avaliação.</p>";
	conteudo += "<p>Em caso de dúvidas, entre em contato com o Time de Pessoas.</p>";
	conteudo += "<br />";
	conteudo += "<p>Atenciosamente,</p>";
	conteudo += "<p><strong>Time de Pessoas - Arcadis Brasil</strong></p>";

	return montaBaseEmailCartaProposta(conteudo);
}

function montarNomeArquivoCartaProposta() {
	var nome = getFieldValueCartaProposta("txt_nome_candidato_aprovado");

	return "CARTA PROPOSTA - " +
		sanitizeFileNameCartaProposta(nome || "CANDIDATO") +
		".pdf";
}

function abrirPdfBase64CartaProposta(base64) {
	var blob = base64ToBlobCartaProposta(base64, "application/pdf");
	var url = URL.createObjectURL(blob);

	window.open(url, "_blank");

	setTimeout(function () {
		URL.revokeObjectURL(url);
	}, 30000);
}

function base64ToBlobCartaProposta(base64, mimeType) {
	var byteCharacters = atob(String(base64 || ""));
	var byteArrays = [];

	for (var offset = 0; offset < byteCharacters.length; offset += 512) {
		var slice = byteCharacters.slice(offset, offset + 512);
		var byteNumbers = new Array(slice.length);

		for (var i = 0; i < slice.length; i++) {
			byteNumbers[i] = slice.charCodeAt(i);
		}

		byteArrays.push(new Uint8Array(byteNumbers));
	}

	return new Blob(byteArrays, {
		type: mimeType
	});
}

function decodeBase64Utf8CartaProposta(base64) {
	var binary = atob(String(base64 || ""));
	var bytes = new Uint8Array(binary.length);

	for (var i = 0; i < binary.length; i++) {
		bytes[i] = binary.charCodeAt(i);
	}

	if (window.TextDecoder) {
		return new TextDecoder("utf-8").decode(bytes);
	}

	var text = "";

	for (var j = 0; j < bytes.length; j++) {
		text += String.fromCharCode(bytes[j]);
	}

	return decodeURIComponent(escape(text));
}

function getFieldValueCartaProposta(fieldId) {
	var $field = $("#" + fieldId);

	if (!$field.length) {
		$field = $("[name='" + fieldId + "']");
	}

	if (!$field.length) {
		return "";
	}

	return String($field.val() || "").trim();
}

function getFirstValueCartaProposta(fields) {
	for (var i = 0; i < fields.length; i++) {
		var field = fields[i];
		var value = "";

		var $byId = $("#" + field);

		if ($byId.length) {
			var tag = String($byId.prop("tagName") || "").toLowerCase();

			if (tag == "select") {
				value = $byId.find("option:selected").text();
				if (value == "Selecione" || value == "Selecione...") {
					value = "";
				}
			} else if (tag == "p" || tag == "span" || tag == "div" || tag == "label") {
				value = $byId.text();
			} else {
				value = $byId.val();
			}
		}

		if (isEmptyCartaProposta(value)) {
			var $byName = $("[name='" + field + "']");

			if ($byName.length) {
				value = $byName.val();
			}
		}

		if (!isEmptyCartaProposta(value)) {
			return String(value).trim();
		}
	}

	return "";
}

function getRadioTextCartaProposta(name) {
	var $checked = $("input[name='" + name + "']:checked");

	if (!$checked.length) {
		return "";
	}

	var text = $.trim($checked.closest("label").text());

	if (!isEmptyCartaProposta(text)) {
		return text;
	}

	return String($checked.val() || "").trim();
}

function getSelectTextCartaProposta(id) {
	var $select = $("#" + id);

	if (!$select.length) {
		return "";
	}

	var text = $.trim($select.find("option:selected").text());

	if (text == "Selecione" || text == "Selecione...") {
		return "";
	}

	return text;
}

function getTodayBrCartaProposta() {
	var hoje = new Date();

	var dia = String(hoje.getDate()).padStart(2, "0");
	var mes = String(hoje.getMonth() + 1).padStart(2, "0");
	var ano = hoje.getFullYear();

	return dia + "/" + mes + "/" + ano;
}

function isValidEmailCartaProposta(email) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function isEmptyCartaProposta(value) {
	return value == null || String(value).trim() == "";
}

function escapeHtmlCartaProposta(value) {
	return String(value || "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#039;");
}

function replaceAllCartaProposta(text, search, replacement) {
	return String(text || "").split(search).join(replacement);
}

function sanitizeFileNameCartaProposta(value) {
	if (!value) {
		return "SEM_NOME";
	}

	return String(value)
		.toUpperCase()
		.replace(/[ÁÀÃÂÄ]/g, "A")
		.replace(/[ÉÈÊË]/g, "E")
		.replace(/[ÍÌÎÏ]/g, "I")
		.replace(/[ÓÒÕÔÖ]/g, "O")
		.replace(/[ÚÙÛÜ]/g, "U")
		.replace(/[Ç]/g, "C")
		.replace(/[áàãâä]/g, "A")
		.replace(/[éèêë]/g, "E")
		.replace(/[íìîï]/g, "I")
		.replace(/[óòõôö]/g, "O")
		.replace(/[úùûü]/g, "U")
		.replace(/[ç]/g, "C")
		.replace(/[\\/:*?"<>|]/g, "")
		.replace(/\s+/g, " ")
		.trim();
}

function selecionarAcaoAceiteCarta(acao) {
	var mensagens = {
		voltar_ps: {
			titulo: "Voltar para Processo Seletivo",
			msg: "A solicitação voltará para o Processo Seletivo. Use quando precisar corrigir a carta proposta ou quando o candidato não responder ao Oracle.",
			tipo: "warning"
		},
		recusou_proposta: {
			titulo: "Candidato Recusou a Proposta",
			msg: "A solicitação será direcionada para cancelamento/fim por recusa da proposta.",
			tipo: "danger"
		},
		enviar_documentos: {
			titulo: "Enviar Documentos",
			msg: "A solicitação avançará para a etapa de envio de documentos após aceite da carta proposta.",
			tipo: "success"
		}
	};

	if (!mensagens[acao]) {
		return;
	}

	$("#hd_decisao_aceite_carta").val(acao);

	$(".btn-aceite-carta").removeClass("active");

	if (acao == "voltar_ps") {
		$("#btn_voltar_ps").addClass("active");
	} else if (acao == "recusou_proposta") {
		$("#btn_recusou_proposta").addClass("active");
	} else if (acao == "enviar_documentos") {
		$("#btn_enviar_documentos").addClass("active");
	}

	$("#msg_acao_aceite_carta")
		.removeClass("alert-warning alert-danger alert-success alert-info")
		.addClass("alert-" + mensagens[acao].tipo)
		.html("<strong>" + mensagens[acao].titulo + ":</strong> " + mensagens[acao].msg)
		.show();

	if (typeof FLUIGC != "undefined" && FLUIGC.toast) {
		FLUIGC.toast({
			title: mensagens[acao].titulo + ": ",
			message: mensagens[acao].msg,
			type: mensagens[acao].tipo
		});
	}
}

$(document).ready(function () {
	var acao = $("#hd_decisao_aceite_carta").val();

	if (acao) {
		selecionarAcaoAceiteCarta(acao);
	}
});

var FOLDER_TEMPLATES_ADMISSAO_HTML = "496";
var TEMPLATE_CARTA_BRADESCO_HTML = "E-MAIL - CARTA BRADESCO.html";
var TEMPLATE_CHECKLIST_ADMISSAO_HTML = "E-MAIL - CHECKLIST DOCUMENTOS.html";
var DATASET_ENVIO_EMAIL_ADMISSAO = "dts_envia_email_com_anexo_base64";

var CHECKLIST_PROCESSOS_ADMISSAO = [
	{ id: "rp_mapa_carreira", label: "Conferir Requisição de Pessoal (RP) x Mapa de Carreira" },
	{ id: "agendamento_aso", label: "Solicitar o agendamento do ASO" },
	{ id: "carta_bradesco", label: "Enviar carta para abertura de conta Bradesco" }
];

var CHECKLIST_DOCUMENTOS_ADMISSAO = [
	{ id: "foto_3x4", label: "1 (uma) foto digitalizada tamanho 3 x 4 recente e em padrão de documento" },
	{ id: "ctps_digital", label: "Carteira de Trabalho Cópia das páginas (Nº de Série/Dados Pessoais/Último Registro e próxima página em branco do registro) ou arquivo PDF gerado no APP CTPS digital" },
	{ id: "carteira_vacinacao", label: "Carteira de Vacinação atualizada" },
	{ id: "rg", label: "Cédula de Identidade - RG (independente da CNH)" },
	{ id: "certidao_nascimento_casamento", label: "Certidão de Nascimento / Casamento ou Escritura Pública de União Estável. UNIÃO ESTÁVEL: para inclusão de companheiro(a) como dependente, NÃO aceitamos Declaração de União Estável. Aceitamos APENAS ESCRITURA PÚBLICA de União Estável" },
	{ id: "certificado_militar", label: "Certificado Militar" },
	{ id: "conta_bradesco", label: "Comprovante de Conta Bancária - Bradesco (Corrente ou Salário)" },
	{ id: "residencia", label: "Comprovante de Residência atual" },
	{ id: "cpf_cnh", label: "CPF e/ou CNH - Carteira Nacional de Habilitação" },
	{ id: "cnh_habilitados", label: "CNH - Carteira Nacional de Habilitação (Obrigatória para habilitados)" },
	{ id: "laudo_medico", label: "Laudo Médico com Relato da Deficiência, quando aplicável" },
	{ id: "titulo_eleitoral", label: "Título Eleitoral" },
	{ id: "escolaridade", label: "Declaração, Histórico ou Diploma de Escolaridade" },
	{ id: "cursos_extracurriculares", label: "Cursos Extracurriculares" },
	{ id: "curriculo", label: "Currículo" },
	{ id: "registro_profissional", label: "Carteira de Registro Profissional do Órgão de Classe" },
	{ id: "certidao_registro_quitacao", label: "Certidão de Registro e Quitação Pessoa Física emitido pelo site do Órgão de Classe" },
	{ id: "termo_nomeacao_lgpd", label: "Termo de Nomeação e ou Alteração de Beneficiário LGPD" },
	{ id: "opcao_contribuicao_sindical", label: "Termo de Opção de Contribuição Sindical" },
	{ id: "vale_transporte", label: "COR-ADP-FM-008_Solicitação de Vale Transporte" },
	{ id: "pgn_anticorrupcao", label: "Termo de Compromisso PGN e Normas Anticorrupção" },
	{ id: "salario_familia", label: "COR-ADP-FM-004_Termo de Concessão de Salário-Família" },
	{ id: "uso_imagem_voz", label: "COR-COM-FM-001_Termo de Autorização de Uso de Imagem e Voz" },
	{ id: "ficha_admissao", label: "COR-DRH-FM-044_Ficha de Admissão" },
	{ id: "consentimento_lgpd", label: "Termo de consentimento LGPD" },
	{ id: "plano_odontologico", label: "Formulário Plano Odontológico" },
	{ id: "inclusao_dependente_saude", label: "COR-DRH-FM-037 Solicitação de Inclusão de Dependente ao Plano de Saúde Bradesco" }
];

var CHECKLIST_DEPENDENTES_ADMISSAO = [
	{ id: "certidao_rg_filhos", label: "Certidão de Nascimento ou RG dos Filhos, quando aplicável" },
	{ id: "vacinacao_filhos", label: "Carteira de Vacinação dos Filhos de 0 a 6 anos (para fins de salário família, quando aplicável)" },
	{ id: "cpf_filhos", label: "CPF dos Filhos, qualquer idade, quando aplicável" }
];

$(document).ready(function () {
	montarChecklistAdmissao();

	$(".subpainel-admissao").hide();

	if ($("#hd_decisao_admissao").val()) {
		abrirSubpainelAdmissao($("#hd_decisao_admissao").val(), false);
	}

	sincronizarDadosAdmissaoComCarta();
});

function selecionarPainelAdmissao(acao) {
	$("#hd_decisao_admissao").val(acao || "");
	abrirSubpainelAdmissao(acao, true);
}

function abrirSubpainelAdmissao(acao, mostrarToast) {
	$(".subpainel-admissao").hide();

	var config = {
		devolver: {
			panel: "#painelAdmissaoDevolucao",
			titulo: "Devolver",
			msg: "Preencha o destino da devolução e a observação antes de movimentar a solicitação.",
			type: "warning"
		},
		aso_bradesco: {
			panel: "#painelAdmissaoAsoBradesco",
			titulo: "ASO / Bradesco",
			msg: "Preencha os dados do candidato para enviar o pedido de ASO ou a Carta Bradesco.",
			type: "info"
		},
		checklist: {
			panel: "#painelAdmissaoChecklist",
			titulo: "Checklist",
			msg: "Marque os documentos recebidos. Os documentos pendentes serão listados no e-mail.",
			type: "info"
		},
		uniforme_epi: {
			panel: "#painelAdmissaoUniformeEpi",
			titulo: "Uniformes / EPI",
			msg: "Informe tamanhos de uniforme/EPI e envie o pedido de compra somente uma vez.",
			type: "info"
		},
		exportar: {
			panel: "#painelAdmissaoExportar",
			titulo: "Exportar",
			msg: "Informe a Data Prev. Admissão para exportar as informações em CSV.",
			type: "info"
		},
		finalizar: {
			panel: "#painelAdmissaoFinalizar",
			titulo: "Finalizar",
			msg: "Confira o resumo da admissão, envie o e-mail, gere o PDF ou finalize a solicitação.",
			type: "success"
		}
	};

	var item = config[acao];

	if (!item) {
		return;
	}

	if (typeof showAndUnlockContainer == "function") {
		showAndUnlockContainer(item.panel);
	} else {
		$(item.panel).show();
	}

	$(item.panel)
		.find(".panel-collapse")
		.first()
		.show()
		.css("display", "")
		.collapse("show");

	setTimeout(function () {
		$("html, body").animate({
			scrollTop: $(item.panel).offset().top - 80
		}, 300);
	}, 100);

	$("#msg_acao_admissao")
		.removeClass("alert-warning alert-danger alert-success alert-info")
		.addClass("alert-" + item.type)
		.html("<strong>" + item.titulo + ":</strong> " + item.msg)
		.show();

	if (mostrarToast) {
		FLUIGC.toast({
			title: item.titulo + ": ",
			message: item.msg,
			type: item.type
		});
	}
}

function toggleMotivoDevolucaoPS() {
	var destino = $("input[name='rd_devolver_admissao_para']:checked").val();

	if (destino == "processo_seletivo") {
		$("#div_motivo_devolucao_ps").show();
	} else {
		$("#div_motivo_devolucao_ps").hide();
		$("input[name='rd_motivo_devolucao_ps']").prop("checked", false);
	}
}

function sincronizarDadosAdmissaoComCarta() {
	var mapa = [
		{ origem: "txt_nome_candidato_aprovado", destino: "txt_adm_nome_candidato" },
		{ origem: "txt_email_candidato", destino: "txt_adm_email_candidato" },
		{ origem: "txt_telefone_candidato", destino: "txt_adm_telefone_candidato" },
		{ origem: "sl_exame_rac", destino: "txt_adm_exame_rac" }
	];

	for (var i = 0; i < mapa.length; i++) {
		var origem = getValorCampoAdmissao(mapa[i].origem);
		var destino = getValorCampoAdmissao(mapa[i].destino);

		if (origem && !destino) {
			$("#" + mapa[i].destino).val(origem);
		}
	}
}

function previewAsoAdmissaoForm() {
	var html = buildAsoAdmissaoFormHtml();

	FLUIGC.modal({
		title: "Formulário de Agendamento ASO",
		content:
			"<div style='max-height:85vh; overflow:auto; background:#f5f5f5; padding:25px;'>" +
			html +
			"</div>",
		id: "modal_preview_aso_admissao",
		size: "large",
		actions: [
			{
				label: "Fechar",
				autoClose: true
			}
		]
	});
}

function enviarPedidoAsoAdmissao() {
	try {
		var validacao = validarAsoAdmissao();

		if (!validacao.success) {
			FLUIGC.toast({
				title: "Pedido ASO: ",
				message: validacao.message,
				type: "warning"
			});
			return;
		}

		var html = buildAsoAdmissaoFormHtml();
		var destinatario = "jean.carlos@arcadis.com";
		var copia = emailsToArrayAdmissao(getValorCampoAdmissao("txt_adm_copia_aso"));

		var assunto = "Solicitação de Agendamento de ASO - " + getValorCampoAdmissao("txt_adm_nome_candidato");

		enviarEmailAdmissao({
			assunto: assunto,
			conteudo: html,
			destinatario: destinatario,
			copia: copia,
			anexos: []
		});

		$("#hd_status_pedido_aso").val("ENVIADO");
		$("#hd_msg_pedido_aso").val("Pedido ASO enviado com sucesso.");

		FLUIGC.toast({
			title: "Pedido ASO: ",
			message: "Pedido ASO enviado com sucesso.",
			type: "success"
		});
	} catch (e) {
		$("#hd_status_pedido_aso").val("ERRO");
		$("#hd_msg_pedido_aso").val(String(e));

		FLUIGC.toast({
			title: "Erro Pedido ASO: ",
			message: String(e),
			type: "danger"
		});
	}
}

function validarAsoAdmissao() {
	if (!getValorCampoAdmissao("txt_adm_nome_candidato")) {
		return { success: false, message: "Informe o Nome Candidato Aprovado." };
	}

	if (!getValorCampoAdmissao("txt_adm_email_candidato")) {
		return { success: false, message: "Informe o E-mail Candidato." };
	}

	if (!getValorCampoAdmissao("txt_adm_telefone_candidato")) {
		return { success: false, message: "Informe o Telefone Candidato." };
	}

	if (!getValorCampoAdmissao("txt_adm_cpf")) {
		return { success: false, message: "Informe o CPF." };
	}

	if (!getValorCampoAdmissao("txt_adm_cidade_exame")) {
		return { success: false, message: "Informe a Cidade Exame." };
	}

	if (!getValorCampoAdmissao("dt_adm_preferencia_exame")) {
		return { success: false, message: "Informe a Data de Preferência do Exame." };
	}

	return { success: true, message: "" };
}

function buildAsoAdmissaoFormHtml() {
	var nomeColaborador = getValorCampoAdmissao("txt_adm_nome_candidato");
	var cargoColaborador = getFirstValueAdmissao(["txt_cargo_aprovado", "sl_cargo_proposto", "ztxt_cargo_prop", "cargo_aprovado"]);
	var emailColaborador = getValorCampoAdmissao("txt_adm_email_candidato");
	var telefoneColaborador = getValorCampoAdmissao("txt_adm_telefone_candidato");
	var cidadeExame = getValorCampoAdmissao("txt_adm_cidade_exame");
	var dataPreferencia = formatDateBRAdmissao(getValorCampoAdmissao("dt_adm_preferencia_exame"));
	var centroCusto = getFirstValueAdmissao(["ztxt_centro_custo", "cc"]);
	var rac = getValorCampoAdmissao("txt_adm_exame_rac");
	var gestor = getFirstValueAdmissao(["ztxt_gestor", "txt_solicitante"]);
	var emailGestor = getFirstValueAdmissao(["hd_email_gestor", "hd_email_gestor_abertura"]);
	var observacoes = getValorCampoAdmissao("txta_adm_obs_aso");
	var dtNascimento = formatDateBRAdmissao(getValorCampoAdmissao("dt_adm_nascimento"));
	var rg = getValorCampoAdmissao("txt_adm_rg");
	var cpf = getValorCampoAdmissao("txt_adm_cpf");
	var categoria = getValorCampoAdmissao("sl_adm_categoria_esocial");

	var html = "";

	html += "<div style='width:100%;max-width:820px;margin:0 auto;padding:22px 26px;background:#fff;font-family:Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#333;box-sizing:border-box;border:1px solid #ddd;box-shadow:0 2px 8px rgba(0,0,0,0.08);'>";

	html += "<table style='width:100%;'>";
	html += "   <tr>";
	html += "       <td style='border-bottom:5px solid #E4610F; text-align:right; padding-bottom:5px;'>";
	html += "			<img src='data:image/png;base64," + LOGO_ARCADIS_BASE64 + "' width='120' height='20' border='0' />";
	html += "       </td>";
	html += "   </tr>";
	html += "</table>";

	html += "<p style='color:#E4610F; margin-top:10px;'>";
	html += "   <b>Solicitação de Agendamento de ASO \n(Atestado Saúde Ocupacional)</b>";
	html += "</p>";

	html += createAsoAdmissaoSectionTitle("Tipo de Exame:");
	html += "<table style='width:95%; margin-left:20px;'>";
	html += "   <tr>";
	html += "       <td><input type='checkbox' checked disabled /> Admissão</td>";
	html += "       <td><input type='checkbox' disabled /> Mudança de Função</td>";
	html += "   </tr>";
	html += "   <tr>";
	html += "       <td><input type='checkbox' disabled /> Periódico</td>";
	html += "       <td><input type='checkbox' disabled /> Retorno ao trabalho</td>";
	html += "   </tr>";
	html += "   <tr>";
	html += "       <td><input type='checkbox' disabled /> Periódico Complementar</td>";
	html += "       <td><input type='checkbox' disabled /> Demissional</td>";
	html += "   </tr>";
	html += "</table>";

	html += createAsoAdmissaoSectionTitle("Dados Colaborador:");
	html += "<table style='width:95%; margin-left:20px;'>";
	html += createAsoAdmissaoRow("Nome Completo:", nomeColaborador);
	html += createAsoAdmissaoRow("Função Cargo:", cargoColaborador);
	html += createAsoAdmissaoRow("Data de nascimento:", dtNascimento);
	html += createAsoAdmissaoRow("RG:", rg);
	html += createAsoAdmissaoRow("CPF:", cpf);
	html += createAsoAdmissaoRow("Telefone:", telefoneColaborador);
	html += createAsoAdmissaoRow("Email:", emailColaborador);
	html += createAsoAdmissaoRow("Cidade para realização do exame:", cidadeExame);
	html += createAsoAdmissaoRow("Data de preferência:", dataPreferencia);
	html += "</table>";

	html += createAsoAdmissaoSectionTitle("Dados do Projeto / Escritório:");
	html += "<table style='width:95%; margin-left:20px;'>";
	html += createAsoAdmissaoRow("Nome do Projeto/Escritório:", getValorCampoAdmissao("txt_projeto_alocacao"));
	html += createAsoAdmissaoRow("Número do Centro de Custo:", centroCusto);
	html += createAsoAdmissaoRow("Número do RAC:", rac);
	html += createAsoAdmissaoRow("Tipo da RAC:", rac ? "Admissional" : "");
	html += createAsoAdmissaoRow("Nome do gestor do projeto/área:", gestor);
	html += createAsoAdmissaoRow("Telefone:", "");
	html += createAsoAdmissaoRow("E-mail:", emailGestor);
	html += "</table>";

	html += createAsoAdmissaoSectionTitle("Categoria Esocial");
	html += "<table style='margin-left:20px; width:95%;'>";
	html += "   <tr><td><input type='checkbox' " + (categoria == "101" ? "checked" : "") + " disabled /> 101 - Empregado-Geral, inclusive o empregado público da administração direta ou indireta contratado pela CLT</td></tr>";
	html += "   <tr><td><input type='checkbox' " + (categoria == "103" ? "checked" : "") + " disabled /> 103 - Empregado - Aprendiz</td></tr>";
	html += "   <tr><td><input type='checkbox' " + (categoria == "901" ? "checked" : "") + " disabled /> 901 - Estagiário</td></tr>";
	html += "</table>";

	html += createAsoAdmissaoSectionTitle("Observações");
	html += "<table style='margin-left:20px; width:95%;'>";
	html += "   <tr><td>" + escapeHtmlAdmissao(observacoes) + "</td></tr>";
	html += "</table>";

	html += "<div style='margin-top:22px;padding-top:14px;border-top:1px solid #D9D9D9;font-size:8.5pt;line-height:1.7;color:#E4610F;'>";
	html += "<div style='margin-bottom:10px;'><strong>(*)</strong> Para exame <strong>admissional</strong>, encaminhar o formulário para <strong>admissao@arcadis.com</strong>.\nPara os demais tipos de exames, encaminhar para <strong>aso@arcadis.com</strong>.</div>";
	html += "<div style='margin-bottom:10px;'><strong>(**)</strong> Informação aplicável exclusivamente para o cliente <strong>VALE</strong>.</div>";
	html += "</div>";

	html += "<table style='width:95%; margin-top:20px;'>";
	html += "   <tr>";
	html += "       <td style='width:50%;'>COR-SSO-FM-032_Rev. 4</td>";
	html += "       <td style='width:50%; text-align:right;'>Data de atualização: 14/06/2023</td>";
	html += "   </tr>";
	html += "</table>";

	html += "</div>";

	return html;
}

function createAsoAdmissaoSectionTitle(title) {
	return "<div style='margin-top:16px;margin-bottom:8px;background-color:#E6E6E6;border-left:4px solid #E4610F;padding:7px 10px;font-weight:bold;font-size:11pt;'>" + title + "</div>";
}

function createAsoAdmissaoRow(label, value) {
	var html = "";
	html += "<tr>";
	html += "   <td style='width:38%; padding:2px 10px 2px 0; color:#555; vertical-align:top;'>" + label + "</td>";
	html += "   <td style='width:62%; padding:2px 0 2px 10px; font-weight:bold; color:#444; vertical-align:top;'>" + escapeHtmlAdmissao(value) + "</td>";
	html += "</tr>";
	return html;
}

function enviarCartaBradescoAdmissao() {
	var nomeCandidato = getValorCampoAdmissao("txt_adm_nome_candidato");
	var emailCandidato = getValorCampoAdmissao("txt_adm_email_candidato");

	if (!nomeCandidato) {
		FLUIGC.toast({
			title: "Carta Bradesco: ",
			message: "Informe o Nome Candidato Aprovado.",
			type: "warning"
		});
		return;
	}

	if (!emailCandidato) {
		FLUIGC.toast({
			title: "Carta Bradesco: ",
			message: "Informe o E-mail Candidato.",
			type: "warning"
		});
		return;
	}

	processarTemplatePdfAdmissao({
		templateName: TEMPLATE_CARTA_BRADESCO_HTML,
		fileName: montarNomeArquivoBradescoAdmissao(),
		assunto: "Carta abertura de Conta Bradesco",
		destinatario: emailCandidato,
		copia: emailsToArrayAdmissao(getValorCampoAdmissao("txt_adm_copia_aso")),
		conteudoEmail: montarCorpoEmailCartaBradescoAdmissao(nomeCandidato),
		statusField: "hd_status_carta_bradesco",
		msgField: "hd_msg_carta_bradesco",
		fileNameField: "hd_nome_arquivo_carta_bradesco",
		successMessage: "Carta Bradesco enviada com sucesso."
	});
}

function montarNomeArquivoBradescoAdmissao() {
	return "CARTA BRADESCO - " + sanitizeFileNameAdmissao(getValorCampoAdmissao("txt_adm_nome_candidato") || "CANDIDATO") + ".pdf";
}

function montarChecklistAdmissao() {
	montarChecklistGrupoAdmissao("#tbody_checklist_processos", CHECKLIST_PROCESSOS_ADMISSAO, "proc");
	montarChecklistGrupoAdmissao("#tbody_checklist_documentos", CHECKLIST_DOCUMENTOS_ADMISSAO, "doc");
	montarChecklistGrupoAdmissao("#tbody_checklist_dependentes", CHECKLIST_DEPENDENTES_ADMISSAO, "dep");
}

function montarChecklistGrupoAdmissao(selector, itens, prefix) {
	var html = "";

	for (var i = 0; i < itens.length; i++) {
		var item = itens[i];

		html += "<tr>";
		html += "	<td class='text-center'><input type='checkbox' name='chk_" + prefix + "_recebido_" + item.id + "' id='chk_" + prefix + "_recebido_" + item.id + "' /></td>";
		html += "	<td class='text-center'><input type='checkbox' name='chk_" + prefix + "_na_" + item.id + "' id='chk_" + prefix + "_na_" + item.id + "' /></td>";
		html += "	<td>" + escapeHtmlAdmissao(item.label) + "</td>";
		html += "</tr>";
	}

	$(selector).html(html);
}

function previewEmailChecklistAdmissao() {
	var html = buildEmailChecklistAdmissaoHtml();

	FLUIGC.modal({
		title: "Prévia do E-mail - Checklist Admissão",
		content:
			"<div style='max-height:85vh; overflow:auto; background:#f5f5f5; padding:25px;'>" +
			html +
			"</div>",
		id: "modal_preview_checklist_admissao",
		size: "large",
		actions: [
			{
				label: "Fechar",
				autoClose: true
			}
		]
	});
}

function enviarEmailChecklistAdmissao() {
	try {
		if ($("#chk_nao_enviar_cobr_candid").is(":checked")) {
			FLUIGC.toast({
				title: "Checklist: ",
				message: "A opção 'Não enviar cobrança para o candidato' está marcada. Nenhum e-mail será enviado.",
				type: "warning"
			});

			$("#hd_status_checklist_admissao").val("NAO_ENVIADO");
			$("#hd_msg_checklist_admissao").val("Usuário marcou Não enviar cobrança para o candidato.");
			return;
		}

		var destinatario = getValorCampoAdmissao("txt_adm_email_candidato");

		if (!destinatario) {
			FLUIGC.toast({
				title: "Checklist: ",
				message: "Informe o e-mail do candidato no painel ASO / Bradesco.",
				type: "warning"
			});
			return;
		}

		var html = buildEmailChecklistAdmissaoHtml();
		var copia = emailsToArrayAdmissao(getValorCampoAdmissao("txt_checklist_copia_para"));
		var assunto = "Pendências de Documentação Admissional - Arcadis";

		enviarEmailAdmissao({
			assunto: assunto,
			conteudo: html,
			destinatario: destinatario,
			copia: copia,
			anexos: []
		});

		$("#hd_status_checklist_admissao").val("ENVIADO");
		$("#hd_msg_checklist_admissao").val("E-mail de checklist enviado com sucesso.");

		FLUIGC.toast({
			title: "Checklist: ",
			message: "E-mail enviado com sucesso.",
			type: "success"
		});
	} catch (e) {
		$("#hd_status_checklist_admissao").val("ERRO");
		$("#hd_msg_checklist_admissao").val(String(e));

		FLUIGC.toast({
			title: "Erro Checklist: ",
			message: String(e),
			type: "danger"
		});
	}
}

function buildEmailChecklistAdmissaoHtml() {
	var gruposPendencias = coletarPendenciasChecklistAdmissaoPorGrupo();
	var observacao = getValorCampoAdmissao("txta_obs_checklist_admissao");

	var conteudo = "";

	conteudo += "<p>Prezades,</p>";
	conteudo += "<p>Após conferência da documentação recebida, identificamos as pendências abaixo.</p>";
	conteudo += "<p>Favor providenciá-las para darmos andamento ao processo admissional.</p>";

	conteudo += montarBlocoPendenciasChecklistAdmissao(gruposPendencias);

	if (observacao) {
		conteudo += "<div style='margin-top:18px;padding:12px 14px;background:#fff7f2;border-left:4px solid #E4610F;'>";
		conteudo += "	<p style='margin:0 0 8px 0;'><strong>Observações:</strong></p>";
		conteudo += "	<p style='margin:0;'>" + escapeHtmlAdmissao(observacao).replace(/\n/g, "<br />") + "</p>";
		conteudo += "</div>";
	}

	conteudo += "<br />";
	conteudo += "<p>Atenciosamente,</p>";
	conteudo += "<p><strong>Time de Pessoas - Arcadis Brasil</strong></p>";

	return montaBaseEmailCartaProposta(conteudo);
}

function montarBlocoPendenciasChecklistAdmissao(grupos) {
	var totalPendencias = 0;

	for (var i = 0; i < grupos.length; i++) {
		totalPendencias += grupos[i].itens.length;
	}

	if (totalPendencias == 0) {
		return ""
			+ "<div style='margin:18px 0;padding:14px 16px;background:#f3fff3;border:1px solid #b7e2b7;border-radius:4px;'>"
			+ "	<p style='margin:0;font-size:14px;color:#2f7d32;'>"
			+ "		<strong>Não foram identificadas pendências no checklist.</strong>"
			+ "	</p>"
			+ "</div>";
	}

	var html = "";

	html += "<div style='margin:18px 0;'>";

	for (var g = 0; g < grupos.length; g++) {
		if (grupos[g].itens.length > 0) {
			html += montarCardGrupoPendenciasChecklistAdmissao(grupos[g]);
		}
	}

	html += "</div>";

	return html;
}

function montarCardGrupoPendenciasChecklistAdmissao(grupo) {
	var html = "";

	html += "<div style='margin:0 0 16px 0;border:1px solid #dddddd;border-radius:4px;overflow:hidden;background:#ffffff;'>";
	
	html += "	<div style='background:#f3f3f3;border-left:5px solid #E4610F;padding:10px 14px;font-weight:bold;color:#333333;'>";
	html += "		" + escapeHtmlAdmissao(grupo.titulo);
	html += "	</div>";

	html += "	<table role='presentation' width='100%' cellpadding='0' cellspacing='0' border='0' style='border-collapse:collapse;width:100%;'>";
	
	for (var i = 0; i < grupo.itens.length; i++) {
		html += "	<tr>";
		html += "		<td style='width:32px;padding:9px 8px 9px 14px;border-top:1px solid #eeeeee;vertical-align:top;color:#E4610F;font-weight:bold;'>";
		html += "			" + (i + 1) + ".";
		html += "		</td>";
		html += "		<td style='padding:9px 14px 9px 0;border-top:1px solid #eeeeee;vertical-align:top;line-height:1.45;color:#333333;'>";
		html += "			" + escapeHtmlAdmissao(grupo.itens[i]);
		html += "		</td>";
		html += "	</tr>";
	}

	html += "	</table>";
	html += "</div>";

	return html;
}

function coletarPendenciasChecklistAdmissaoPorGrupo() {
	var grupos = [];

	grupos.push({
		titulo: "Processos Admissionais",
		itens: coletarPendenciasGrupoChecklistAdmissao(CHECKLIST_PROCESSOS_ADMISSAO, "proc")
	});

	grupos.push({
		titulo: "Documentos Admissionais",
		itens: coletarPendenciasGrupoChecklistAdmissao(CHECKLIST_DOCUMENTOS_ADMISSAO, "doc")
	});

	grupos.push({
		titulo: "Dependentes",
		itens: coletarPendenciasGrupoChecklistAdmissao(CHECKLIST_DEPENDENTES_ADMISSAO, "dep")
	});

	return grupos;
}

function coletarPendenciasGrupoChecklistAdmissao(itens, prefix) {
	var pendencias = [];

	for (var i = 0; i < itens.length; i++) {
		var item = itens[i];

		var recebido = $("#chk_" + prefix + "_recebido_" + item.id).is(":checked");
		var naoAplicavel = $("#chk_" + prefix + "_na_" + item.id).is(":checked");

		if (!recebido && !naoAplicavel) {
			pendencias.push(item.label);
		}
	}

	return pendencias;
}

function coletarPendenciasChecklistAdmissao() {
	var grupos = coletarPendenciasChecklistAdmissaoPorGrupo();
	var pendencias = [];

	for (var i = 0; i < grupos.length; i++) {
		for (var j = 0; j < grupos[i].itens.length; j++) {
			pendencias.push(grupos[i].itens[j]);
		}
	}

	return pendencias;
}

function coletarPendenciasGrupoChecklistAdmissao(itens, prefix) {
	var pendencias = [];

	for (var i = 0; i < itens.length; i++) {
		var item = itens[i];

		var recebido = $("#chk_" + prefix + "_recebido_" + item.id).is(":checked");
		var naoAplicavel = $("#chk_" + prefix + "_na_" + item.id).is(":checked");

		if (!recebido && !naoAplicavel) {
			pendencias.push(item.label);
		}
	}

	return pendencias;
}

function coletarPendenciasChecklistAdmissao() {
	var pendencias = [];

	coletarPendenciasGrupoChecklist(CHECKLIST_PROCESSOS_ADMISSAO, "proc", pendencias);
	coletarPendenciasGrupoChecklist(CHECKLIST_DOCUMENTOS_ADMISSAO, "doc", pendencias);
	coletarPendenciasGrupoChecklist(CHECKLIST_DEPENDENTES_ADMISSAO, "dep", pendencias);

	return pendencias;
}

function coletarPendenciasGrupoChecklist(itens, prefix, pendencias) {
	for (var i = 0; i < itens.length; i++) {
		var item = itens[i];
		var recebido = $("#chk_" + prefix + "_recebido_" + item.id).is(":checked");
		var naoAplicavel = $("#chk_" + prefix + "_na_" + item.id).is(":checked");

		if (!recebido && !naoAplicavel) {
			pendencias.push(item.label);
		}
	}
}

function enviarPedidoCompraUniformeEpi() {
	if ($("#hd_ped_compra_uniforme_epi").val() == "ENVIADO") {
		FLUIGC.toast({
			title: "Pedido de Compra: ",
			message: "Essa rotina já foi executada uma vez e não pode ser executada novamente.",
			type: "warning"
		});
		return;
	}

	FLUIGC.modal({
		title: "Confirmar Pedido de Compra",
		content:
			"<div class='alert alert-warning'>" +
			"Ao clicar em confirmar, o sistema criará um Novo Pedido de Compra dos itens informados. " +
			"Essa rotina só pode ser executada 1 vez." +
			"</div>",
		id: "modal_confirmar_pedido_compra_uniforme_epi",
		size: "large",
		actions: [
			{
				label: "Confirmar",
				bind: "data-confirmar-pedido-compra",
				classType: "btn-primary",
				autoClose: true
			},
			{
				label: "Cancelar",
				autoClose: true
			}
		]
	});

	$(document)
		.off("click.confirmarPedidoCompraUniformeEpi")
		.on("click.confirmarPedidoCompraUniformeEpi", "[data-confirmar-pedido-compra]", function () {
			$("#hd_ped_compra_uniforme_epi").val("ENVIADO");
			$("#hd_dt_ped_compra_uniforme_epi").val(getNowBrAdmissao());

			FLUIGC.toast({
				title: "Pedido de Compra: ",
				message: "Pedido de compra marcado como enviado. Integração/API pode ser conectada nesta função.",
				type: "success"
			});
		});
}

function exportarCsvAdmissao() {
	var linhas = [];
	var processo = typeof WKNumProces != "undefined" ? WKNumProces : "";

	linhas.push([
		"Processo",
		"Nome Candidato",
		"Email Candidato",
		"Telefone",
		"CPF",
		"RG",
		"Cargo",
		"Centro de Custo",
		"Secao",
		"Data Prev. Admissao",
		"Data Envio Documentos",
		"Data Recebimento ASO",
		"Data Admissao"
	]);

	linhas.push([
		processo,
		getValorCampoAdmissao("txt_adm_nome_candidato"),
		getValorCampoAdmissao("txt_adm_email_candidato"),
		getValorCampoAdmissao("txt_adm_telefone_candidato"),
		getValorCampoAdmissao("txt_adm_cpf"),
		getValorCampoAdmissao("txt_adm_rg"),
		getFirstValueAdmissao(["txt_cargo_aprovado", "sl_cargo_proposto", "ztxt_cargo_prop", "cargo_aprovado"]),
		getFirstValueAdmissao(["ztxt_centro_custo", "cc"]),
		getFirstValueAdmissao(["ztxt_secao", "txt_secao", "secao"]),
		getValorCampoAdmissao("dt_prev_admissao_export"),
		getValorCampoAdmissao("dt_adm_envio_documentos"),
		getValorCampoAdmissao("dt_recebimento_aso_admissao"),
		getValorCampoAdmissao("dt_admissao_final")
	]);

	var csv = linhas.map(function (linha) {
		return linha.map(function (valor) {
			return '"' + String(valor || "").replace(/"/g, '""') + '"';
		}).join(";");
	}).join("\n");

	var blob = new Blob(["\ufeff" + csv], {
		type: "text/csv;charset=utf-8;"
	});

	var url = URL.createObjectURL(blob);
	var a = document.createElement("a");

	a.href = url;
	a.download = "admissao_processo_" + processo + ".csv";
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);

	setTimeout(function () {
		URL.revokeObjectURL(url);
	}, 30000);

	FLUIGC.toast({
		title: "Exportar: ",
		message: "Arquivo CSV gerado com sucesso.",
		type: "success"
	});
}

function selecionarFinalizacaoAdmissao() {
	$("#hd_subacao_admissao").val("finalizar");

	FLUIGC.toast({
		title: "Finalizar: ",
		message: "Ao enviar a solicitação, o processo seguirá para finalização da admissão.",
		type: "success"
	});
}

function visualizarResumoAdmissao() {
	var html = buildResumoAdmissaoHtml();

	FLUIGC.modal({
		title: "Informações da Solicitação de Admissão",
		content:
			"<div style='max-height:85vh; overflow:auto; background:#f5f5f5; padding:25px;'>" +
			html +
			"</div>",
		id: "modal_resumo_admissao",
		size: "full",
		actions: [
			{
				label: "Fechar",
				autoClose: true
			}
		]
	});
}

function buildResumoAdmissaoHtml() {
	var html = "";
	var processo = typeof WKNumProces != "undefined" ? WKNumProces : "";

	html += "<div style='max-width:1000px;margin:0 auto;background:#fff;padding:30px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#333;border:1px solid #ddd;box-shadow:0 2px 8px rgba(0,0,0,0.08);'>";

	html += "<div style='border-bottom:5px solid #E4610F;padding-bottom:10px;margin-bottom:22px;text-align:right;'>";
	html += "	<img src='data:image/png;base64," + LOGO_ARCADIS_BASE64 + "' width='120' height='20' border='0' />";
	html += "</div>";

	html += "<h2 style='text-align:center;margin:0 0 24px 0;color:#333;font-size:20px;'>";
	html += "Informações da Solicitação de Admissão Nº " + escapeHtmlAdmissao(processo);
	html += "</h2>";

	html += "<table style='width:100%;border-collapse:collapse;table-layout:fixed;margin-bottom:24px;' border='1'>";

	html += row3Admissao(
		"Solicitante",
		getFirstValueAdmissao(["txt_solicitante", "nome_solic"]),
		"Nome Candidato",
		getValorCampoAdmissao("txt_adm_nome_candidato"),
		"E-mail Candidato",
		getValorCampoAdmissao("txt_adm_email_candidato")
	);

	html += row3Admissao(
		"Telefone",
		getValorCampoAdmissao("txt_adm_telefone_candidato"),
		"CPF",
		getValorCampoAdmissao("txt_adm_cpf"),
		"RG",
		getValorCampoAdmissao("txt_adm_rg")
	);

	html += row3Admissao(
		"Cargo",
		getFirstValueAdmissao(["txt_cargo_aprovado", "sl_cargo_proposto", "ztxt_cargo_prop", "cargo_aprovado"]),
		"Salário",
		getFirstValueAdmissao(["txt_salario_aprovado", "txt_salario_proposto", "txt_salario_prop", "salario_aprovado"]),
		"Centro de Custo",
		getFirstValueAdmissao(["ztxt_centro_custo", "cc"])
	);

	html += row3Admissao(
		"Seção",
		getFirstValueAdmissao(["ztxt_secao", "txt_secao", "secao"]),
		"Cidade",
		getFirstValueAdmissao(["txt_cidade_estado", "txt_cidade"]),
		"Estado",
		getValorCampoAdmissao("txt_estado")
	);

	html += row3Admissao(
		"Data Envio Documentos",
		formatDateTimeBRAdmissao(getValorCampoAdmissao("dt_adm_envio_documentos")),
		"Data Recebimento ASO em Admissão",
		formatDateBRAdmissao(getValorCampoAdmissao("dt_recebimento_aso_admissao")),
		"Data de Admissão",
		formatDateBRAdmissao(getValorCampoAdmissao("dt_admissao_final"))
	);

	html += row3Admissao(
		"Pedido ASO",
		getValorCampoAdmissao("hd_status_pedido_aso"),
		"Carta Bradesco",
		getValorCampoAdmissao("hd_status_carta_bradesco"),
		"Checklist",
		getValorCampoAdmissao("hd_status_checklist_admissao")
	);

	html += "</table>";

	html += createResumoAdmissaoSectionTitle("Checklist - Pendências");

	html += "<div style='margin-bottom:24px;'>";
	html += montarBlocoPendenciasChecklistAdmissao(coletarPendenciasChecklistAdmissaoPorGrupo());
	html += "</div>";

	html += createResumoAdmissaoSectionTitle("Observações");

	html += "<div style='border:1px solid #dddddd;border-radius:4px;overflow:hidden;background:#ffffff;'>";

	html += createResumoObservacaoAdmissao(
		"ASO",
		getValorCampoAdmissao("txta_adm_obs_aso")
	);

	html += createResumoObservacaoAdmissao(
		"Checklist",
		getValorCampoAdmissao("txta_obs_checklist_admissao")
	);

	html += createResumoObservacaoAdmissao(
		"Uniformes/EPI",
		getValorCampoAdmissao("txta_obs_uniforme_epi")
	);

	html += "</div>";

	html += "</div>";

	return html;
}

function createResumoAdmissaoSectionTitle(title) {
	var html = "";

	html += "<div style='margin-top:20px;margin-bottom:12px;background:#f3f3f3;border-left:5px solid #E4610F;padding:10px 14px;font-weight:bold;font-size:14px;color:#333;'>";
	html += escapeHtmlAdmissao(title);
	html += "</div>";

	return html;
}

function createResumoObservacaoAdmissao(label, value) {
	var texto = escapeHtmlAdmissao(value || "").replace(/\n/g, "<br />");

	if (!texto) {
		texto = "<span style='color:#999;'>Não informado.</span>";
	}

	var html = "";

	html += "<div style='border-top:1px solid #eeeeee;padding:12px 14px;'>";
	html += "	<div style='font-weight:bold;color:#E4610F;margin-bottom:6px;'>";
	html += "		" + escapeHtmlAdmissao(label);
	html += "	</div>";
	html += "	<div style='line-height:1.45;color:#333;'>";
	html += "		" + texto;
	html += "	</div>";
	html += "</div>";

	return html;
}

function row3Admissao(l1, v1, l2, v2, l3, v3) {
	var html = "";
	html += "<tr>";
	html += cellAdmissao(l1, v1);
	html += cellAdmissao(l2, v2);
	html += cellAdmissao(l3, v3);
	html += "</tr>";
	return html;
}

function cellAdmissao(label, value) {
	return ""
		+ "<td style='width:33%;padding:0;border:1px solid #333;vertical-align:top;'>"
		+ "<div style='background:#d9dde3;font-weight:bold;padding:6px 8px;height:42px;display:flex;align-items:center;border-bottom:1px solid #333;box-sizing:border-box;'>"
		+ escapeHtmlAdmissao(label)
		+ "</div>"
		+ "<div style='padding:8px;min-height:38px;box-sizing:border-box;'>"
		+ escapeHtmlAdmissao(value || "")
		+ "</div>"
		+ "</td>";
}

function processarTemplatePdfAdmissao(options) {
	var loading = FLUIGC.loading(window);

	try {
		if (!options.destinatario) {
			FLUIGC.toast({
				title: "Admissão: ",
				message: "Informe o e-mail do candidato.",
				type: "warning"
			});
			return;
		}

		$("#" + options.statusField).val("GERANDO");
		$("#" + options.msgField).val("");

		loading.show();

		var templateResult = getHtmlTemplateAdmissaoFromGed(options.templateName);

		if (!templateResult.success) {
			throw templateResult.message;
		}

		var htmlFinal = renderTemplateAdmissao(templateResult.html, getAdmissaoVariables());

		fetch(getHtmlPdfEndpointCartaProposta(), {
			method: "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				fileName: options.fileName,
				html: htmlFinal
			})
		})
			.then(function (response) {
				return response.text().then(function (text) {
					if (!response.ok) {
						throw text;
					}

					return JSON.parse(text);
				});
			})
			.then(function (data) {
				if (!data || !data.base64) {
					throw "API HTML/PDF não retornou base64.";
				}

				var anexos = [{
					base64: data.base64,
					fileName: options.fileName,
					mimeType: "application/pdf"
				}];

				enviarEmailAdmissao({
                    assunto: options.assunto,
                    conteudo: options.conteudoEmail || montarCorpoEmailPadraoAdmissao("Olá, encaminhamos em anexo o documento solicitado.\n\nAtenciosamente,\n<strong>Time de Pessoas - Arcadis Brasil</strong>"),
                    destinatario: options.destinatario,
                    copia: options.copia || [],
                    anexos: anexos
                });

				$("#" + options.statusField).val("ENVIADO");
				$("#" + options.msgField).val(options.successMessage);
				$("#" + options.fileNameField).val(options.fileName);

				FLUIGC.toast({
					title: "Admissão: ",
					message: options.successMessage,
					type: "success"
				});
			})
			.catch(function (error) {
				$("#" + options.statusField).val("ERRO");
				$("#" + options.msgField).val(String(error));

				FLUIGC.toast({
					title: "Erro Admissão: ",
					message: "Não foi possível processar o documento.",
					type: "danger"
				});
			})
			.finally(function () {
				loading.hide();
			});

	} catch (e) {
		loading.hide();

		$("#" + options.statusField).val("ERRO");
		$("#" + options.msgField).val(String(e));

		FLUIGC.toast({
			title: "Erro Admissão: ",
			message: String(e),
			type: "danger"
		});
	}
}

function getHtmlTemplateAdmissaoFromGed(templateName) {
	try {
		var constraints = [
			DatasetFactory.createConstraint(
				"DOC_PAI",
				FOLDER_TEMPLATES_ADMISSAO_HTML,
				FOLDER_TEMPLATES_ADMISSAO_HTML,
				ConstraintType.MUST
			),
			DatasetFactory.createConstraint(
				"NOME_DOC",
				templateName,
				templateName,
				ConstraintType.MUST
			)
		];

		var ds = DatasetFactory.getDataset("dts_getDocumento", null, constraints, null);

		if (!ds || !ds.values || ds.values.length == 0) {
			return {
				success: false,
				message: "Template não encontrado no GED. Pasta: " + FOLDER_TEMPLATES_ADMISSAO_HTML + " | Nome: " + templateName
			};
		}

		var documentId = ds.values[0]["NR_DOCUMENTO"];

		if (!documentId) {
			return {
				success: false,
				message: "Template encontrado, mas NR_DOCUMENTO está vazio."
			};
		}

		var base64 = getTemplateBase64CartaPropostaFromGed(documentId);

		if (!base64) {
			return {
				success: false,
				message: "Não foi possível obter o base64 do template."
			};
		}

		return {
			success: true,
			html: decodeBase64Utf8CartaProposta(base64)
		};
	} catch (e) {
		return {
			success: false,
			message: "Erro ao buscar template no GED: " + String(e)
		};
	}
}

function renderTemplateAdmissao(template, variables) {
	var html = String(template || "");

	for (var key in variables) {
		if (!variables.hasOwnProperty(key)) {
			continue;
		}

		var value = escapeHtmlAdmissao(String(variables[key] || ""));

		html = html.split("${" + key + "}").join(value);
		html = html.split("{{" + key + "}}").join(value);
		html = html.split("<" + key + ">").join(value);
	}

	return html;
}

function getAdmissaoVariables() {
	const hoje = new Date()
	
	return {
		PROCESSO: String(typeof WKNumProces != "undefined" ? WKNumProces : ""),
		DATA_GERACAO: getTodayBrAdmissao(),
		DIA_ATUAL: String(hoje.getDate()).padStart(2, "0"),
		MES : getMesExtensoCartaProposta(hoje),
		ANO: String(hoje.getFullYear()), 

		CANDIDATO_APROVADO: getValorCampoAdmissao("txt_adm_nome_candidato"),
		EMAIL_CANDIDATO: getValorCampoAdmissao("txt_adm_email_candidato"),
		TELEFONE_CANDIDATO: getValorCampoAdmissao("txt_adm_telefone_candidato"),
		DATA_NASCIMENTO: formatDateBRAdmissao(getValorCampoAdmissao("dt_adm_nascimento")),
		RG: getValorCampoAdmissao("txt_adm_rg"),
		CPF: getValorCampoAdmissao("txt_adm_cpf"),

		CARGO: getFirstValueAdmissao(["txt_cargo_aprovado", "sl_cargo_proposto", "ztxt_cargo_prop", "cargo_aprovado"]),
		SALARIO: getFirstValueAdmissao(["txt_salario_aprovado", "txt_salario_proposto", "txt_salario_prop", "salario_aprovado"]),
		CENTRO_CUSTO: getFirstValueAdmissao(["ztxt_centro_custo", "cc"]),
		SECAO: getFirstValueAdmissao(["ztxt_secao", "txt_secao", "secao"]),
		CIDADE: getFirstValueAdmissao(["txt_cidade_estado", "txt_cidade"]),
		ESTADO: getValorCampoAdmissao("txt_estado"),
		ENDERECO: getValorCampoAdmissao("txt_endereco"),
		BAIRRO: getValorCampoAdmissao("txt_bairro"),
		CEP: getValorCampoAdmissao("txt_cep"),
		HORARIO : getValorCampoAdmissao("txt_horario_desc") || getValorCampoAdmissao("ztxt_outros_horarios"),

		DATA_ADMISSAO: formatDateBRAdmissao(getValorCampoAdmissao("dt_admissao_final")),
		DATA_PREV_ADMISSAO: formatDateBRAdmissao(getValorCampoAdmissao("dt_prev_admissao_export")),
		DATA_ENVIO_DOCUMENTOS: formatDateTimeBRAdmissao(getValorCampoAdmissao("dt_adm_envio_documentos")),

		OBS_ASO: getValorCampoAdmissao("txta_adm_obs_aso"),
		OBS_CHECKLIST: getValorCampoAdmissao("txta_obs_checklist_admissao"),
		PENDENCIAS_CHECKLIST: coletarPendenciasChecklistAdmissao().join("\n")
	};
}

function enviarEmailAdmissao(params) {
	var constraints = [
		DatasetFactory.createConstraint(
			"nomeRemetente",
			"Time de Pessoas - Arcadis Brasil",
			"Time de Pessoas - Arcadis Brasil",
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"assunto",
			params.assunto,
			params.assunto,
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"conteudo",
			params.conteudo,
			params.conteudo,
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"destinatario",
			params.destinatario,
			params.destinatario,
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"copia",
			JSON.stringify(params.copia || []),
			JSON.stringify(params.copia || []),
			ConstraintType.MUST
		),
		DatasetFactory.createConstraint(
			"anexos",
			JSON.stringify(params.anexos || []),
			JSON.stringify(params.anexos || []),
			ConstraintType.MUST
		)
	];

	var ds = DatasetFactory.getDataset(
		DATASET_ENVIO_EMAIL_ADMISSAO,
		null,
		constraints,
		null
	);

	if (!ds || !ds.values || ds.values.length == 0) {
		throw "Dataset de envio não retornou dados.";
	}

	var status = ds.values[0].status || "";
	var message = ds.values[0].message || "";

	if (status != "SUCCESS") {
		throw message || "Erro ao enviar e-mail.";
	}

	return true;
}

function montarCorpoEmailPadraoAdmissao(conteudo) {
	return montaBaseEmailCartaProposta(conteudo);
}

function getValorCampoAdmissao(fieldId) {
	var $field = $("#" + fieldId);

	if (!$field.length) {
		$field = $("[name='" + fieldId + "']");
	}

	if (!$field.length) {
		return "";
	}

	return String($field.val() || "").trim();
}

function getFirstValueAdmissao(fields) {
	for (var i = 0; i < fields.length; i++) {
		var field = fields[i];
		var value = "";

		var $byId = $("#" + field);

		if ($byId.length) {
			var tag = String($byId.prop("tagName") || "").toLowerCase();

			if (tag == "select") {
				value = $byId.find("option:selected").text();
				if (value == "Selecione" || value == "Selecione...") {
					value = "";
				}
			} else if (tag == "p" || tag == "span" || tag == "div" || tag == "label") {
				value = $byId.text();
			} else {
				value = $byId.val();
			}
		}

		if (!value) {
			var $byName = $("[name='" + field + "']");
			if ($byName.length) {
				value = $byName.val();
			}
		}

		if (value) {
			return String(value).trim();
		}
	}

	return "";
}

function emailsToArrayAdmissao(value) {
	if (!value) {
		return [];
	}

	var parts = String(value).split(/[;,\n\r]+/);
	var out = [];

	for (var i = 0; i < parts.length; i++) {
		var email = $.trim(parts[i]);

		if (email) {
			out.push(email);
		}
	}

	return out;
}

function formatDateBRAdmissao(value) {
	if (!value) {
		return "";
	}

	if (String(value).indexOf("/") >= 0) {
		return value;
	}

	var parts = String(value).split("-");

	if (parts.length != 3) {
		return value;
	}

	return parts[2] + "/" + parts[1] + "/" + parts[0];
}

function formatDateTimeBRAdmissao(value) {
	if (!value) {
		return "";
	}

	var parts = String(value).split("T");

	return formatDateBRAdmissao(parts[0]) + (parts[1] ? " " + parts[1] : "");
}

function getTodayBrAdmissao() {
	var hoje = new Date();
	var dia = String(hoje.getDate()).padStart(2, "0");
	var mes = String(hoje.getMonth() + 1).padStart(2, "0");
	var ano = hoje.getFullYear();

	return dia + "/" + mes + "/" + ano;
}

function getNowBrAdmissao() {
	var agora = new Date();
	var data = getTodayBrAdmissao();
	var hora = String(agora.getHours()).padStart(2, "0");
	var min = String(agora.getMinutes()).padStart(2, "0");

	return data + " " + hora + ":" + min;
}

function escapeHtmlAdmissao(value) {
	if (value === null || value === undefined) {
		return "";
	}

	return String(value)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#039;");
}

function sanitizeFileNameAdmissao(value) {
	return String(value || "SEM_NOME")
		.toUpperCase()
		.replace(/[ÁÀÃÂÄ]/g, "A")
		.replace(/[ÉÈÊË]/g, "E")
		.replace(/[ÍÌÎÏ]/g, "I")
		.replace(/[ÓÒÕÔÖ]/g, "O")
		.replace(/[ÚÙÛÜ]/g, "U")
		.replace(/[Ç]/g, "C")
		.replace(/[áàãâä]/g, "A")
		.replace(/[éèêë]/g, "E")
		.replace(/[íìîï]/g, "I")
		.replace(/[óòõöô]/g, "O")
		.replace(/[úùûü]/g, "U")
		.replace(/[ç]/g, "C")
		.replace(/[\\/:*?"<>|]/g, "")
		.replace(/\s+/g, " ")
		.trim();
}

function montarCorpoEmailCartaBradescoAdmissao(nomeCandidato) {
	var nome = escapeHtmlAdmissao(nomeCandidato || "");

	var conteudo = "";

	conteudo += "<p><strong>Prezado(a) " + nome + "</strong></p>";

	conteudo += "<p>";
	conteudo += "Segue em anexo a Carta para abertura de Conta Salário no Bradesco.";
	conteudo += "</p>";

	conteudo += "<p>";
	conteudo += "Favor ir pessoalmente em qualquer agência do Bradesco com essa carta em mãos + ";
	conteudo += "<strong>RG + CPF + COMPROVANTE DE RESIDÊNCIA</strong> e solicitar a abertura de Conta Salário.";
	conteudo += "</p>";

	conteudo += "<p>";
	conteudo += "Indicamos a abertura de <strong>Conta Salário</strong> para que você não tenha taxas com conta corrente.";
	conteudo += "</p>";

	conteudo += "<p>";
	conteudo += "Após a abertura de Conta Salário, favor solicitar que o bancário lhe entregue um comprovante de abertura de Conta Salário, ";
	conteudo += "que contenha o seu nome completo + dados bancários.";
	conteudo += "</p>";

	conteudo += "<p>";
	conteudo += "Caso lhe entreguem um papel com o seu nome completo + dados bancários à caneta, ";
	conteudo += "favor solicitar que o bancário carimbe e assine a folha.";
	conteudo += "</p>";

	conteudo += "<p>";
	conteudo += "Favor enviar o comprovante bancário para ";
	conteudo += "<a href='mailto:admissao@arcadis.com'>admissao@arcadis.com</a>";
	conteudo += "</p>";

	conteudo += "<br />";
	conteudo += "<p>Atenciosamente,</p>";
	conteudo += "<p><strong>Time de Pessoas - Arcadis Brasil</strong></p>";

	return montaBaseEmailCartaProposta(conteudo);
}

function enviarEmailResumoAdmissao() {
	try {
		var emails = montarDestinatariosResumoAdmissao();

		if (!emails.destinatario) {
			FLUIGC.toast({
				title: "Resumo Admissão: ",
				message: "Não foi encontrado nenhum destinatário para envio do e-mail.",
				type: "warning"
			});
			return;
		}

		$("#hd_status_email_resu_admis").val("ENVIANDO");
		$("#hd_msg_email_resumo_admissao").val("");

		var processo = typeof WKNumProces != "undefined" ? WKNumProces : "";
		var nomeCandidato = getFirstValueAdmissao([
			"txt_adm_nome_candidato",
			"txt_nome_candidato_aprovado"
		]);

		var assunto = "Resumo da Admissão - Arcadis";

		if (nomeCandidato) {
			assunto += " - " + nomeCandidato;
		}

		if (processo) {
			assunto += " - Solicitação " + processo;
		}

		var html = buildResumoAdmissaoHtml();

		enviarEmailAdmissao({
			assunto: assunto,
			conteudo: html,
			destinatario: emails.destinatario,
			copia: emails.copia,
			anexos: []
		});

		$("#hd_status_email_resu_admis").val("ENVIADO");
		$("#hd_msg_email_resumo_admissao").val("E-mail do resumo de admissão enviado com sucesso.");

		FLUIGC.toast({
			title: "Resumo Admissão: ",
			message: "E-mail enviado com sucesso.",
			type: "success"
		});
	} catch (e) {
		$("#hd_status_email_resu_admis").val("ERRO");
		$("#hd_msg_email_resumo_admissao").val(String(e));

		FLUIGC.toast({
			title: "Erro Resumo Admissão: ",
			message: String(e),
			type: "danger"
		});
	}
}

function abrirPdfResumoAdmissao() {
	var loading = FLUIGC.loading(window);
	var novaAba = window.open("", "_blank");

	try {
		$("#hd_status_pdf_resumo_admissao").val("GERANDO");
		$("#hd_msg_pdf_resumo_admissao").val("");

		if (novaAba) {
			novaAba.document.open();
			novaAba.document.write(
				"<!DOCTYPE html>" +
				"<html>" +
				"<head><title>Gerando PDF...</title></head>" +
				"<body style='font-family:Arial;padding:30px;'>" +
				"<h3>Gerando PDF da admissão...</h3>" +
				"<p>Aguarde o carregamento do arquivo.</p>" +
				"</body>" +
				"</html>"
			);
			novaAba.document.close();
		}

		loading.show();

		var html = buildResumoAdmissaoHtml();
		var fileName = montarNomeArquivoResumoAdmissao();

		fetch(getHtmlPdfEndpointCartaProposta(), {
			method: "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				fileName: fileName,
				html: html
			})
		})
			.then(function (response) {
				return response.text().then(function (text) {
					if (!response.ok) {
						throw text;
					}

					return JSON.parse(text);
				});
			})
			.then(function (data) {
				if (!data || !data.base64) {
					throw "API HTML/PDF não retornou base64.";
				}

				abrirPdfBase64ResumoAdmissao(data.base64, fileName, novaAba);

				$("#hd_status_pdf_resumo_admissao").val("GERADO");
				$("#hd_msg_pdf_resumo_admissao").val("PDF do resumo de admissão gerado com sucesso.");

				FLUIGC.toast({
					title: "Resumo Admissão: ",
					message: "PDF aberto em nova aba.",
					type: "success"
				});
			})
			.catch(function (error) {
				if (novaAba && !novaAba.closed) {
					novaAba.document.open();
					novaAba.document.write(
						"<!DOCTYPE html>" +
						"<html>" +
						"<head><title>Erro ao gerar PDF</title></head>" +
						"<body style='font-family:Arial;padding:30px;color:#a94442;'>" +
						"<h3>Erro ao gerar PDF</h3>" +
						"<p>" + escapeHtmlAdmissao(String(error)) + "</p>" +
						"</body>" +
						"</html>"
					);
					novaAba.document.close();
				}

				$("#hd_status_pdf_resumo_admissao").val("ERRO");
				$("#hd_msg_pdf_resumo_admissao").val(String(error));

				FLUIGC.toast({
					title: "Erro PDF Admissão: ",
					message: "Não foi possível gerar o PDF.",
					type: "danger"
				});
			})
			.finally(function () {
				loading.hide();
			});

	} catch (e) {
		loading.hide();

		if (novaAba && !novaAba.closed) {
			novaAba.close();
		}

		$("#hd_status_pdf_resumo_admissao").val("ERRO");
		$("#hd_msg_pdf_resumo_admissao").val(String(e));

		FLUIGC.toast({
			title: "Erro PDF Admissão: ",
			message: String(e),
			type: "danger"
		});
	}
}

function abrirPdfBase64ResumoAdmissao(base64, fileName, novaAba) {
	var blob = base64ToBlobCartaProposta(base64, "application/pdf");
	var url = URL.createObjectURL(blob);

	if (!novaAba || novaAba.closed) {
		novaAba = window.open("", "_blank");
	}

	if (!novaAba) {
		window.open(url, "_blank");
		return;
	}

	novaAba.document.open();
	novaAba.document.write(
		"<!DOCTYPE html>" +
		"<html>" +
		"<head>" +
		"	<meta charset='utf-8'>" +
		"	<title>" + escapeHtmlAdmissao(fileName) + "</title>" +
		"</head>" +
		"<body style='margin:0;font-family:Arial,Helvetica,sans-serif;background:#f5f5f5;'>" +
		"	<div style='padding:10px;background:#ffffff;border-bottom:1px solid #ddd;'>" +
		"		<a id='downloadResumoAdmissao' style='display:inline-block;padding:8px 12px;background:#337ab7;color:#fff;text-decoration:none;border-radius:4px;' download='" + escapeHtmlAdmissao(fileName) + "'>" +
		"			Baixar PDF" +
		"		</a>" +
		"	</div>" +
		"	<iframe id='frameResumoAdmissao' style='width:100%;height:calc(100vh - 52px);border:0;'></iframe>" +
		"</body>" +
		"</html>"
	);
	novaAba.document.close();

	novaAba.document.getElementById("downloadResumoAdmissao").href = url;
	novaAba.document.getElementById("frameResumoAdmissao").src = url;

	setTimeout(function () {
		URL.revokeObjectURL(url);
	}, 300000);
}

function montarNomeArquivoResumoAdmissao() {
	var processo = typeof WKNumProces != "undefined" ? WKNumProces : "";
	var nomeCandidato = getFirstValueAdmissao([
		"txt_adm_nome_candidato",
		"txt_nome_candidato_aprovado"
	]);

	var nome = "RESUMO ADMISSAO";

	if (processo) {
		nome += " - " + processo;
	}

	if (nomeCandidato) {
		nome += " - " + sanitizeFileNameAdmissao(nomeCandidato);
	}

	return nome + ".pdf";
}

function montarDestinatariosResumoAdmissao() {
	var candidato = getFirstValueAdmissao([
		"txt_adm_email_candidato",
		"txt_email_candidato",
		"hd_email_admissao_candidato"
	]);

	var gestor = getFirstValueAdmissao([
		"hd_email_gestor",
		"hd_email_gestor_abertura"
	]);

	var lista = [];

	if (!$("#chk_nao_env_email_colab_final").is(":checked")) {
		adicionarEmailsResumoAdmissao(lista, candidato);
	}

	adicionarEmailsResumoAdmissao(lista, gestor);
	adicionarEmailsResumoAdmissao(lista, "admissao@arcadis.com");

	adicionarEmailsResumoAdmissao(
		lista,
		getValorCampoAdmissao("txt_email_colab_copia_final")
	);

	adicionarEmailsResumoAdmissao(
		lista,
		getValorCampoAdmissao("txt_email_gestor_copia_final")
	);

	if (lista.length == 0) {
		return {
			destinatario: "",
			copia: []
		};
	}

	return {
		destinatario: lista[0],
		copia: lista.slice(1)
	};
}

function adicionarEmailsResumoAdmissao(lista, value) {
	if (!value) {
		return;
	}

	var emails = emailsToArrayAdmissao(value);

	for (var i = 0; i < emails.length; i++) {
		var email = $.trim(emails[i]);

		if (!email || !isValidEmailAdmissao(email)) {
			continue;
		}

		if (!emailJaExisteResumoAdmissao(lista, email)) {
			lista.push(email);
		}
	}
}

function emailJaExisteResumoAdmissao(lista, email) {
	for (var i = 0; i < lista.length; i++) {
		if (String(lista[i]).toLowerCase() == String(email).toLowerCase()) {
			return true;
		}
	}

	return false;
}

function isValidEmailAdmissao(email) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}