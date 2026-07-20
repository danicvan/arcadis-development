function beforeStateEntry(sequenceId) {
    log.info("[ABERTURA_VAGAS] beforeStateEntry - sequenceId: " + sequenceId);

    try {
        if (String(sequenceId) == "48") {
            hAPI.setCardValue("hd_decisao_aceite_carta", "");
        }

        var cargo = hAPI.getCardValue("ztxt_cargo_prop");

        cargo = normalizarTexto(cargo);

        var vaiDiretoria =
            cargo.indexOf("DIRETORIA") == 0 ||
            cargo.indexOf("GERENTE") == 0;

        var caminho = ''

        if (vaiDiretoria) {
            caminho = 'diretoria'
        } else {
            caminho = 'gestao_pessoas'
        }
        hAPI.setCardValue("hd_tipo_aprovacao_cargo", caminho);

        log.info("[ABERTURA_VAGAS] Cargo proposto normalizado: " + cargo);
        log.info("[ABERTURA_VAGAS] hd_tipo_aprovacao_cargo: " + (caminho));
    } catch (error) {
        log.info(error.toString())
    }

}

function normalizarTexto(valor) {
    valor = valor || "";
    valor = String(valor).trim().toUpperCase();

    valor = valor
        .replace(/[ÁÀÂÃÄ]/g, "A")
        .replace(/[ÉÈÊË]/g, "E")
        .replace(/[ÍÌÎÏ]/g, "I")
        .replace(/[ÓÒÔÕÖ]/g, "O")
        .replace(/[ÚÙÛÜ]/g, "U")
        .replace(/[Ç]/g, "C");

    return valor;
}