# Checklist de Homologação — Arcadis Fluig RH

Processos: `wkf_app_desligamento` | `wkf_app_abertura_vagas`

Use no **ambiente de homologação**. Pré-requisitos: [referencia/implantacao.md](./referencia/implantacao.md).

---

## 0. Antes de testar

- [ ] Concluir [checklist_deploy_vagas.md](./checklist_deploy_vagas.md) (datasets 33/33)
- [ ] Confirmar `ENV=HML` nos scripts de e-mail
- [ ] fluig-integrator respondendo no domínio HML
- [ ] RM de teste acessível

---

## 1. Desligamento — cenários obrigatórios

Evidências para OK formal (prints):

- [ ] Com justa causa
- [ ] Sem justa causa — aviso indenizado
- [ ] Sem justa causa — aviso trabalhado
- [ ] Tipo de aviso
- [ ] Geração da carta (DOCX/PDF)
- [ ] E-mail com anexo

---

## 2. Vagas — rodada 1 (widget → Processo Seletivo)

- [ ] Criar solicitação via widget
- [ ] Salvar e editar dados até Processo Seletivo
- [ ] Centro de custo do gestor listando corretamente
- [ ] Fluxo de aprovações (Engenharia opcional → Cargos → BUL2 → GP → Diretoria opcional)
- [ ] Timeline/SLA exibindo na widget
- [ ] E-mails de transição (destino de teste em HML)

---

## 3. Vagas — rodada 2 (reteste completo)

Após correções da rodada 1 (marco 29/07):

- [ ] Repetir cenários bloqueantes da triagem
- [ ] Processo seletivo → carta proposta → admissão
- [ ] Integração RM (servicetask77)
- [ ] Integração movimentação interna (servicetask67), se aplicável
- [ ] Smoke geral ponta a ponta

---

## 4. Pendências funcionais (go-live)

Definir na call e validar por config (`ds_workflow_ui_rules` / `ds_workflow_permission`):

- [ ] Funcionalidades da widget por papel do usuário
- [ ] Campos que Admissão pode alterar/visualizar
- [ ] Técnico RH visualizar Perfil do Candidato e Competências

Itens de **Fase 2** (pós go-live): PDF perfil, checklist de cobranças na widget.

---

## 5. Registro de triagem (rodada 1)

Preencher após call de 24/07:

| # | Descrição | Severidade | Owner | Status |
|---|-----------|------------|-------|--------|
| 1 | | bloqueante / importante / cosmético | | |
| 2 | | | | |

---

## Documentos relacionados

- [cronograma/entrega.md](./cronograma/entrega.md)
- [pendencias.md](./pendencias.md)
- [referencia/manual_tecnico_vagas.md](./referencia/manual_tecnico_vagas.md)
