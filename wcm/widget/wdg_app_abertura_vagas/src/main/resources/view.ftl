<div id="wdg_app_abertura_vagas_${instanceId}" class="super-widget wcm-widget-class wdg-app-abertura-vagas"
    data-params="wdg_app_abertura_vagas.instance({})">
    <div class="fluig-style-guide">
        <form id="frm_wdg_avagas_${instanceId}" name="frm_wdg_avagas" role="form">
            <!-- Hiddens -->
            <input id="hd_mat_gestor" name="hd_mat_gestor" type="hidden" />
            <input id="hd_email_gestor" name="hd_email_gestor" type="hidden" />
            <input id="hd_cod_ccusto" name="hd_cod_ccusto" type="hidden" />
            <input id="hd_cod_secao" name="hd_cod_secao" type="hidden" />
            <input id="hd_cod_cargo" name="hd_cod_cargo" type="hidden" />
            <input id="hd_status_vaga" name="hd_status_vaga" type="hidden" />
            <input id="hd_payload_vaga" name="hd_payload_vaga" type="hidden" />
            <div class="row page-header">
                <div class="col-md-12 divTitulo">
                    <h1 class="titulo">Solicitação de Abertura de Vagas e Processo Seletivo</h1>
                    <img alt="Logo Arcadis" class="logo" src="/wdg_app_abertura_vagas/resources/images/logo_arcadis.png" />
                </div>
            </div>
            <div class="panel-group" id="painelWidgetControle_${instanceId}">
                <div class="panel-heading">
                    <h4 class="panel-title"><i class="flaticon flaticon-settings icon-md"></i><a data-toggle="collapse"
                            href="#divWidgetControle_${instanceId}">Controle da Solicitação</a></h4>
                </div>
                <div class="panel-collapse collapse in" id="divWidgetControle_${instanceId}">
                    <div class="panel-body">
                                                <div class="row">
                            <div class="form-group col-md-3">
                                <label for="wdg_num_processo_${instanceId}">Nº Solicitação</label>
                                <input class="form-control" id="wdg_num_processo_${instanceId}" placeholder="Ex.: 12345"
                                    type="text" />
                            </div>

                            <div class="form-group col-md-2 fs-display-none">
                                <label for="wdg_document_id_${instanceId}">DocumentId do Card</label>
                                <input class="form-control" id="wdg_document_id_${instanceId}" type="text" readonly />
                            </div>

                            <div class="form-group col-md-2 fs-display-none">
                                <label for="wdg_atividade_${instanceId}">Atividade</label>
                                <input class="form-control" id="wdg_atividade_${instanceId}" readonly="" type="text" />
                            </div>

                            <div class="form-group col-md-9 wdg-btn-bar">
                                <label>&nbsp;</label>

                                <div class="row">
                                    <div class="col-md-4">
                                        <button 
                                            id="btn_carregar_${instanceId}" 
                                            class="btn btn-primary btn-block" 
                                            data-carregar 
                                            type="button">
                                            Carregar
                                        </button>
                                    </div>

                                    <div class="col-md-4">
                                        <button 
                                            id="btn_salvar_${instanceId}" 
                                            class="btn btn-default btn-block" 
                                            data-salvar 
                                            type="button">
                                            Salvar Rascunho
                                        </button>
                                    </div>

                                    <div class="col-md-4">
                                        <button 
                                            id="btn_salvar_enviar_${instanceId}" 
                                            class="btn btn-success btn-block" 
                                            data-salvar-enviar 
                                            type="button">
                                            Salvar e Enviar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div id="wdg_etapa_workflow_controle_${instanceId}" class="alert alert-info">
                            Informe ou carregue uma solicitação para visualizar a etapa atual.
                        </div>

                        <div class="alert alert-info wdg-msg fs-display-none" id="wdg_msg_${instanceId}">
                            Informe a solicitação ou o documentId do card e clique em carregar.
                        </div>

                        <div id="wdg_atalhos_bar_${instanceId}" class="wdg-atalhos-bar fs-display-none">
                            <div class="wdg-atalhos-header">
                                <strong>Atalhos por perfil</strong>
                                <button type="button" id="btn_atalho_voltar_${instanceId}" class="btn btn-link btn-sm fs-display-none">
                                    Ver solicitação completa
                                </button>
                            </div>
                            <div id="wdg_atalhos_itens_${instanceId}" class="wdg-atalhos-itens"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Acompanhamento da Solicitação -->
            <div class="panel-group" id="painelAcompanhamento_${instanceId}">
                <div class="panel-heading">
                    <h4 class="panel-title">
                        <i class="flaticon flaticon-timer icon-md"></i>
                        <a data-toggle="collapse" href="#divAcompanhamento_${instanceId}">
                            Acompanhamento da Solicitação
                        </a>
                    </h4>
                </div>

                <div class="panel-collapse collapse in" id="divAcompanhamento_${instanceId}">
                    <div class="panel-body">

                        <div id="row_etapa_workflow_${instanceId}" class="row">
                            <div class="col-md-9">
                                <div id="wdg_etapa_workflow_${instanceId}" class="wdg-workflow-current">
                                    Informe ou carregue uma solicitação para visualizar a etapa atual.
                                </div>
                            </div>
                        </div>

                        <div class="row">
                            <div class="text-right fs-display-none">
                                <button
                                    id="btn_atualizar_historico_${instanceId}"
                                    class="btn btn-default btn-sm"
                                    type="button">
                                    <i class="flaticon flaticon-refresh icon-sm"></i>
                                    Atualizar histórico
                                </button>
                            </div>
                        </div>

                        <div id="wdg_workflow_timeline_${instanceId}" class="wdg-workflow-timeline">
                            <div class="wdg-timeline-empty">
                                A timeline será exibida após carregar uma solicitação.
                            </div>
                        </div>

                        <div class="wdg-history-header">
                            <button
                                id="btn_toggle_historico_${instanceId}"
                                class="btn btn-link btn-sm"
                                type="button">
                                Ver histórico detalhado
                            </button>
                        </div>

                        <div id="wdg_workflow_history_${instanceId}" class="wdg-workflow-history fs-display-none">
                            <div class="alert alert-info">
                                Histórico ainda não carregado.
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <!-- Dados Gerais -->
            <div class="panel-group" id="painelDadosGerais">
                <div class="panel-heading">
                    <h4 class="panel-title">
                        <i class="flaticon flaticon-info icon-md"></i>
                        <a data-parent="#accordion" data-toggle="collapse" href="#divDadosGerais">Nova Solicitação -
                            Dados Gerais</a>
                    </h4>
                </div>
                <div class="panel-collapse collapse in" id="divDadosGerais">
                    <div class="panel-body">
                        <div class="row">
                            <div class="form-group col-md-4">
                                <label for="txt_solicitante">Solicitante</label>
                                <input class="form-control" id="txt_solicitante" name="txt_solicitante" readonly=""
                                    type="text" />
                            </div>
                            <div class="form-group col-md-4">
                                <label for="ztxt_centro_custo">Centro de Custo</label>
                                <input class="form-control"
                                    data-zoom="{'displayKey':'DESCRICAO','datasetId':'dts_centro_custo','fields':[{'field':'CODIGO','label':'Código'},{'field':'DESCRICAO','label':'Centro de Custo'}]}"
                                    id="ztxt_centro_custo" name="ztxt_centro_custo" type="zoom" />
                            </div>
                            <div class="form-group col-md-4">
                                <label>Informações do Projeto</label>
                                <div class="radio">
                                    <label><input id="rd_proj_direto" name="rd_info_projeto" type="radio"
                                            value="direto" /> Direto/Billable</label>
                                    <label><input id="rd_proj_indireto" name="rd_info_projeto" type="radio"
                                            value="indireto" /> Indireto/No Billable</label>
                                </div>
                                <input class="form-control" id="txt_projeto_alocacao" name="txt_projeto_alocacao"
                                    placeholder="Informe o projeto onde o colaborador será alocado" type="text">
                                </input>
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4">
                                <label for="sl_divisao">Divisão</label>
                                <select class="form-control" id="sl_divisao" name="sl_divisao">
                                    <option value="">Selecione</option>
                                </select>
                            </div>
                            <div class="form-group col-md-4">
                                <label for="sl_bul1">BUL1</label>
                                <select class="form-control" id="sl_bul1" name="sl_bul1">
                                    <option value="">Selecione</option>
                                </select>
                            </div>
                            <div class="form-group col-md-4">
                                <label for="sl_bul2">BUL2</label>
                                <select class="form-control" id="sl_bul2" name="sl_bul2">
                                    <option value="">Selecione</option>
                                </select>
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4">
                                <label for="txt_resp_aprov_bul2">Responsável pela Aprovação (BUL2)</label>
                                <input class="form-control" id="txt_resp_aprov_bul2" name="txt_resp_aprov_bul2"
                                    readonly="" type="text">
                                </input>
                            </div>
                            <div class="form-group col-md-4">
                                <label for="ztxt_secao">Seção</label>
                                <input class="form-control"
                                    data-zoom="{'displayKey':'DESCRICAO','datasetId':'dts_secao','fields':[{'field':'CODIGO','label':'Código'},{'field':'DESCRICAO','label':'Seção'}]}"
                                    id="ztxt_secao" name="ztxt_secao" type="zoom" />
                            </div>
                            <div class="form-group col-md-4">
                                <label for="txt_endereco">Endereço</label>
                                <input class="form-control" id="txt_endereco" name="txt_endereco" type="text" />
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="txt_complemento">Complemento</label><input
                                    class="form-control" id="txt_complemento" name="txt_complemento" type="text" />
                            </div>
                            <div class="form-group col-md-4"><label for="txt_bairro">Bairro</label><input
                                    class="form-control" id="txt_bairro" name="txt_bairro" type="text" /></div>
                            <div class="form-group col-md-4"><label for="txt_cidade">Cidade</label><input
                                    class="form-control" id="txt_cidade" name="txt_cidade" type="text" /></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="txt_estado">Estado</label><input
                                    class="form-control" id="txt_estado" name="txt_estado" type="text" /></div>
                            <div class="form-group col-md-4"><label for="txt_cep">CEP</label><input class="form-control"
                                    id="txt_cep" name="txt_cep" type="text" /></div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Dados da Vaga -->
            <div class="panel-group" id="painelDadosVaga">
                <div class="panel-heading">
                    <h4 class="panel-title"><i class="flaticon flaticon-assignment-ind icon-md"></i><a
                            data-parent="#accordion" data-toggle="collapse" href="#divDadosVaga">Nova Solicitação -
                            Dados da Vaga</a></h4>
                </div>
                <div class="panel-collapse collapse in" id="divDadosVaga">
                    <div class="panel-body">
                        <div class="row">
                            <div class="form-group col-md-4"><label for="sl_exame_rac">Exame RAC</label><select
                                    class="form-control" id="sl_exame_rac" name="sl_exame_rac">
                                    <option value="">Selecione</option>
                                </select></div>
                            <div class="form-group col-md-4"><label>Tipo de Local de Trabalho</label>
                                <div class="radio"><label><input id="rd_local_esc" name="rd_local_trab" type="radio"
                                            value="escritorio" /> Escritório</label><label><input id="rd_local_campo"
                                            name="rd_local_trab" type="radio" value="campo" />
                                        Campo</label><label><input id="rd_local_ambos" name="rd_local_trab" type="radio"
                                            value="ambos" /> Campo e Escritório</label></div>
                            </div>
                            <div class="form-group col-md-4"><label for="ztxt_cargo_prop">Cargo Proposto</label><input
                                    class="form-control"
                                    data-zoom="{'displayKey':'DESCRICAO','datasetId':'dts_cargos','fields':[{'field':'CODIGO','label':'Código'},{'field':'DESCRICAO','label':'Cargo'}]}"
                                    id="ztxt_cargo_prop" name="ztxt_cargo_prop" type="zoom" /></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label>Será um(a) condutor(a) de veículo pela
                                    Arcadis?</label>
                                <div class="radio"><label><input id="rd_condutor_sim" name="rd_condutor" type="radio"
                                            value="sim" /> Sim</label><label><input id="rd_condutor_nao"
                                            name="rd_condutor" type="radio" value="nao" /> Não</label></div>
                            </div>
                            <div class="form-group col-md-4"><label for="txt_salario_prop">Salário
                                    Proposto</label><input class="form-control" id="txt_salario_prop"
                                    name="txt_salario_prop" type="text" /></div>
                            <div class="form-group col-md-4"><label for="sl_adicional">Adicional</label><select
                                    class="form-control" id="sl_adicional" name="sl_adicional">
                                    <option value="nenhum">Nenhum</option>
                                    <option value="periculosidade">Periculosidade</option>
                                    <option value="insalubridade">Insalubridade</option>
                                    <option value="outros">Outros</option>
                                </select></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label>Regime de Contratação</label>
                                <div class="radio"><label><input id="rd_reg_clt" name="rd_regime_contrat" type="radio"
                                            value="clt" /> CLT</label><label><input id="rd_reg_aprendiz"
                                            name="rd_regime_contrat" type="radio" value="aprendiz" /> Jovem
                                        Aprendiz</label><label><input id="rd_reg_estagio" name="rd_regime_contrat"
                                            type="radio" value="estagio" /> Estagiário</label></div>
                            </div>
                            <div class="form-group col-md-4"><label for="txt_prazo_contrato">Prazo do
                                    Contrato</label><input class="form-control" id="txt_prazo_contrato"
                                    name="txt_prazo_contrato" placeholder="Experiência" type="text" /></div>
                            <div class="form-group col-md-4"><label>Horário</label>
                                <div class="radio"><label><input id="rd_hor_adm" name="rd_horario" type="radio"
                                            value="administrativo" /> Administrativo</label><label><input
                                            id="rd_hor_outros" name="rd_horario" type="radio" value="outros" />
                                        Outros</label></div><input class="form-control" id="txt_horario_desc"
                                    name="txt_horario_desc" placeholder="SEG A SEX 08:00 AS 12:00 E DAS 13:30 as 17:30"
                                    type="text" />
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="sl_regime_trab">Regime de
                                    Trabalho</label><select class="form-control" id="sl_regime_trab"
                                    name="sl_regime_trab">
                                    <option value="">Selecione</option>
                                    <option value="presencial">Presencial</option>
                                    <option value="hibrido">Híbrido</option>
                                    <option value="home_office">Home Office</option>
                                </select><textarea class="form-control" id="txta_regime_trab" name="txta_regime_trab"
                                    rows="3"></textarea></div>
                            <div class="form-group col-md-4"><label for="txta_just_regime">Justificativa Regime de
                                    Trabalho</label><textarea class="form-control" id="txta_just_regime"
                                    name="txta_just_regime"
                                    placeholder="Para contratações do regime de trabalho 100% home office é necessário informar a justificativa para aprovação da Gestão de Pessoas"
                                    rows="4"></textarea></div>
                            <div class="form-group col-md-4"><label>Motivo da Contratação</label>
                                <div class="radio"><label><input id="rd_mot_aumento" name="rd_motivo_contrat"
                                            type="radio" value="aumento_quadro" /> Aumento de
                                        Quadro</label><label><input id="rd_mot_subst" name="rd_motivo_contrat"
                                            type="radio" value="substituicao" /> Substituição</label></div><input
                                    class="form-control" id="txt_prof_subst" name="txt_prof_subst"
                                    placeholder="Nome do profissional que será substituído" type="text" />
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-6"><label for="txta_just_pt">Justificativa da Solicitação em
                                    Português</label><textarea class="form-control" id="txta_just_pt"
                                    name="txta_just_pt" rows="4"></textarea></div>
                            <div class="form-group col-md-6"><label for="txta_just_en">Justificativa da Solicitação em
                                    Inglês</label><textarea class="form-control" id="txta_just_en" name="txta_just_en"
                                    rows="4"></textarea></div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Dados Adicionais -->
            <div class="panel-group" id="painelDadosAdicionais">
                <div class="panel-heading">
                    <h4 class="panel-title"><i class="flaticon flaticon-assignment-ind icon-md"></i><a data-parent="#accordion"
                            data-toggle="collapse" href="#divDadosAdicionais">Nova Solicitação - Dados Adicionais</a>
                    </h4>
                </div>
                <div class="panel-collapse collapse in" id="divDadosAdicionais">
                    <div class="panel-body">
                        <div class="row">
                            <div class="form-group col-md-4"><label>Refeição no Local</label>
                                <div class="radio"><label><input id="rd_refeicao_sim" name="rd_refeicao_local"
                                            type="radio" value="sim" /> Sim</label><label><input id="rd_refeicao_nao"
                                            name="rd_refeicao_local" type="radio" value="nao" /> Não</label></div>
                            </div>
                            <div class="form-group col-md-4"><label>Condições da Vaga</label>
                                <div class="checkbox"><label><input id="chk_cond_outros" name="chk_cond_outros"
                                            type="checkbox" value="outros" /> Outros</label></div><input
                                    class="form-control" id="txt_cond_vaga_just" name="txt_cond_vaga_just"
                                    placeholder="Condição da Vaga Justificativa" type="text" />
                            </div>
                            <div class="form-group col-md-4">
                                <div class="alert alert-info">Ao sinalizar sim, entendemos que o colaborador poderá
                                    acessar o email corporativo e concluir os treinamentos online obrigatórios.</div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label>Deseja concluir esta vaga apenas com a pessoa
                                    candidata indicada?</label>
                                <div class="radio"><label><input id="rd_cand_ind_sim" name="rd_cand_indicado"
                                            type="radio" value="sim" /> Sim</label><label><input id="rd_cand_ind_nao"
                                            name="rd_cand_indicado" type="radio" value="nao" /> Não</label></div>
                            </div>
                            <div class="form-group col-md-8">
                                <div class="checkbox"><label><input id="chk_disp_avaliacao" name="chk_disp_avaliacao"
                                            type="checkbox" value="sim" /> Dispenso as avaliações do time de pessoas
                                        neste processo seletivo considerando que o candidato indicado está aderente aos
                                        valores, às competências, habilidades e atitudes prezados pela Arcadis.</label>
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="txta_info_adic">Informações
                                    Adicionais</label><textarea class="form-control" id="txta_info_adic"
                                    name="txta_info_adic" rows="5"></textarea></div>
                            <div class="form-group col-md-4"><label for="txta_coment_anexos">Comentários dos
                                    Anexos</label><textarea class="form-control" id="txta_coment_anexos"
                                    name="txta_coment_anexos"
                                    placeholder="Aqui você pode adicionar qualquer comentário sobre os anexos desta solicitação."
                                    rows="5"></textarea></div>
                            <div class="form-group col-md-4"><label>Anexos</label>
                                <div class="alert alert-warning">Os anexos devem ser incluídos pela aba de anexos do
                                    Fluig.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Perfil do Candidato -->
            <div class="panel-group" id="painelPerfilCandidato">
                <div class="panel-heading">
                    <h4 class="panel-title"><i class="flaticon flaticon-assignment-ind icon-md"></i><a data-parent="#accordion"
                            data-toggle="collapse" href="#divPerfilCandidato">Nova Solicitação - Perfil do Candidato</a>
                    </h4>
                </div>
                <div class="panel-collapse collapse in" id="divPerfilCandidato">
                    <div class="panel-body">
                        <div class="row">
                            <div class="col-md-12 text-center">
                                <h4>Principais Responsabilidades</h4>
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><textarea class="form-control" id="txta_resp_1"
                                    name="txta_resp_1" rows="3"></textarea></div>
                            <div class="form-group col-md-4"><textarea class="form-control" id="txta_resp_2"
                                    name="txta_resp_2" rows="3"></textarea></div>
                            <div class="form-group col-md-4"><textarea class="form-control" id="txta_resp_3"
                                    name="txta_resp_3" rows="3"></textarea></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><textarea class="form-control" id="txta_resp_4"
                                    name="txta_resp_4" rows="3"></textarea></div>
                            <div class="form-group col-md-4"><textarea class="form-control" id="txta_resp_5"
                                    name="txta_resp_5" rows="3"></textarea></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="txta_exp_anterior">Experiência
                                    anterior</label><textarea class="form-control" id="txta_exp_anterior"
                                    name="txta_exp_anterior" rows="2"></textarea></div>
                            <div class="form-group col-md-4"><label for="txt_tempo_exp_ant">Tempo experiência
                                    anterior</label><input class="form-control" id="txt_tempo_exp_ant"
                                    name="txt_tempo_exp_ant" placeholder="Quanto tempo" type="text" /></div>
                            <div class="form-group col-md-4"><label for="txt_grau_escolar">Grau de
                                    escolaridade</label><input class="form-control" id="txt_grau_escolar"
                                    name="txt_grau_escolar" type="text" /></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="txt_form_academica">Formação acadêmica
                                    necessária</label><input class="form-control" id="txt_form_academica"
                                    name="txt_form_academica" placeholder="Caso não seja necessário, preencher com N/A"
                                    type="text" /></div>
                            <div class="form-group col-md-4"><label for="txt_nivel_ingles">Nível Inglês</label><input
                                    class="form-control" id="txt_nivel_ingles" name="txt_nivel_ingles"
                                    placeholder="Caso não seja necessário, preencher com N/A" type="text" /></div>
                            <div class="form-group col-md-4"><label for="txt_nivel_espanhol">Nível
                                    Espanhol</label><input class="form-control" id="txt_nivel_espanhol"
                                    name="txt_nivel_espanhol" placeholder="Caso não seja necessário, preencher com N/A"
                                    type="text" /></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="txta_softwares">Conhecimentos em softwares
                                    específicos</label><textarea class="form-control" id="txta_softwares"
                                    name="txta_softwares" placeholder="Caso não seja necessário, preencher com N/A"
                                    rows="3"></textarea></div>
                            <div class="form-group col-md-4"><label for="txta_conhec_tec">Conhecimentos
                                    técnicos</label><textarea class="form-control" id="txta_conhec_tec"
                                    name="txta_conhec_tec" placeholder="Caso não seja necessário, preencher com N/A"
                                    rows="3"></textarea></div>
                            <div class="form-group col-md-4"><label for="txta_cursos_comp">Cursos
                                    complementares</label><textarea class="form-control" id="txta_cursos_comp"
                                    name="txta_cursos_comp" placeholder="Caso não seja necessário, preencher com N/A"
                                    rows="3"></textarea></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="txta_perfil_comp">Perfil
                                    comportamental</label><textarea class="form-control" id="txta_perfil_comp"
                                    name="txta_perfil_comp" placeholder="Caso não seja necessário, preencher com N/A"
                                    rows="3"></textarea></div>
                            <div class="form-group col-md-4"><label for="txta_emp_concorr">Empresas concorrentes para a
                                    busca de candidatos</label><textarea class="form-control" id="txta_emp_concorr"
                                    name="txta_emp_concorr" placeholder="Caso não seja necessário, preencher com N/A"
                                    rows="3"></textarea></div>
                            <div class="form-group col-md-4"><label for="txta_desc_projeto">Breve descritivo do
                                    projeto/área de atuação</label><textarea class="form-control" id="txta_desc_projeto"
                                    name="txta_desc_projeto" placeholder="Caso não seja necessário, preencher com N/A"
                                    rows="3"></textarea></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="txt_regiao_atuacao">Região de
                                    atuação</label><input class="form-control" id="txt_regiao_atuacao"
                                    name="txt_regiao_atuacao" placeholder="Caso não seja necessário informar N/A"
                                    type="text" /></div>
                            <div class="form-group col-md-4"><label for="txt_aceita_regiao">Aceita candidatos de outras
                                    regiões?</label><input class="form-control" id="txt_aceita_regiao"
                                    name="txt_aceita_regiao" placeholder="Caso não seja necessário informar N/A"
                                    type="text" /></div>
                            <div class="form-group col-md-4"><label for="txt_cond_especiais">Haverá condições especiais
                                    para contratação?</label><input class="form-control" id="txt_cond_especiais"
                                    name="txt_cond_especiais" placeholder="Caso não seja necessário informar N/A"
                                    type="text" /></div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-4"><label for="txt_disp_viagens">É necessário disponibilidade
                                    para viagens?</label><input class="form-control" id="txt_disp_viagens"
                                    name="txt_disp_viagens" placeholder="Caso não seja necessário, preencher com N/A"
                                    type="text" /></div>
                            <div class="form-group col-md-8"><label>Classifique a prioridade (a ser validada)</label>
                                <div class="radio"><label><input id="rd_prio_1" name="rd_prioridade" type="radio"
                                            value="1" /> 1 - Demandas emergenciais, projetos/áreas que requerem a
                                        apresentação de profissionais em até 30 dias</label></div>
                                <div class="radio"><label><input id="rd_prio_2" name="rd_prioridade" type="radio"
                                            value="2" /> 2 - Demandas controladas, projetos/áreas que requerem a
                                        apresentação de profissionais em até 60 dias</label></div>
                                <div class="radio"><label><input id="rd_prio_3" name="rd_prioridade" type="radio"
                                            value="3" /> 3 - Demandas de prospecção, projetos/áreas que requerem a
                                        apresentação de profissionais em até 90 dias</label></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Avaliação de Competências e Requisitos -->
            <div class="panel-group" id="painelCompetencias">
                <div class="panel-heading">
                    <h4 class="panel-title"><i class="flaticon flaticon-check-circle icon-md"></i><a
                            data-parent="#accordion" data-toggle="collapse" href="#divCompetencias">Nova Solicitação -
                            Avaliação de Competências e Requisitos</a></h4>
                </div>
                <div class="panel-collapse collapse in" id="divCompetencias">
                    <div class="panel-body">
                        <div class="alert alert-info">Indique abaixo quais competências e requisitos necessários para
                            esta função estão presentes no perfil da pessoa candidata indicada. É necessária a
                            identificação/preenchimento mínima(o) de 70% das competências listadas e 100% dos Requisitos
                            Gerais.</div>
                        <h3>Competências Gerais - <span id="sp_perc_comp">0%</span></h3>
                        <div class="row">
                            <div class="col-md-3">
                                <div class="checkbox"><label><input id="chk_gestao_equipe" name="chk_gestao_equipe"
                                            type="checkbox" /> Gestão de Equipe</label></div>
                                <div class="checkbox"><label><input id="chk_negociacao" name="chk_negociacao"
                                            type="checkbox" /> Negociação</label></div>
                                <div class="checkbox"><label><input id="chk_comunicacao" name="chk_comunicacao"
                                            type="checkbox" /> Comunicação</label></div>
                                <div class="checkbox"><label><input id="chk_organizacao" name="chk_organizacao"
                                            type="checkbox" /> Organização</label></div>
                                <div class="checkbox"><label><input id="chk_inovacao" name="chk_inovacao"
                                            type="checkbox" /> Inovação</label></div>
                            </div>
                            <div class="col-md-3">
                                <div class="checkbox"><label><input id="chk_visao_estrat" name="chk_visao_estrat"
                                            type="checkbox" /> Visão Estratégica</label></div>
                                <div class="checkbox"><label><input id="chk_gestao_tecnica" name="chk_gestao_tecnica"
                                            type="checkbox" /> Gestão Técnica</label></div>
                                <div class="checkbox"><label><input id="chk_visao_sistem" name="chk_visao_sistem"
                                            type="checkbox" /> Visão Sistêmica</label></div>
                                <div class="checkbox"><label><input id="chk_senso_urgencia" name="chk_senso_urgencia"
                                            type="checkbox" /> Senso Urgência</label></div>
                            </div>
                            <div class="col-md-3">
                                <div class="checkbox"><label><input id="chk_foco_result" name="chk_foco_result"
                                            type="checkbox" /> Foco em Resultado</label></div>
                                <div class="checkbox"><label><input id="chk_trab_equipe" name="chk_trab_equipe"
                                            type="checkbox" /> Trabalho em Equipe</label></div>
                                <div class="checkbox"><label><input id="chk_foco_solucao" name="chk_foco_solucao"
                                            type="checkbox" /> Foco em Solução</label></div>
                                <div class="checkbox"><label><input id="chk_pontualidade" name="chk_pontualidade"
                                            type="checkbox" /> Pontualidade</label></div>
                            </div>
                            <div class="col-md-3">
                                <div class="checkbox"><label><input id="chk_foco_cliente" name="chk_foco_cliente"
                                            type="checkbox" /> Foco no Cliente</label></div>
                                <div class="checkbox"><label><input id="chk_planejamento" name="chk_planejamento"
                                            type="checkbox" /> Planejamento</label></div>
                                <div class="checkbox"><label><input id="chk_proatividade" name="chk_proatividade"
                                            type="checkbox" /> Proatividade</label></div>
                                <div class="checkbox"><label><input id="chk_rel_interp" name="chk_rel_interp"
                                            type="checkbox" /> Relacionamento Interpessoal</label></div>
                            </div>
                        </div>
                        <h3>Requisitos Gerais - <span id="sp_perc_req">0%</span></h3>
                        <div class="row">
                            <div class="col-md-3">
                                <div class="checkbox"><label><input id="chk_form_acad_req" name="chk_form_acad_req"
                                            type="checkbox" /> Formação Acadêmica</label></div>
                            </div>
                            <div class="col-md-3">
                                <div class="checkbox"><label><input id="chk_exp_especifica" name="chk_exp_especifica"
                                            type="checkbox" /> Experiência Específica</label></div>
                            </div>
                            <div class="col-md-4">
                                <div class="checkbox"><label><input id="chk_conh_tec_req" name="chk_conh_tec_req"
                                            type="checkbox" /> Conhecimentos Técnicos Necessários</label></div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-12"><label for="txt_outros_req">Outros -
                                    Especificar</label><input class="form-control" id="txt_outros_req"
                                    name="txt_outros_req" type="text" /></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="panel-group fs-display-none" id="painelProcessoSeletivo">
                <div class="panel-heading">
                    <h4 class="panel-title">
                        <i class="flaticon flaticon-search-person icon-md"></i>
                        <a data-toggle="collapse" href="#divProcessoSeletivo">Dados do Processo Seletivo</a>
                    </h4>
                </div>
                <div class="panel-collapse collapse in" id="divProcessoSeletivo">
                    <div class="panel-body">
                        <div class="panel panel-default" id="painelProcessoSeletivoInterno">
                            <div class="panel-heading"><strong>Processo Seletivo</strong></div>
                            <div class="panel-body">
                                <div class="row">
                                    <div class="form-group col-md-3">
                                        <label>Início Processo Seletivo</label>
                                        <input type="date" class="form-control" id="dt_inicio_processo" name="dt_inicio_processo" readonly />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Responsável Processo Seletivo</label>
                                        <input type="zoom" class="form-control" name="ztxt_resp_processo_sl" id="ztxt_resp_processo_sl"
                                            data-zoom="{'displayKey':'colleagueName','datasetId':'colleague','fields':[{'field':'colleagueName','label':'Nome'}]}" />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Tipo da Requisição de Pessoa</label>
                                        <select class="form-control" id="sl_tipo_req" name="sl_tipo_req">
                                            <option value="">Selecione</option>
                                            <option>Efetivação</option>
                                            <option>Indicação</option>
                                            <option>Início de Carreira</option>
                                            <option>Mapeamento</option>
                                            <option>Processo Interno</option>
                                            <option>Processo Misto</option>
                                        </select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Quant. Currículos Femininos</label>
                                        <input type="number" class="form-control" id="nr_curriculos_fem" name="nr_curriculos_fem" value="0" />
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-3">
                                        <label>Quant. Currículos Masculinos</label>
                                        <input type="number" class="form-control" id="nr_curriculos_masc" name="nr_curriculos_masc" value="0" />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Total de Currículos triados</label>
                                        <input type="number" class="form-control" id="nr_curriculos_total" name="nr_curriculos_total" value="0" />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Data Entrevista RH</label>
                                        <input type="date" class="form-control" id="dt_entrevista_rh" name="dt_entrevista_rh" />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Data Entrevista com Gestor</label>
                                        <input type="date" class="form-control" id="dt_entrevista_gestor" name="dt_entrevista_gestor" />
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-6">
                                        <label>Observações</label>
                                        <textarea class="form-control" rows="3" id="txt_obs_ps" name="txt_obs_ps"></textarea>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Gênero Candidato Aprovado</label>
                                        <select class="form-control" id="sl_genero_aprovado" name="sl_genero_aprovado">
                                            <option value="">Selecione</option>
                                            <option value="F">Feminino</option>
                                            <option value="M">Masculino</option>
                                            <option value="O">Outro</option>
                                        </select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Data Fechamento Processo</label>
                                        <input type="date" class="form-control" id="dt_fechamento" name="dt_fechamento" readonly />
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-3">
                                        <label>Total de dias</label>
                                        <input type="number" class="form-control" id="nr_total_dias" name="nr_total_dias" value="0" />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Stand By</label>
                                        <div class="radio">
                                            <label><input type="radio" name="rd_standby" value="sim" /> Sim</label>
                                            <label><input type="radio" name="rd_standby" value="nao" checked /> Não</label>
                                        </div>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Data Início Stand By</label>
                                        <input type="date" class="form-control" id="dt_inicio_standby" name="dt_inicio_standby" />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label>Data Fim Stand By</label>
                                        <input type="date" class="form-control" id="dt_fim_standby" name="dt_fim_standby" />
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-3">
                                        <label>Id Vaga Oracle</label>
                                        <input type="text" class="form-control" id="txt_id_oracle" name="txt_id_oracle" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="panel panel-default" id="painelDadosEstagiarios">
                            <div class="panel-heading"><strong>Dados Estagiários</strong></div>
                            <div class="panel-body">
                                <div class="row">
                                    <div class="form-group col-md-4">
                                        <label>Telefone Candidato Estágio</label>
                                        <input class="form-control" id="txt_tel_cand_estag" name="txt_tel_cand_estag" type="text" />
                                    </div>
                                    <div class="form-group col-md-4">
                                        <label>Supervisor</label>
                                        <input class="form-control" id="txt_sup_cand_estag" name="txt_sup_cand_estag" type="text" />
                                    </div>
                                    <div class="form-group col-md-4">
                                        <label>E-mail Supervisor</label>
                                        <input class="form-control" id="txt_email_sup_cand_estag" name="txt_email_sup_cand_estag" type="text" />
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-4">
                                        <label>CPF Supervisor</label>
                                        <input class="form-control" id="txt_cpf_sup_cand_estag" name="txt_cpf_sup_cand_estag" type="text" />
                                    </div>
                                    <div class="form-group col-md-4">
                                        <label>Formação Supervisor</label>
                                        <input class="form-control" id="txt_form_sup_cand_estag" name="txt_form_sup_cand_estag" type="text" />
                                    </div>
                                    <div class="form-group col-md-4">
                                        <label>Cargo Supervisor</label>
                                        <input class="form-control" id="txt_cargo_sup_cand_estag" name="txt_cargo_sup_cand_estag" type="text" />
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-4">
                                        <label>Tempo Contrato Estágio</label>
                                        <input class="form-control" id="txt_tmp_ctr_cand_estag" name="txt_tmp_ctr_cand_estag" type="text" />
                                    </div>
                                    <div class="form-group col-md-4">
                                        <label>Data Início Estágio</label>
                                        <input type="date" class="form-control" id="dt_data_inicio_estag" name="dt_data_inicio_estag" />
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-4">
                                        <label>Atividade Estágio 1</label>
                                        <input class="form-control" id="txt_atividade_estag" name="txt_atividade_estag" type="text" />
                                    </div>
                                    <div class="form-group col-md-4">
                                        <label>Atividade Estágio 2</label>
                                        <input class="form-control" id="txt_atividade_estag_2" name="txt_atividade_estag_2" type="text" />
                                    </div>
                                    <div class="form-group col-md-4">
                                        <label>Atividade Estágio 3</label>
                                        <input class="form-control" id="txt_atividade_estag_3" name="txt_atividade_estag_3" type="text" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </form>
    </div>

    <script src="src/main/webapp/resources/js/SheetJS/xlsx.full.min.js"></script>
    <script src="/webdesk/vcXMLRPC.js"></script>
</div>