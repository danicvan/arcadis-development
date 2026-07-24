# Premissas de Implantação — Arcadis Fluig RH

Antes de publicar e homologar os processos, o ambiente Fluig do cliente precisa ter os itens abaixo.

---

## 1. Resumo

| Item | Desligamento | Vagas | Bloqueia publicação? |
|------|:---:|:---:|:---:|
| Grupos Fluig | Sim | Sim | Não (aviso no TDS) |
| Datasets | Sim | Sim (33) | Sim |
| Scripts de workflow | Sim | Sim | Sim |
| Formulários | 391, 394 | 516, 394, 519, 520 | Sim |
| Widget WCM | — | Sim | Sim (criação via widget) |
| fluig-integrator | Sim | Sim | Sim (cartas/PDF) |
| RM (SOAP) | Sim | Sim | Sim (admissão/rescisão) |
| GED (templates/ZIPs) | Sim | Sim | Sim |

---

## 2. Grupos Fluig — Vagas

| Grupo | Atividade |
|-------|-----------|
| `g_ti` | Início, tratamento de erros |
| `g_engenharia` | Aprovação Engenharia (115) |
| `g_cargos_salarios` | Cargos e Salários (5) |
| Campo `hd_aprov_process_selet` | Aprovação BUL2 (11) |
| `GestaoDePessoas` | Aprovação GP (26) |
| `g_diretoria` | Aprovação Diretoria (30) |
| `g_processo_seletivo` | Processo Seletivo (37) |
| `g_admisao` | Admissão (60) |
| `g_tecnico_rh` | Técnico RH final (17) |

## 3. Grupos Fluig — Desligamento

Conforme atribuições no BPMN `wkf_app_desligamento` (papel `p_dp`, grupos de TI, DP, etc.). Validar no designer após importação.

---

## 4. Datasets críticos

### Vagas (checklist completo)

Ver [deploy_vagas_homologacao.md](./deploy_vagas_homologacao.md) — **13 de 33** publicados na última atualização.

### Desligamento

Publicar datasets do repositório e confirmar integração RM (`dts_rm_save_rescisao.js`).

### Configuração central

`ds_connector` — URL base Fluig + OAuth. Atualmente só linha **HML**. Incluir linha PROD na virada.

---

## 5. Parâmetros de ambiente

| Parâmetro | Homologação | Produção |
|-----------|-------------|----------|
| `ENV` em `afterTaskSave` | `HML` | `PROD` |
| E-mails | Redirecionados para teste | Destinatários reais |
| URLs em scripts | `arcadislogos187305.fluig.cloudtotvs.com.br` | A confirmar |

Detalhes em [ambientes.md](./ambientes.md).

---

## 6. Checklist rápido pré-homologação

- [ ] Grupos criados com usuários
- [ ] Datasets publicados (Vagas: 33/33)
- [ ] Scripts de service task vinculados no designer
- [ ] Formulários publicados e associados aos processos
- [ ] Widget registrado no WCM
- [ ] fluig-integrator acessível no domínio do Fluig
- [ ] RM de teste respondendo
- [ ] GED com templates e pastas corretas
- [ ] `ENV=HML` confirmado nos scripts de e-mail

---

## 7. Documentos relacionados

- [README_IMPLANTACAO.md](./README_IMPLANTACAO.md)
- [checklist-homologacao.md](./checklist-homologacao.md)
- [cutover.md](./cutover.md)
