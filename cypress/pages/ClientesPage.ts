export class ClientesPage {
    // Rediseño de Serenity (lo detecté en dic. 2026): Clientes abre en una vista "Lista"
    // y la grilla con columnas quedó detrás del botón "Tabla".
    private botonVistaTabla = '.s-ProCustomersPage label[for$="_view_table"]'
    private radioVistaTabla = '.s-ProCustomersPage input[id$="_view_table"]'

    // Selectores base
    private grilla = '.s-ProCustomerGrid'
    private searchBox = 'input.s-QuickSearchInput'
    private newClientButton = '.add-button'

    // Filtros (ahora adentro de un panel desplegable)
    private botonFiltros = '.s-ProCustomerGrid .quick-filters-toggle'
    private filtroPais = 'div.quick-filter-item[data-qffield="Country"]'
    private filtroCiudad = 'div.quick-filter-item[data-qffield="City"]'
    private contadorRegistros = 'span.slick-pg-stat'

    // Headers de grilla
    private headerID = 'div.slick-header-column[data-id="CustomerID"]'
    private headerEmpresa = 'div.slick-header-column[data-id="CompanyName"]'

    // Grilla
    // La grilla nueva tiene columnas fijas: cada cliente se dibuja como dos
    // .slick-row, una en el panel fijo y otra en el que scrollea. Para no
    // contar doble, tomo solo la fila que contiene la celda del ID (l0).
    private grillaFilas = '.s-ProCustomerGrid div.slick-row:has(div.slick-cell.l0)'
    private grillaColumnas = '.s-ProCustomerGrid .slick-header-column'

    verTabla() {
        cy.get(this.botonVistaTabla).click()
        cy.get(this.radioVistaTabla).should('be.checked')
    }

    verificarVisible() {
        return cy.get(this.grilla).should('be.visible')
    }

    getContadorRegistros() {
        return cy.get(this.contadorRegistros)
    }

    getGrillaFilas() {
        return cy.get(this.grillaFilas)
    }

    getColumnas() {
        return cy.get(this.grillaColumnas)
    }

    getCeldaID(id: string) {
        return cy.contains(`${this.grilla} div.slick-cell.l0`, id)
    }

    // Todas las celdas visibles de una columna, de arriba hacia abajo.
    // Empresa a veces está en el panel fijo y a veces no, así que busco
    // la celda en toda la grilla y no adentro de una fila.
    getCeldasColumna(colIndex: number) {
        return cy.get(`${this.grilla} div.slick-cell.l${colIndex}`)
    }

    getEmpresas() {
        return this.getCeldasColumna(1)
    }

    ordenarPorID() {
        cy.get(this.headerID).click()
    }
    
    ordenarPorEmpresa() {
        cy.get(this.headerEmpresa).click()
    }
    
    getPrimerIDVisible() {
        return cy.get(this.grillaFilas).first().find('div.slick-cell.l0')
    }
    
    getPrimerValorColumna(colIndex: number) {
        return this.getCeldasColumna(colIndex).first()
    }

    abrirFiltros() {
        cy.get(this.botonFiltros).then(($boton) => {
            if ($boton.attr('aria-expanded') !== 'true') cy.wrap($boton).click()
        })
        cy.get(this.filtroPais).should('be.visible')
    }

    filtrarPorPais(pais: string) {
        this.abrirFiltros()
        cy.get(this.filtroPais).find('.select2-choice').click()
        cy.get('.select2-results').contains(pais).click()
    }
    
    filtrarPorCiudad(ciudad: string) {
        this.abrirFiltros()
        cy.get(this.filtroCiudad).find('.select2-choice').click()
        cy.get('.select2-results').contains(ciudad).click()
    }
    
    limpiarFiltroPais() {
        cy.get(this.filtroPais).find('abbr.select2-search-choice-close').click()
    }

    buscar(texto: string) {
        cy.get(this.searchBox).clear().type(texto, { delay: 50 })
    }
    
    limpiarBusqueda() {
        cy.get(this.searchBox).clear()
    }

    // ===== VALIDACIÓN DE DATOS =====

    /**
     * Opción A: lee los datos directo del API interno de SlickGrid.
     * SlickGrid guarda los 91 registros en memoria — solo renderiza los visibles.
     * Con cy.window() accedemos al objeto grid y leemos .getData().getItems().
     * Sin scroll, sin DOM, sin timings.
     */
    leerDatosDesdeSlickGrid(): Cypress.Chainable<Record<string, Record<string, string>>> {
        this.verificarVisible()
        this.getGrillaFilas().should('exist')
    
        return cy.window().then((win: any) => {
            const el = win.document.querySelector(this.grilla)
            if (!el) throw new Error(`Container ${this.grilla} no encontrado`)
    
            const widget = win.Serenity.tryGetWidget(el)
            if (!widget?.slickGrid) throw new Error('SlickGrid instance no encontrada')
    
            const grid = widget.slickGrid
            const items = grid.getData().getItems()
            const clientes: Record<string, Record<string, string>> = {}
    
            for (const item of items) {
                const id = (item.CustomerID || '').trim()
                if (!id) continue
    
                clientes[id] = {
                    id,
                    empresa: (item.CompanyName || '').trim(),
                    contacto: (item.ContactName || '').trim(),
                    titulo: (item.ContactTitle || '').trim(),
                    region: (item.Region || '').trim(),
                    codigoPostal: (item.PostalCode || '').trim(),
                    pais: (item.Country || '').trim(),
                    ciudad: (item.City || '').trim(),
                    telefono: (item.Phone || '').trim(),
                    fax: (item.Fax || '').trim(),
                    representantes: Array.isArray(item.Representatives)
                    ? item.Representatives.join(', ')
                    : String(item.Representatives ?? '').trim(),
                }
            }
    
            return clientes
        })
    }
}