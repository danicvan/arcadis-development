function validateForm(form) {
	var atividade = getValue("WKNumState");

	if (String(atividade) == "48") {
		var decisao = String(form.getValue("hd_decisao_aceite_carta") || "").trim();
		var obs = String(form.getValue("txta_obs_aceite_carta") || "").trim();

		if (decisao == "") {
			throw "Selecione uma ação na etapa Aceite Carta Proposta: Voltar para Processo Seletivo, Candidato Recusou a Proposta ou Enviar Documentos.";
		}

		if ((decisao == "voltar_ps" || decisao == "recusou_proposta") && obs == "") {
			throw "Informe as observações para justificar esta ação na etapa Aceite Carta Proposta.";
		}
	}
}