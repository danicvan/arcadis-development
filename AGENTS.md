# AGENTS.md

## Cursor Cloud specific instructions

### What this repository is

This is **not** a standalone application. It is a set of **TOTVS Fluig** (a low-code ECM/BPM
platform) customization artifacts for the customer **Arcadis**. The code is meant to be
**deployed onto a running Fluig server** via TOTVS Developer Studio (TDS / the TOTVS
Eclipse/VS Code extension), not built or run locally with a package manager.

Confirming evidence: `.project` declares the Eclipse nature `com.totvs.tds.ecm.designer.nature`;
scripts use Fluig globals (`DatasetBuilder`, `DatasetFactory`, `hAPI`, `fluigAPI`,
`importClass(Packages...)`).

Two main products (Fluig processes) live here:
- **Solicitação de Desligamento** (employee termination) — `workflow/.../wkf_app_desligamento`, `forms/391 - frm_app_desligamento`.
- **Solicitação de Vagas / Processo Seletivo** (job openings) — `workflow/.../wkf_app_abertura_vagas`, `forms/516 - frm_app_abertura_vagas`, widget `wcm/widget/wdg_app_abertura_vagas`.

### Repository layout

- `datasets/*.js` — server-side dataset scripts (Fluig Rhino/Nashorn JS, Java interop).
- `forms/*` — form definitions (HTML + client JS + CSS + `.properties` i18n).
- `workflow/` — BPMN process diagrams (`.process`), process definitions (`.ecm30.xml`), and event scripts (`workflow/scripts/*.js`).
- `wcm/widget/wdg_app_abertura_vagas/` — a Java/FreeMarker widget. A pre-built `target/wdg_app_abertura_vagas.war` is committed, but there is **no `pom.xml`**, so it cannot be rebuilt from this repo.
- `docs/` — documentação do spoke. **Comece por** `docs/methodology/INDEX.md`.

### There is no local build / run / test system

There is no `package.json`, `pom.xml`, Makefile, `docker-compose`, lockfile, or test suite.
There is nothing to `npm install` / `pip install`, no dev server, and no `npm run dev`
equivalent. Do **not** invent one. The real runtime (TOTVS Fluig platform + its database,
plus TOTVS RM ERP and a Spring Boot `fluig-integrator` microservice for the termination
flow) is licensed, heavyweight enterprise software and **cannot be spun up in this VM**.

The intended dev loop is: open in TDS → connect to a Fluig server profile (the committed
profile is named `localhost-development`) → export/import (deploy) the artifacts → exercise
the processes through the Fluig portal.

### What you CAN validate locally (Node 22, Java 21, Python 3.12 are available)

- **Lint / syntax check** the JS artifacts with Node's parser:
  `find . -path ./.git -prune -o -name "*.js" -print | grep -v '/.vscode/' | xargs -I{} node --check {}`
  Note: `datasets/dts_consulta_func_rescisao.js` and
  `datasets/dts_consulta_funcionarios_rescisao.js` use Rhino **E4X** (`new XML(...)`,
  `for each (... in ...)`). This is valid on Fluig but V8/Node cannot parse it — these two
  "failures" are expected, not defects.
- **Execute a self-contained dataset** by mocking the Fluig SDK. `DatasetBuilder`/
  `DatasetFactory` can be stubbed in a Node `vm` context to run pure scripts such as
  `datasets/dts_motivos_desligamento.js` (returns the termination-reason combo data) and see
  real output. Scripts that call external systems (`fluigAPI`, HTTP `Packages.org.apache.http`,
  RM SOAP) cannot run outside the platform.

### Gotchas

- **Secrets are hard-coded** in `datasets/ds_connector.js` and `datasets/dts_rm_save_rescisao.js`
  (Fluig OAuth tokens, RM credentials). Treat with care; do not add more.
- Folder names contain spaces and non-ASCII characters (e.g. `forms/520 - Delegações - Vagas`);
  quote paths in shell commands.
