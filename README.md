# 🔬 Cypress + TypeScript

**A Cypress + TypeScript automation framework, built from scratch with every architectural decision and problem documented publicly.**

This is not a tutorial project. It's a working suite of 63 UI and API tests against real demo apps, with network stubbing, Excel-driven validation, two reporters and a CI pipeline. Every decision, every real error, and every iteration is documented publicly. Built by a QA engineer with 4+ years of experience testing enterprise ERP systems.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Language | TypeScript |
| Automation | Cypress |
| Reporting | Allure 3 + Mochawesome |
| Schema Validation | Ajv |
| Data Source | Excel (exceljs) |
| Auth | `cy.session()` |
| Build | npm |
| CI/CD | GitHub Actions |
| Report Hosting | GitHub Pages |

**Apps under test:** [demo.serenity.is](https://demo.serenity.is) (UI) and [restful-booker.herokuapp.com](https://restful-booker.herokuapp.com) (API).

## ⚙️ CI/CD Pipeline

Runs on every push and pull request to `main`, once a week, and on demand:

```
Push to main
    ↓
GitHub Actions (Ubuntu + Edge headless)
    ↓
npm run report (63 tests)
    ↓
Allure + Mochawesome reports generated
    ↓
Published to GitHub Pages
```

**Live report:** [cesarbeassuarez.github.io/cypress-typescript-framework](https://cesarbeassuarez.github.io/cypress-typescript-framework/)

> [!NOTE]
> The pipeline is red on purpose. The Excel file used as the expected result has 3 values that don't match the app, and 2 tests detect them. This shows how the framework reports a data mismatch: the job fails, the report is still published, and the error names each field. The other 61 tests pass.

## 🚀 Run it locally

Requires Node 22 and Microsoft Edge.

```bash
npm ci
cp cypress.env.example.json cypress.env.json   # then fill in the credentials
npm run report                                 # full suite + both reports
```

| Command | What it does |
|---|---|
| `npm run report` | Runs the suite and generates both reports in `cypress/reports/` |
| `npm run cy:run` | Runs the suite without building Allure |
| `npm run cy:run:api` | Runs only the API specs |

Set `CY_BROWSER` to use another browser with `npm run report`. Default: `edge`.

## 📁 Project Structure

```text
cypress-typescript-framework/
├── .github/workflows/
│   └── cypress.yml                      # CI: runs the suite, publishes reports to GitHub Pages
├── cypress/
│   ├── e2e/
│   │   ├── api/restful-booker.cy.ts     # 16 tests: GET, POST, auth, chaining, schema validation
│   │   ├── auth/login.cy.ts             # 8 tests: login flows
│   │   ├── clientes/
│   │   │   ├── clientes.cy.ts               # 6 tests: navigation, grid, record counter
│   │   │   ├── clientes-interacciones.cy.ts # 7 tests: sorting, Select2 filters, search
│   │   │   └── clientes-data.cy.ts          # 2 tests: 91 clients validated against Excel
│   │   ├── dashboard/assertions.cy.ts   # 10 tests: dashboard structure and cards
│   │   ├── intercept/intercept-stubbing.cy.ts # 7 tests: stubs, HTTP 500, delay, network failure
│   │   └── ui-avanzada/ui-avanzada.cy.ts # 7 tests: file upload, grouping, rich text editor
│   ├── fixtures/                        # Stubbed responses, users, JSON schemas
│   ├── pages/                           # Page objects: Login, Dashboard, Clientes
│   ├── support/                         # Custom commands: login, apiLogin, authRequest
│   ├── test-data/clientes-data.xlsx     # Expected data for the 91 clients
│   └── types/                           # TypeScript interfaces
├── scripts/report.js                    # Runs the suite, builds both reports, returns the suite result
├── allurerc.mjs                         # Allure 3 config: single file + history
├── cypress.config.ts                    # Base URL, retries, reporters, Excel task
└── cypress.env.example.json             # Template for local credentials
```

**Why this structure:**

- **One page object per screen.** When the Clientes screen was redesigned, most of the fix was in one class.
- **Specs grouped by feature.** When a Clientes flow breaks, there is one place to look.
- **Secrets separated from public config.** Credentials are read with `cy.env()`, public values with `Cypress.expose()`. In CI, credentials come from GitHub Secrets.
- **A Node script instead of `&&`.** Reports are generated even when tests fail, and the script still returns the suite result so CI turns red.

## 🧭 Build Log

Each entry represents a real development iteration. Full context on decisions and tradeoffs documented on [my blog](https://cesarbeassuarez.dev/tag/cypress/).

| # | Post | Date |
|---|---|---|
| 1 | [Qué es Cypress, setup en TypeScript y primer test](https://cesarbeassuarez.dev/cypress-typescript-setup-primer-test/) | 14 Jun 2026 |
| 2 | [Selectores, comandos y login completo contra Serenity.is](https://cesarbeassuarez.dev/cypress-selectores-comandos-login/) | 15 Jun 2026 |
| 3 | [Assertions, hooks y organización de tests](https://cesarbeassuarez.dev/cypress-assertions-hooks-organizacion/) | 15 Jun 2026 |
| 4 | [Configuración profesional, custom commands y estructura por módulos](https://cesarbeassuarez.dev/cypress-config-commands-estructura/) | 19 Jun 2026 |
| 5 | [Page Object Model, 3 pages y 2 errores reales](https://cesarbeassuarez.dev/cypress-pom-pages-errores/) | 20 Jun 2026 |
| 6 | [Data-driven testing, fixtures y dos formas de cargar datos](https://cesarbeassuarez.dev/cypress-data-driven-fixtures/) | 21 Jun 2026 |
| 7 | [Módulo Clientes, navegación y grilla SlickGrid](https://cesarbeassuarez.dev/cypress-clientes-navegacion-grilla/) | 25 Jun 2026 |
| 8 | [Interacciones con la grilla: ordenamiento, filtros Select2 y búsqueda](https://cesarbeassuarez.dev/cypress-interacciones-ordenamiento-filtros-busqueda/) | 26 Jun 2026 |
| 9 | [Validación de grilla contra Excel: cy.task, SlickGrid API y cy.intercept](https://cesarbeassuarez.dev/cypress-validacion-excel-cytask-slickgrid-intercept/) | 27 Jun 2026 |
| 10 | [cy.intercept: stubbing, mocking y simulación de errores de red](https://cesarbeassuarez.dev/cypress-intercept-stubbing-mocking-errores-red/) | 12 Jul 2026 |
| 11 | [cy.session(): login una vez, tests sin login](https://cesarbeassuarez.dev/cypress-cy-session-login-una-vez/) | 12 Jul 2026 |
| 12 | [File upload, drag and drop y editor de texto enriquecido](https://cesarbeassuarez.dev/cypress-file-upload-drag-drop-editor-texto/) | 18 Jul 2026 |
| 13 | [API testing con cy.request: GET, POST, auth, chaining y schema validation](https://cesarbeassuarez.dev/cypress-api-testing-cy-request/) | 13 Sep 2026 |
| 14 | [Variables de entorno: de Cypress.env() a cy.env() y Cypress.expose()](https://cesarbeassuarez.dev/cypress-variables-de-entorno-cy-env-expose/) | 19 Sep 2026 |
| 15 | [Reportes con Mochawesome y Allure](https://cesarbeassuarez.dev/cypress-reportes-mochawesome-allure/) | Sep 2026 |
| 16 | [CI/CD con GitHub Actions, y 21 tests en rojo sin haber tocado el código](https://cesarbeassuarez.dev/cypress-cicd-github-actions-reporte-github-pages/) | Dec 2026 |

## 🔄 Selenium vs Playwright vs Cypress: differences found in these frameworks

| Concept | Selenium (Java) | Playwright (TypeScript) | Cypress (TypeScript) |
|---|---|---|---|
| Browser | Installed browser + driver | Downloaded and tied to the Playwright version | Installed browser, no driver |
| Auth reuse | Manual cookie handling | `storageState` | `cy.session()` |
| Network mocking | External tools or CDP | `page.route()` | `cy.intercept()` |
| API testing | Separate tool | `request` context | `cy.request()` |
| Reporting | Allure (external) | HTML Reporter (built-in) | Allure and Mochawesome (external) |
| Excel reading | Apache POI | exceljs | exceljs through `cy.task()` |
| Parallel execution | TestNG + `ThreadLocal` | `workers` (built-in) | Cypress Cloud |

## 📝 Related content

- Blog (Cypress series): [cesarbeassuarez.dev/tag/cypress](https://cesarbeassuarez.dev/tag/cypress/)
- Live report: [cesarbeassuarez.github.io/cypress-typescript-framework](https://cesarbeassuarez.github.io/cypress-typescript-framework/)
- Playwright framework: [github.com/cesarbeassuarez/playwright-typescript-framework](https://github.com/cesarbeassuarez/playwright-typescript-framework)
- Selenium framework: [github.com/cesarbeassuarez/selenium-java-framework](https://github.com/cesarbeassuarez/selenium-java-framework)
- LinkedIn: [linkedin.com/in/cesarbeassuarez](https://www.linkedin.com/in/cesarbeassuarez/)
