// ─────────────────────────────────────────────────────────
// Corre la suite y genera los dos reportes de una sola pasada.
//
// Por qué un script de Node y no un `&&` en package.json:
// `cypress run` devuelve exit code 1 cuando hay tests en rojo
// (tenemos 2 fallas intencionales documentadas). Con `&&` eso
// cortaría antes de generar Allure. Node nos deja correr los
// pasos igual, sin importar el exit code, y es cross-platform.
//
// Cambios para CI (post 16):
//  - El browser sale de CY_BROWSER (default: edge, como en local).
//  - El script termina con el exit code de Cypress. En local no
//    cambia nada; en CI es lo que hace que el job se ponga rojo
//    cuando hay tests fallando. Antes el script siempre salía 0
//    y el pipeline quedaba verde con la suite en rojo.
// ─────────────────────────────────────────────────────────
const { spawnSync } = require('node:child_process')
const { rmSync, existsSync, mkdirSync, copyFileSync } = require('node:fs')
const { resolve } = require('node:path')

// Limpieza tolerante: si un archivo está abierto/lockeado (típico en
// Windows), reintenta y no corta el flujo.
const clean = (dir) => {
  try {
    rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 })
  } catch (e) {
    console.warn(`No pude limpiar ${dir} (¿archivo abierto?): ${e.message}`)
  }
}

const run = (command) => spawnSync(command, { stdio: 'inherit', shell: true })

// En local uso Edge. En CI lo inyecto por variable de entorno:
// GitHub Actions tiene Edge preinstalado, la imagen de Docker que uso
// en Bitbucket trae Chrome.
const browser = process.env.CY_BROWSER || 'edge'

// 1. Limpio lo de esta corrida. OJO: NO borro allure-history.jsonl —
//    ese archivo es el que Allure 3 usa para acumular el Trend.
clean('allure-results')
clean('allure-report')
clean('cypress/reports')
clean('cypress/screenshots')

// 2. Corro la suite (Mochawesome se genera solo en after:run).
console.log(`\n> cypress run --browser ${browser}\n`)
const cypressRun = run(`cypress run --browser ${browser}`)

// 3. Allure 3 genera el reporte según allurerc.mjs (single file + history).
run('npx allure generate allure-results')

// 4. Dejo los dos HTML en rutas fijas y conocidas, para que el workflow
//    de CI no tenga que adivinar dónde quedaron.
mkdirSync('cypress/reports', { recursive: true })

const copiarSiExiste = (candidatos, destino, etiqueta) => {
  const origen = candidatos.find(existsSync)
  if (!origen) {
    console.warn(`No encontré el HTML de ${etiqueta}. ¿Falló el generate?`)
    return
  }
  if (resolve(origen) !== resolve(destino)) copyFileSync(origen, destino)
}

// El plugin "awesome" de Allure puede dejarlo en allure-report/ o en
// allure-report/awesome/ según la versión.
copiarSiExiste(
  ['allure-report/index.html', 'allure-report/awesome/index.html'],
  'cypress/reports/allure-single.html',
  'Allure'
)

copiarSiExiste(
  ['cypress/reports/mochawesome-index.html', 'cypress/reports/mochawesome/index.html'],
  'cypress/reports/mochawesome-index.html',
  'Mochawesome'
)

console.log('\n─────────────────────────────────────────')
console.log(' Reportes generados:')
console.log('  Mochawesome    : cypress/reports/mochawesome-index.html')
console.log('  Allure (1 file): cypress/reports/allure-single.html (doble clic)')
console.log('─────────────────────────────────────────')

// 5. Recién ahora propago el resultado de la suite. Los reportes ya
//    están generados, así que el job puede fallar sin perderlos.
process.exit(cypressRun.status ?? 1)
