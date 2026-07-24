# Field Map — Arcadis Fluig RH

> Mapa de campos dos formulários. A ser detalhado conforme padrão do hub.

## Formulários

| Form | Código | Processo |
|------|--------|----------|
| `frm_app_desligamento` | 391 | Desligamento |
| `frm_app_abertura_vagas` | 516 | Vagas |
| `frm_parametros` | 394 | SMTP (compartilhado) |
| `frm_cadastro_centro_custo_vagas` | 519 | Tabela auxiliar Vagas |
| `frm_delegacoes_vagas` | 520 | Tabela auxiliar Vagas |

## wkf_app_abertura_vagas — painéis (form 516)

`painelDadosGerais`, `painelDadosVaga`, `painelDadosAdicionais`, `painelPerfilCandidato`, `painelCompetencias`, `painelKitsAdmissionais`, `painelAprovacaoSalarios`, `painelAprovacaoBUL2`, `painelAprovacaoGP`, `painelAprovacaoEngenharia`, `painelAprovacaoDiretoria`, `painelProcessoSeletivo`, `painelResumoProcessoSeletivo`, `painelCriarMovimentacao`, `painelAceiteCartaProposta`, `painelCartaProposta`, `painelAdmissao`, `painelAdmissaoDevolucao`, `painelAdmissaoAsoBradesco`, `painelAdmissaoChecklist`, `painelAdmissaoUniformeEpi`, `painelAdmissaoExportar`, `painelAdmissaoFinalizar`

Regras de visibilidade/edição por atividade: dataset `ds_workflow_ui_rules`.

## Próximo passo

Extrair mapa campo a campo (nome, tipo, obrigatório, painel, atividade) a partir do HTML/JS do form 516 e do 391, no formato do hub (`field-map.md` curado).
