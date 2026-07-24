# Checklist de Cutover — Produção (01/08)

Processos: `wkf_app_desligamento` | `wkf_app_abertura_vagas`

Documento completo: [cronograma/cutover.md](./cronograma/cutover.md)

---

## Pré-virada

- [ ] Domínio Fluig PROD confirmado → atualizar `endpoints/producao.yaml`
- [ ] URLs em `wkf_app_abertura_vagas.afterTaskSave.js` e `wkf_app_desligamento.afterTaskSave.js`
- [ ] `ds_connector` com linha PROD (publicar por último)
- [ ] `ENV=PROD` nos scripts de e-mail
- [ ] fluig-integrator no domínio PROD
- [ ] RM PROD (`wsDataServer`) testado
- [ ] GED — templates, pastas e IDs de ZIP admissão
- [ ] Grupos Fluig com usuários em PROD
- [ ] Widget WAR publicado no WCM PROD
- [ ] Processo `solicitacao_movimentacao_pessoal` existe em PROD

## Aprovação

- [ ] OK formal por e-mail — Desligamento
- [ ] OK formal por e-mail — Vagas
- [ ] Janela de virada 01/08 combinada (plantão)

## Virada

- [ ] Publicar artefatos na ordem: datasets → forms → workflow → widget → `ds_connector`
- [ ] Smoke test Desligamento
- [ ] Smoke test Vagas (widget → início fluxo)
- [ ] Validar e-mail real (não redirecionado)

## Rollback

- [ ] Plano B acordado: Desligamento em 01/08, Vagas em seguida se necessário
