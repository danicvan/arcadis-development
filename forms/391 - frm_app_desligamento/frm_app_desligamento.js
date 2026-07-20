$(document).ready(() => {
    if (dfAtividade == 0) {
        const isManager = validateManager(dfUser);
        if (isManager.length > 0) {
            $("#hd_matricula_gestor").val(dfUser);
            return true;
        }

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
        }
    }

    if (dfAtividade == 21) {
        const getLettersAndKeys = generateTerminationLetters(
            getLettersTermination(),
        );
        populateLettersSelect(
            getLettersAndKeys.selectedKeys,
            getLettersAndKeys.letters,
        );
    }
});

var zoomFieldMap = {
    txt_colaborador_selecionado: {
        NOME_COLABORADOR: "txt_nome_colaborador",
        CHAPA_FUNC: "txt_chapa_colaborador",
        DESCRICAO_FUNCAO: "txt_cargo_colaborador",
        DESCRICAO_SECAO: "txt_secao_colaborador",
        AREANEG: "txt_area_negocio",
        AREANEGF: "txt_subarea",
        DESCRICAO_MODALIDADE: "txt_regime_contratacao",
        DATA_ADMISSAO: "hd_admissao_colab",
    },
    ztxt_gestor: {
        hd_mat_gestor: "hd_matricula_gestor",
    },
};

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
        "dts_getDelegacoes",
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

function setSelectedZoomItem(selectedItem) {
    fillFieldsByZoom(selectedItem);
}

function fillFieldsByZoom(selectedItem) {
    if (!selectedItem || !selectedItem.inputId) return;

    var zoomName = selectedItem.inputId;
    var fieldsMap = zoomFieldMap[zoomName];

    if (!fieldsMap) return;

    for (var datasetField in fieldsMap) {
        if (!fieldsMap.hasOwnProperty(datasetField)) continue;

        var formField = fieldsMap[datasetField];
        var value = selectedItem[datasetField] || "";

        setFieldValue(formField, value);
    }
}

function setFieldValue(fieldId, value) {
    var field = document.getElementById(fieldId);

    if (!field) return;

    field.value = value || "";
}

function removedZoomItem(removedItem) {
    clearFieldsByZoom(removedItem);
}

function clearFieldsByZoom(removedItem) {
    if (!removedItem || !removedItem.inputId) return;

    var zoomName = removedItem.inputId;
    var fieldsMap = zoomFieldMap[zoomName];

    if (!fieldsMap) return;

    for (var datasetField in fieldsMap) {
        if (!fieldsMap.hasOwnProperty(datasetField)) continue;

        var formField = fieldsMap[datasetField];

        setFieldValue(formField, "");
    }
}

function validateASO() {
    var dtUltimoASO = $("#dt_ultimo_aso").val();

    if (!dtUltimoASO) {
        return;
    }

    var dataASO = new Date(dtUltimoASO);
    var hoje = new Date();

    dataASO.setDate(dataASO.getDate() + 365);

    if (dataASO < hoje) {
        $("#msg_aso_vencido").show();

        $("#span_data_vencimento_aso").html(formatDate(dataASO));
    } else {
        $("#msg_aso_vencido").hide();
    }
}

function formatDate(date) {
    var dia = String(date.getDate()).padStart(2, "0");
    var mes = String(date.getMonth() + 1).padStart(2, "0");
    var ano = date.getFullYear();

    return dia + "/" + mes + "/" + ano;
}

var CARTA_FIELDS_BY_TYPE = {
    JUSTA_CAUSA: ["div_carta_dt_desligamento"],

    AVISO_INDENIZADO: ["div_carta_dt_desligamento"],

    AVISO_TRABALHADO: [
        "div_carta_dt_desligamento",
        "div_carta_dt_inicio_aviso",
        "div_carta_dt_assinatura",
    ],

    DISPENSA_CONTRATO_DETERMINADO: [
        "div_carta_dt_desligamento",
        "div_carta_dt_fim_contrato",
    ],

    DISPENSA_EXPERIENCIA: [
        "div_carta_dt_desligamento",
        "div_carta_dt_fim_contrato",
    ],

    TERMINO_EXPERIENCIA: [
        "div_carta_dt_desligamento",
        "div_carta_prazo_contrato",
    ],

    TERMINO_PRAZO_DETERMINADO: [
        "div_carta_dt_desligamento",
        "div_carta_prazo_contrato",
    ],

    PEDIDO_DEMISSAO: ["div_carta_dt_desligamento", "div_carta_dt_assinatura"],

    ACORDO_ENTRE_PARTES: ["div_carta_dt_desligamento", "div_carta_dt_assinatura"],

    ESTAGIARIO: ["div_carta_dt_desligamento", "div_carta_dt_fim_contrato"],
};

function initCartaRescisao() {
    var combo = document.getElementById("sl_carta_rescisao");

    if (!combo) {
        return;
    }

    combo.addEventListener("change", atualizarCamposCarta);
    atualizarCamposCarta();
}

function atualizarCamposCarta() {
    var combo = document.getElementById("sl_carta_rescisao");
    var tipoCarta = combo ? combo.value : "";

    var campos = document.querySelectorAll(".campo-carta");

    for (var i = 0; i < campos.length; i++) {
        campos[i].style.display = "none";
    }

    var camposVisiveis = CARTA_FIELDS_BY_TYPE[tipoCarta] || [];

    for (var j = 0; j < camposVisiveis.length; j++) {
        var el = document.getElementById(camposVisiveis[j]);

        if (el) {
            el.style.display = "";
        }
    }
}

document.addEventListener("DOMContentLoaded", function () {
    initCartaRescisao();
});

function setAcaoDevolucao(acao) {
    document.getElementById("hd_acao_devolucao").value = acao;

    if (acao == "DEVOLVIDO") {
        document.getElementById("txt_status_verificacao_devolucao").value =
            "Equipamento devolvido";
    }

    if (acao == "NAO_DEVOLVIDO") {
        document.getElementById("txt_status_verificacao_devolucao").value =
            "Não devolveu equipamento";
    }

    if (acao == "NOTIFICAR_GESTOR") {
        document.getElementById("txt_status_verificacao_devolucao").value =
            "Gestor notificado";

        FLUIGC.toast({
            title: "Atenção: ",
            message:
                "Ao enviar a solicitação, um e-mail será enviado automaticamente ao gestor.",
            type: "info",
        });
    }
}

const TERMINATION_MAPPING = {
    iniciativa_arcadis: {
        dispensa_com_justa_causa: ["JUSTA_CAUSA"],
        default: [
            "AVISO_INDENIZADO",
            "AVISO_TRABALHADO",
            "DISPENSA_CONTRATO_DETERMINADO",
            "DISPENSA_EXPERIENCIA",
            "TERMINO_EXPERIENCIA",
            "TERMINO_PRAZO_DETERMINADO",
        ],
    },

    pedido_demissao: {
        default: ["PEDIDO_DEMISSAO"],
    },

    comum_acordo: {
        default: ["ACORDO_PARTES"],
    },

    estagio: {
        default: ["ESTAGIARIO"],
    },
};

const getLettersTermination = () => {
    return {
        ACORDO_PARTES: {
            NAME: "ACORDO ENTRE AS PARTES",
            IDBOX: "",
            PAYLOAD: {
                fileName: `CARTA DESLIGAMENTO - ACORDO ENTRE PARTES.docx`,
                templateBase64: "",
                variables: {
                    NOME_COLABORADOR: String(
                        $("#txt_colaborador_selecionado").val() || "",
                    ),
                    SECAO: String($("#txt_secao_colaborador").val() || ""),
                    DATA_ADMISSAO: String($("#hd_admissao_colab").val()),
                    DATA_DESLIGAMENTO: String(
                        formatDateBR($("#dt_previsao_desligamento").val() || ""),
                    ),
                },
            },
        },
        AVISO_INDENIZADO: {
            NAME: "AVISO INDENIZADO",
            IDBOX: "box_carta_aviso_indenizado",
            PAYLOAD: {
                fileName: `CARTA DESLIGAMENTO - AVISO INDENIZADO.docx`,
                templateBase64: "",
                variables: {
                    NOME_COLABORADOR: String(
                        $("#txt_colaborador_selecionado").val() || "",
                    ),
                    SECAO: String($("#txt_secao_colaborador").val() || ""),
                    DATA_DESLIGAMENTO: String(
                        formatDateBR($("#dt_carta_ai_desligamento").val() || ""),
                    ),
                },
            },
        },
        AVISO_TRABALHADO: {
            NAME: "AVISO TRABALHADO",
            IDBOX: "box_carta_aviso_trabalhado",
            PAYLOAD: {
                fileName: `CARTA DESLIGAMENTO - AVISO TRABALHADO.docx`,
                templateBase64: "",
                variables: {
                    NOME_COLABORADOR: String(
                        $("#txt_colaborador_selecionado").val() || "",
                    ),
                    SECAO: String($("#txt_secao_colaborador").val() || ""),
                    DATA_DESLIGAMENTO: String(
                        formatDateBR($("#dt_carta_at_desligamento").val() || ""),
                    ),
                    DATA_COMUNICACAO: formatDateBR(
                        $("#dt_carta_at_inicio_aviso").val() || "",
                    ),
                },
            },
        },
        DISPENSA_CONTRATO_DETERMINADO: {
            NAME: "DISPENSA DURANTE CONTRATO DETERMINADO",
            IDBOX: "box_carta_dispensa_contrato_determinado",
            PAYLOAD: {
                fileName: `CARTA DESLIGAMENTO - DISPENSA DURANTE CONTRATO DETERMINADO.docx`,
                templateBase64: "",
                variables: {
                    NOME_COLABORADOR: String(
                        $("#txt_colaborador_selecionado").val() || "",
                    ),
                    SECAO: String($("#txt_secao_colaborador").val() || ""),
                    DATA_DESLIGAMENTO: String(
                        formatDateBR($("#dt_carta_dcd_desligamento").val() || ""),
                    ),
                    DATA_FIM_CONTRATO: $("#dt_carta_dcd_fim_contrato").val(),
                },
            },
        },
        DISPENSA_EXPERIENCIA: {
            NAME: "DISPENSA DURANTE EXPERIÊNCIA",
            IDBOX: "box_carta_dispensa_experiencia",
            PAYLOAD: {
                fileName: `CARTA DESLIGAMENTO - DISPENSA DURANTE EXPERIÊNCIA.docx`,
                templateBase64: "",
                variables: {
                    NOME_COLABORADOR: String(
                        $("#txt_colaborador_selecionado").val() || "",
                    ),
                    SECAO: String($("#txt_secao_colaborador").val() || ""),
                    DATA_DESLIGAMENTO: String(
                        formatDateBR($("#dt_carta_de_desligamento").val() || ""),
                    ),
                    DATA_FIM_CONTRATO: $("#dt_carta_de_fim_contrato").val(),
                },
            },
        },
        TERMINO_EXPERIENCIA: {
            NAME: "TÉRMINO EXPERIÊNCIA",
            IDBOX: "box_carta_termino_experiencia",
            PAYLOAD: {
                fileName: `CARTA DESLIGAMENTO - TÉRMINO EXPERIÊNCIA.docx`,
                templateBase64: "",
                variables: {
                    NOME_COLABORADOR: String(
                        $("#txt_colaborador_selecionado").val() || "",
                    ),
                    SECAO: String($("#txt_secao_colaborador").val() || ""),
                    DATA_ADMISSAO: $("#hd_admissao_colab").val(),
                    DATA_DESLIGAMENTO: String(
                        formatDateBR($("#dt_carta_te_desligamento").val() || ""),
                    ),
                    PRAZO_CONTRATO: $("#nr_carta_te_prazo_contrato").val(),
                },
            },
        },
        TERMINO_PRAZO_DETERMINADO: {
            NAME: "TÉRMINO PRAZO DETERMINADO",
            IDBOX: "box_carta_termino_prazo_determinado",
            PAYLOAD: {
                fileName: `CARTA DESLIGAMENTO - TÉRMINO PRAZO DETERMINADO.docx`,
                templateBase64: "",
                variables: {
                    NOME_COLABORADOR: String(
                        $("#txt_colaborador_selecionado").val() || "",
                    ),
                    SECAO: String($("#txt_secao_colaborador").val() || ""),
                    DATA_ADMISSAO: $("#hd_admissao_colab").val(),
                    DATA_DESLIGAMENTO: String(
                        formatDateBR($("#dt_carta_tpd_desligamento").val() || ""),
                    ),
                    PRAZO_CONTRATO: $("#nr_carta_tpd_prazo_contrato").val(),
                },
            },
        },
    };
};

function generateTerminationLetters(LETTERS_TERMINATION) {
    const typeTermination = $("#sl_tipo_desligamento").val();
    const typeFinalTermination = $("#sl_tipo_desligamento_final").val();

    const mapping = TERMINATION_MAPPING[typeTermination];

    if (!mapping) {
        console.warn("Tipo de desligamento não mapeado.");
        return [];
    }

    let selectedKeys;

    if (mapping[typeFinalTermination]) {
        selectedKeys = mapping[typeFinalTermination];
    } else {
        selectedKeys = mapping.default || [];
    }

    const letters = selectedKeys
        .map((key) => getLettersTermination()[key])
        .filter(Boolean);

    console.log("Cartas geradas:", letters);

    return {
        letters: letters,
        selectedKeys: selectedKeys,
    };
}

const getTypeTerminationLetter = () => {
    const getLetters = generateTerminationLetters(getLettersTermination());
    return getLetters.letters;
};

function populateLettersSelect(keys, letters) {
    const $select = $("#sl_localizar_itens_carta");
    $select.empty();
    $select.append(`<option value="">Selecione</option>`);

    keys.forEach((key, index) => {
        const letter = letters[index];

        if (letter) {
            $select.append(`
                <option value="${key}">
                    ${letter.NAME}
                </option>
            `);
        }
    });
}

const selectedLetter = (letter) => {
    const clearFields = [
        "dt_carta_ai_desligamento",
        "dt_carta_at_desligamento",
        "dt_carta_at_inicio_aviso",
        "dt_carta_at_assinatura",
        "dt_carta_dcd_desligamento",
        "dt_carta_dcd_fim_contrato",
        "dt_carta_de_desligamento",
        "dt_carta_de_fim_contrato",
        "dt_carta_te_desligamento",
        "nr_carta_te_prazo_contrato",
        "dt_carta_tpd_desligamento",
        "nr_carta_tpd_prazo_contrato",
        "dt_carta_simples_desligamento",
        "dt_carta_simples_assinatura",
    ];

    clearFields.forEach((field) => $(`#${field}`).val(""));

    const hidePannels = [
        "box_carta_aviso_trabalhado",
        "box_carta_aviso_indenizado",
        "box_carta_dispensa_contrato_determinado",
        "box_carta_dispensa_experiencia",
        "box_carta_termino_experiencia",
        "box_carta_termino_prazo_determinado",
    ];

    if (letter == "") {
        hidePannels.forEach((field) => $(`#${field}`).hide());
        return;
    }

    const selectedLetter = getLettersTermination()[letter];

    if (selectedLetter) {
        const idPanelShow = selectedLetter.IDBOX;
        $(`#${idPanelShow}`).show();
        let hideOthersPanels = hidePannels.filter((panel) => panel != idPanelShow);
        hideOthersPanels.forEach((panel) => $(`#${panel}`).hide());
    }
};

function previewTerminationLetter() {
    try {
        const letter = $("#sl_localizar_itens_carta").val();

        if (letter == "" || letter == null) {
            FLUIGC.toast({
                title: "Erro ao gerar carta! ",
                message: "Selecione o tipo da carta ou contate a equipe de TI.",
                type: "danger",
            });

            return;
        }

        const getDataLetter = getLettersTermination()[letter];

        if (!getDataLetter) {
            FLUIGC.toast({
                title: "Erro ao gerar carta! ",
                message:
                    "Parâmetros para geração não encontrados! Contate a equipe de TI.",
                type: "danger",
            });
            return;
        }

        const getLetterDoc = getLetterDocument(getDataLetter.NAME);

        if (getLetterDoc.length == 0 || getLetterDoc[0].status == "sem_carta") {
            FLUIGC.toast({
                title: "Erro ao gerar carta! ",
                message:
                    "Carta não encontrada no Fluig, inclua na pasta de RH e Templates para busca correta ou contate a equipe de TI.",
                type: "danger",
            });
            return;
        }

        const templateDocumentId = getLetterDoc[0].documentId;
        document.getElementById("txt_template_document_id").value =
            templateDocumentId;

        const templateBase64 = getTemplateBase64FromGed(templateDocumentId);

        const payload = getDataLetter.PAYLOAD;
        payload.templateBase64 = templateBase64;
        console.log("Payload:", payload);
        console.log("Tamanho base64:", payload.templateBase64.length);

        fetch(
            "https://arcadislogos187305.fluig.cloudtotvs.com.br/fluig-integrator/word-base64/generate",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            },
        )
            .then(function (response) {
                return response.text().then(function (text) {
                    console.log("Status:", response.status);
                    console.log("Resposta:", text);

                    if (!response.ok) {
                        throw text;
                    }

                    return JSON.parse(text);
                });
            })
            .then(function (data) {
                openGeneratedDocx(data);
            })
            .catch(function (error) {
                console.error("Erro ao gerar prévia:", error);

                FLUIGC.toast({
                    title: "Erro: ",
                    message: "Não foi possível gerar a prévia da carta.",
                    type: "danger",
                });
            });
    } catch (error) {
        console.error("Erro ao buscar template:", error);
    }
}

const getLetterDocument = (nameDoc) => {
    const ctsLetter = [
        DatasetFactory.createConstraint(
            "searchValue",
            nameDoc,
            nameDoc,
            ConstraintType.MUST,
        ),
    ];
    const letter = DatasetFactory.getDataset(
        "dts_getTerminationLetter",
        null,
        ctsLetter,
        null,
    ).values;
    return letter;
};

function getTemplateBase64FromGed(documentId) {
    var c1 = DatasetFactory.createConstraint(
        "documentId",
        documentId,
        documentId,
        ConstraintType.MUST,
    );

    var ds = DatasetFactory.getDataset(
        "ds_get_ged_file_base64",
        null,
        [c1],
        null,
    );

    console.log("Dataset template:", ds);

    if (!ds || !ds.values || ds.values.length == 0) {
        throw "Dataset não retornou dados.";
    }

    return ds.values[0].base64 || "";
}

function openGeneratedDocx(response) {
    var byteCharacters = atob(response.base64);

    var byteNumbers = [];

    for (var i = 0; i < byteCharacters.length; i++) {
        byteNumbers.push(byteCharacters.charCodeAt(i));
    }

    var byteArray = new Uint8Array(byteNumbers);

    var blob = new Blob([byteArray], {
        type: response.mimeType,
    });

    var url = window.URL.createObjectURL(blob);

    var link = document.createElement("a");

    link.href = url;

    link.download = response.fileName || "documento.docx";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(function () {
        window.URL.revokeObjectURL(url);
    }, 10000);
}

function formatDateBR(value) {
    if (!value) return "";

    var parts = String(value).split("-");

    if (parts.length == 3) {
        return parts[2] + "/" + parts[1] + "/" + parts[0];
    }

    return value;
}

function refreshTerminationCombos() {
    var tipo = document.getElementById("sl_tipo_desligamento_final").value;

    filterSelectByTipo("sl_tipo_aviso_previo", tipo);
    filterSelectByTipo("sl_motivo_desligamento", tipo);
}

function filterSelectByTipo(selectId, tipo) {
    var select = document.getElementById(selectId);

    if (!select) {
        return;
    }

    var options = select.getElementsByTagName("option");

    select.value = "";

    for (var i = 0; i < options.length; i++) {
        var option = options[i];

        if (option.value == "") {
            option.style.display = "";
            option.disabled = false;
            continue;
        }

        if (option.getAttribute("data-tipo") == tipo) {
            option.style.display = "";
            option.disabled = false;
        } else {
            option.style.display = "none";
            option.disabled = true;
        }
    }
}

function initTerminationCombos() {
    refreshTerminationCombos();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTerminationCombos);
} else {
    initTerminationCombos();
}

function showReturnDeadlineModal() {
    setTimeout(function () {
        FLUIGC.modal({
            title: "Prazo de Devolução",
            content:
                '<div style="font-size:16px; line-height:1.6;">' +
                "<p>" +
                "O colaborador desligado possui o prazo de " +
                "<strong>48 horas</strong> " +
                "para devolver os equipamentos na localidade mais próxima." +
                "</p>" +
                "</div>",

            id: "modal-prazo-devolucao",

            size: "full",

            actions: [
                {
                    label: "Estou ciente",
                    autoClose: true,
                },
            ],
        });
    }, 3000);
}

document.addEventListener("DOMContentLoaded", function () {
    showReturnDeadlineModal();
});

function getFieldValue(fieldId) {
    var field = document.getElementById(fieldId);

    if (!field) {
        return "";
    }

    return field.value || "";
}

function formatDateBR(dateValue) {
    if (!dateValue) {
        return "";
    }

    var parts = dateValue.split("-");

    if (parts.length !== 3) {
        return dateValue;
    }

    return parts[2] + "/" + parts[1] + "/" + parts[0];
}

function previewAsoForm() {
    var html = buildAsoFormHtml();

    var modalContent = "";
    modalContent +=
        "<div style='max-height:85vh; overflow:auto; background:#f5f5f5; padding:25px;'>";
    modalContent += html;
    modalContent += "</div>";

    FLUIGC.modal({
        title: "Formulário de Agendamento ASO",
        content: modalContent,
        id: "modal_preview_aso",
        size: "large",
        actions: [
            {
                label: "Fechar",
                autoClose: true,
            },
        ],
    });
}

function buildAsoFormHtml() {
    var nomeColaborador = getFieldValue("txt_nome_colaborador");
    var cargoColaborador = getFieldValue("txt_cargo_colaborador");
    var cidadeExame = getFieldValue("txt_cidade_exame");
    var dataPreferencia = formatDateBR(getFieldValue("dt_preferencia_exame"));
    var centroCusto = getFieldValue("txt_centro_custo_aso");
    var rac = getFieldValue("txt_exame_rac");
    var gestor = getFieldValue("txt_gestor");
    var emailGestor = getFieldValue("txt_dados_email_solicit");
    var observacoes = getFieldValue("txta_obs_aso");

    var html = "";

    html +=
        "<div style='" +
        "width:100%;" +
        "max-width:820px;" +
        "margin:0 auto;" +
        "padding:22px 26px;" +
        "background:#fff;" +
        "font-family:Arial,sans-serif;" +
        "font-size:10.5pt;" +
        "line-height:1.45;" +
        "color:#333;" +
        "box-sizing:border-box;" +
        "border:1px solid #ddd;" +
        "box-shadow:0 2px 8px rgba(0,0,0,0.08);" +
        "'>";

    html += "<table style='width:100%;'>";
    html += "   <tr>";
    html +=
        "       <td style='border-bottom:5px solid #E4610F; text-align:right; padding-bottom:5px;'>";
    html +=
        "           <img src='img/logo_arcadis.png' width='40' height='40' border='0' />";
    html += "       </td>";
    html += "   </tr>";
    html += "</table>";

    html += "<p style='color:#E4610F; margin-top:10px;'>";
    html +=
        "   <b>Solicitação de Agendamento de ASO <br>(Atestado Saúde Ocupacional)</b>";
    html += "</p>";

    html += createAsoSectionTitle("Tipo de Exame:");
    html += "<table style='width:95%; margin-left:20px;'>";
    html += "   <tr>";
    html += "       <td><input type='checkbox' disabled /> Admissão</td>";
    html +=
        "       <td><input type='checkbox' disabled /> Mudança de Função</td>";
    html += "   </tr>";
    html += "   <tr>";
    html += "       <td><input type='checkbox' disabled /> Periódico</td>";
    html +=
        "       <td><input type='checkbox' disabled /> Retorno ao trabalho</td>";
    html += "   </tr>";
    html += "   <tr>";
    html +=
        "       <td><input type='checkbox' disabled /> Periódico Complementar</td>";
    html +=
        "       <td><input type='checkbox' checked disabled /> Demissional <span style='color:#E4610F; font-weight:bold'>*</span></td>";
    html += "   </tr>";
    html += "</table>";

    html += createAsoSectionTitle("Dados Colaborador:");
    html += "<table style='width:95%; margin-left:20px;'>";
    html += createAsoRow("Nome Completo:", nomeColaborador);
    html += createAsoRow("Função Cargo:", cargoColaborador);
    html += createAsoRow("Data de nascimento:", "");
    html += createAsoRow("RG:", "");
    html += createAsoRow("CPF:", "");
    html += createAsoRow(
        'Telefone <span style="color:#E4610F">(***)</span>:',
        "",
    );
    html += createAsoRow('Email <span style="color:#E4610F">(***)</span>:', "");
    html += createAsoRow("Cidade para realização do exame:", cidadeExame);
    html += createAsoRow("Data de preferência:", dataPreferencia);
    html += "</table>";

    html += createAsoSectionTitle("Dados do Projeto / Escritório:");
    html += "<table style='width:95%; margin-left:20px;'>";
    html += createAsoRow("Nome do Projeto/Escritório:", "");
    html += createAsoRow("Número do Centro de Custo:", centroCusto);
    html += createAsoRow(
        'Número do RAC <span style="color:#E4610F">(**)</span>:',
        rac,
    );
    html += createAsoRow(
        'Tipo da RAC <span style="color:#E4610F">(**)</span>:',
        rac ? "Demissional" : "",
    );
    html += createAsoRow("Nome do gestor do projeto/área:", gestor);
    html += createAsoRow("Telefone:", "");
    html += createAsoRow("E-mail:", emailGestor);
    html += "</table>";

    html += createAsoSectionTitle("Categoria Esocial");
    html += "<table style='margin-left:20px; width:95%;'>";
    html +=
        "   <tr><td><input type='checkbox' checked disabled /> 101 - Empregado-Geral, inclusive o empregado público da administração direta ou indireta contratado pela CLT</td></tr>";
    html +=
        "   <tr><td><input type='checkbox' disabled /> 103 - Empregado - Aprendiz</td></tr>";
    html +=
        "   <tr><td><input type='checkbox' disabled /> 901 - Estagiário</td></tr>";
    html += "</table>";

    html += createAsoSectionTitle("Observações");
    html += "<table style='margin-left:20px; width:95%;'>";
    html += "   <tr><td>" + escapeHtml(observacoes) + "</td></tr>";
    html += "</table>";

    html +=
        "" +
        "<div style='" +
        "margin-top:22px;" +
        "padding-top:14px;" +
        "border-top:1px solid #D9D9D9;" +
        "font-size:8.5pt;" +
        "line-height:1.7;" +
        "color:#E4610F;" +
        "'>";

    html +=
        "" +
        "<div style='margin-bottom:10px;'>" +
        "   <strong>(*)</strong> " +
        "   Para exame <strong>admissional</strong>, encaminhar o formulário para " +
        "   <strong>admissao@arcadis.com</strong>.<br>" +
        "   Para os demais tipos de exames, encaminhar para " +
        "   <strong>aso@arcadis.com</strong>." +
        "</div>";

    html +=
        "" +
        "<div style='margin-bottom:10px;'>" +
        "   <strong>(**)</strong> " +
        "   Informação aplicável exclusivamente para o cliente " +
        "   <strong>VALE</strong>." +
        "</div>";

    html +=
        "" +
        "<div style='margin-bottom:10px;'>" +
        "   <strong>(***)</strong> " +
        "   Para exame <strong>demissional</strong>, informar telefone e e-mail " +
        "   particular do colaborador." +
        "</div>";

    html += "</div>";

    html += "<table style='width:95%; margin-top:20px;'>";
    html += "   <tr>";
    html += "       <td style='width:50%;'>COR-SSO-FM-032_Rev. 4</td>";
    html +=
        "       <td style='width:50%; text-align:right;'>Data de atualização: 14/06/2023</td>";
    html += "   </tr>";
    html += "</table>";

    html += "</div>";

    return html;
}

function createAsoSectionTitle(title) {
    return (
        "" +
        "<div style='" +
        "margin-top:16px;" +
        "margin-bottom:8px;" +
        "background-color:#E6E6E6;" +
        "border-left:4px solid #E4610F;" +
        "padding:7px 10px;" +
        "font-weight:bold;" +
        "font-size:11pt;" +
        "'>" +
        title +
        "</div>"
    );
}

function createAsoRow(label, value) {
    var html = "";

    html += "<tr>";
    html +=
        "   <td style='width:38%; padding:2px 10px 2px 0; color:#555; vertical-align:top;'>";
    html += label;
    html += "   </td>";
    html +=
        "   <td style='width:62%; padding:2px 0 2px 10px; font-weight:bold; color:#444; vertical-align:top;'>";
    html += escapeHtml(value);
    html += "   </td>";
    html += "</tr>";

    return html;
}

function escapeHtml(value) {
    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

var ACTIVITY_LOCK_CONFIG = {
    5: ["RESCISAO"],
    9: ["ACERVO"],
    11: ["FINANCEIRO"],
    13: ["TELEFONIA"],
    15: ["FORMULARIO_RESCISAO", "ASO", "DEVOLUCAO_TI"],
    21: ["CARTA"],
    33: ["VERIFICACAO_DEVOLUCOES"],
    41: ["ADMINISTRATIVO"],
    43: ["TI"],
    55: ["VERIFICACAO_DEVOLUCOES"],

    // Fim / erro: tudo bloqueado
    27: [],
    29: [],
};

var FIELD_GROUPS_LOCK = {
    FORMULARIO_RESCISAO: [
        "dt_notificacao_dispensa",
        "sl_tipo_desligamento_final",
        "sl_tipo_aviso_previo",
        "sl_motivo_desligamento",
        "txta_informacoes_adicionais",
        "txt_centro_custo_apropriacao",
        "rd_recontratacao_futura",
        "txta_justificativa_recontratacao",
    ],

    ASO: [
        "dt_preferencia_exame",
        "txt_cidade_exame",
        "txt_centro_custo_aso",
        "txt_exame_rac",
        "txt_email_copia_aso",
        "txta_obs_aso",
    ],

    DEVOLUCAO_TI: ["chk_ciente_prazo_devolucao"],

    RESCISAO: [
        "rd_estab_acidente",
        "rd_estab_doenca",
        "rd_estab_maternidade",
        "rd_estab_comissao",
        "rd_estab_pre_aposentadoria",
        "rd_ferias_programadas",
        "txta_obs_estabilidades",
        "txta_obs_ferias_programadas",
        "dt_primeiro_vencimento_contrato",
        "dt_segundo_vencimento_contrato",
    ],

    ACERVO: [
        "rd_responsabilidade_tecnica",
        "rd_art_ativa",
        "rd_cat_devolver",
        "txta_obs_acervo_tecnico",
    ],

    TELEFONIA: ["rd_celular", "rd_chip", "rd_carregador", "txta_obs_telefonia"],

    ADMINISTRATIVO: [
        "rd_cadeira",
        "rd_monitor",
        "rd_kit_ergonomico",
        "rd_teclado_mouse",
        "txta_obs_administrativo",
    ],

    FINANCEIRO: [
        "rd_possui_cartao_corporativo",
        "rd_possui_pendencia_cartao",
        "rd_possui_pendencia_adiantamento",
        "txta_obs_financeiro",
    ],

    TI: [
        "rd_possui_equipamento_ti",
        "txt_modelo_equipamento",
        "txt_service_tag",
        "txta_obs_ti",
    ],

    CARTA: [
        "sl_localizar_itens_carta",
        "dt_carta_ai_desligamento",
        "dt_carta_at_desligamento",
        "dt_carta_at_inicio_aviso",
        "dt_carta_at_assinatura",
        "dt_carta_dcd_desligamento",
        "dt_carta_dcd_fim_contrato",
        "dt_carta_de_desligamento",
        "dt_carta_de_fim_contrato",
        "dt_carta_te_desligamento",
        "nr_carta_te_prazo_contrato",
        "dt_carta_tpd_desligamento",
        "nr_carta_tpd_prazo_contrato",
        "dt_carta_simples_desligamento",
        "dt_carta_simples_assinatura",
    ],

    VERIFICACAO_DEVOLUCOES: ["hd_acao_devolucao"],
};

$(document).ready(function () {
    setTimeout(function () {
        applyFrontActivityLock();
    }, 700);
});

var FREE_ACTIVITIES = ["0", "1", "4"];

var LOCK_ACTIVITIES = [
    "5",
    "9",
    "11",
    "13",
    "15",
    "21",
    "33",
    "41",
    "43",
    "55",
    "27",
    "29",
];

function applyFrontActivityLock() {
    var activity = String(window.dfAtividade || "");

    if (!arrayContainsFront(LOCK_ACTIVITIES, activity)) {
        return;
    }

    injectLockStyle();

    var editableGroups = ACTIVITY_LOCK_CONFIG[activity] || [];
    var editableFields = getEditableFieldsByGroups(editableGroups);
    var allFields = getAllLockConfiguredFields();

    for (var i = 0; i < allFields.length; i++) {
        var fieldName = allFields[i];

        if (!arrayContainsFront(editableFields, fieldName)) {
            lockFieldFront(fieldName);
        }
    }

    lockReadonlyDefaultFields();
    lockButtonsByActivity(activity);
}

function lockFieldFront(fieldName) {
    var $fields = $("[name='" + fieldName + "'], #" + fieldName);

    if (!$fields.length) {
        return;
    }

    $fields.each(function () {
        var $field = $(this);
        var tagName = String(this.tagName || "").toLowerCase();
        var type = String($field.attr("type") || "").toLowerCase();

        $field.attr("data-front-locked", "true");
        $field.addClass("field-front-locked");

        if (tagName == "select") {
            lockSelect($field);
            return;
        }

        if (type == "radio" || type == "checkbox") {
            lockCheckRadio($field);
            return;
        }

        if (type == "zoom") {
            lockZoom($field);
            return;
        }

        $field.attr("readonly", true);
    });
}

function lockSelect($field) {
    $field.attr("data-locked-value", $field.val());

    $field.on("mousedown.frontLock keydown.frontLock", function (e) {
        e.preventDefault();
        return false;
    });

    $field.on("change.frontLock", function () {
        $(this).val($(this).attr("data-locked-value"));
    });
}

function lockCheckRadio($field) {
    $field.on(
        "click.frontLock keydown.frontLock mousedown.frontLock",
        function (e) {
            e.preventDefault();
            return false;
        },
    );
}

function lockZoom($field) {
    $field.attr("readonly", true);

    var id = $field.attr("id");

    if (id) {
        $("#" + id).addClass("field-front-locked");

        $("#" + id)
            .closest(".form-group")
            .find("input, button, span, div")
            .addClass("field-front-locked");
    }

    $field.on(
        "keydown.frontLock mousedown.frontLock click.frontLock",
        function (e) {
            e.preventDefault();
            return false;
        },
    );
}

function lockReadonlyDefaultFields() {
    var fields = [
        "txt_nome_colaborador",
        "txt_chapa_colaborador",
        "txt_email_colaborador",
        "txt_cargo_colaborador",
        "txt_secao_colaborador",
        "txt_area_negocio",
        "txt_subarea",
        "txt_regime_contratacao",
        "txt_gestor",
        "dt_ultimo_aso",
        "txt_dados_nome_solicit",
        "txt_dados_email_solicit",
        "txta_msg_estabilidade",
        "dt_fim_estabilidade",
        "txt_nome_carta_rescisao",
        "txt_status_verificacao_devolucao",
        "dt_ultima_notificacao_gestor",
    ];

    for (var i = 0; i < fields.length; i++) {
        lockFieldFront(fields[i]);
    }
}

function lockButtonsByActivity(activity) {
    if (activity != "21") {
        lockButtonFront("btn_preview_carta_rescisao");
    }

    if (activity != "15") {
        lockButtonByText("Ver Formulário");
    }

    if (activity != "33" && activity != "55") {
        lockButtonByText("Equipamento Devolvido");
        lockButtonByText("Não Devolveu Equipamento");
        lockButtonByText("Notificar Gestor");
    }
}

function lockButtonFront(buttonId) {
    var $button = $("#" + buttonId);

    if (!$button.length) {
        return;
    }

    $button.addClass("field-front-locked");
    $button.on("click.frontLock", function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return false;
    });
}

function lockButtonByText(text) {
    $("button").each(function () {
        var buttonText = $.trim($(this).text());

        if (buttonText.indexOf(text) >= 0) {
            $(this).addClass("field-front-locked");
            $(this).on("click.frontLock", function (e) {
                e.preventDefault();
                e.stopImmediatePropagation();
                return false;
            });
        }
    });
}

function getEditableFieldsByGroups(groups) {
    var fields = [];

    for (var i = 0; i < groups.length; i++) {
        var groupName = groups[i];
        var groupFields = FIELD_GROUPS_LOCK[groupName] || [];

        for (var j = 0; j < groupFields.length; j++) {
            addUniqueFront(fields, groupFields[j]);
        }
    }

    return fields;
}

function getAllLockConfiguredFields() {
    var fields = [];

    for (var groupName in FIELD_GROUPS_LOCK) {
        if (FIELD_GROUPS_LOCK.hasOwnProperty(groupName)) {
            var groupFields = FIELD_GROUPS_LOCK[groupName];

            for (var i = 0; i < groupFields.length; i++) {
                addUniqueFront(fields, groupFields[i]);
            }
        }
    }

    return fields;
}

function addUniqueFront(array, value) {
    if (!arrayContainsFront(array, value)) {
        array.push(value);
    }
}

function arrayContainsFront(array, value) {
    for (var i = 0; i < array.length; i++) {
        if (array[i] == value) {
            return true;
        }
    }

    return false;
}

function injectLockStyle() {
    if ($("#frontLockStyle").length) {
        return;
    }

    $("head").append(
        "<style id='frontLockStyle'>" +
        ".field-front-locked {" +
        "background-color: #f5f5f5 !important;" +
        "color: #555 !important;" +
        "cursor: not-allowed !important;" +
        "}" +
        "select.field-front-locked, input[type='radio'].field-front-locked, input[type='checkbox'].field-front-locked {" +
        "pointer-events: none !important;" +
        "}" +
        "button.field-front-locked {" +
        "opacity: 0.55 !important;" +
        "cursor: not-allowed !important;" +
        "}" +
        "</style>",
    );
}