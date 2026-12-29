import { ClientesPage } from '../../pages/ClientesPage'

describe('UI avanzada', () => {
    const clientesPage = new ClientesPage()

    beforeEach(() => {
        cy.login()
    })

    context('file upload — imagen de producto', () => {
        it('should upload an image to a product', () => {
            cy.visit('/Northwind/Product')
            cy.get('div.slick-row').should('have.length.greaterThan', 0)
        
            cy.contains('a.s-EditLink', 'Aniseed Syrup').click()
            cy.get('.field.ProductImage').should('be.visible')
        
            // Antes del upload: botón eliminar está disabled
            cy.get('.field.ProductImage .delete-button').should('have.class', 'disabled')
        
            cy.intercept('POST', '/File/TemporaryUpload', {
                statusCode: 200,
                body: {
                    TemporaryFile: 'temporary/test-image.png',
                    Size: 2440,
                    IsImage: true,
                    Width: 85,
                    Height: 130
                }
            }).as('fileUpload')
        
            cy.get('.field.ProductImage input[type="file"]').selectFile(
                'cypress/fixtures/test-image.png',
                { force: true }
            )
        
            cy.wait('@fileUpload')
        
            // Después del upload: thumbnail aparece y botón eliminar se habilita
            cy.get('.field.ProductImage a.thumb').should('have.attr', 'title', 'test-image.png')
            cy.get('.field.ProductImage .delete-button').should('not.have.class', 'disabled')
        })
    })

    context('drag and drop — agrupación de columnas', () => {
        it('should verify initial grouping state', () => {
            cy.visit('/Samples/Grouping/DragDrop')
            cy.get('div.slick-row').should('have.length.greaterThan', 0)
    
            // 2 agrupaciones pre-cargadas. Las busco por data-id y no por texto:
            // la app cambió la traducción ("envío" → "entrega") y el test se rompía.
            cy.get('.slick-grouping-panel .slick-dropped-grouping').should('have.length', 2)
            cy.get('.slick-dropped-grouping[data-id="ShipCountry"]').should('be.visible')
            cy.get('.slick-dropped-grouping[data-id="ShipCity"]').should('be.visible')
    
            // Grupos visibles en la grilla
            cy.contains('.slick-group', 'Argentina').should('exist')
        })
    
        it('should remove a grouping by clicking the remove button', () => {
            cy.visit('/Samples/Grouping/DragDrop')
            cy.get('div.slick-row').should('have.length.greaterThan', 0)
            cy.get('.slick-grouping-panel .slick-dropped-grouping').should('have.length', 2)
    
            // Remover la agrupación por ciudad clickeando la X
            cy.get('.slick-dropped-grouping[data-id="ShipCity"] .slick-groupby-remove').click()
    
            // Ahora solo 1 agrupación
            cy.get('.slick-grouping-panel .slick-dropped-grouping').should('have.length', 1)
            cy.get('.slick-dropped-grouping[data-id="ShipCountry"]').should('be.visible')
            cy.get('.slick-dropped-grouping[data-id="ShipCity"]').should('not.exist')
        })
    })

    context('editor de texto enriquecido — notas de cliente', () => {
        const editor = '.s-ProCustomerDialog .ProseMirror'
        const botonNegrita = '.s-ProCustomerDialog .s-comment-editor-tools button:has(.fa-bold)'

        beforeEach(() => {
            cy.visit('/Northwind/Customer')
            clientesPage.verTabla()
            clientesPage.getCeldaID('ANATR').click()

            // Al entrar, la app abre el detalle de ALFKI. Espero a que cargue
            // ANATR antes de editar, si no termino en el cliente equivocado.
            cy.get('.pro-details').should('contain', 'ANATR')
            cy.contains('.pro-details button', 'Editar').click()
            cy.get('.s-ProCustomerDialog .field.CustomerID input').should('have.value', 'ANATR')

            cy.get('.s-ProCustomerDialog a[data-tabkey="Notes"]').click()
            cy.get(editor).should('be.visible')
        })
    
        it('should type text in the contenteditable editor', () => {
            cy.get(editor)
                .should('have.attr', 'contenteditable', 'true')
                .click()
                .type('Nota de prueba automatizada')
    
            cy.get(editor)
                .should('contain', 'Nota de prueba automatizada')
        })
    
        it('should apply bold via toolbar button', () => {
            cy.get(editor).click().type('texto en negrita')
            cy.get(editor).type('{selectall}')
    
            cy.get(botonNegrita).click()
    
            // El editor nuevo ya no marca el botón como activo: verifico el HTML
            cy.get(`${editor} strong`)
                .should('contain', 'texto en negrita')
        })
    
        it('should apply italic via keyboard shortcut', () => {
            cy.get(editor).click().type('texto en cursiva')
            cy.get(editor).type('{selectall}')
    
            // Ctrl+I para cursiva
            cy.get(editor).type('{ctrl+i}')
    
            // Verificar el HTML generado
            cy.get(`${editor} em`)
                .should('contain', 'texto en cursiva')
        })
    
        it('should combine multiple formats', () => {
            // Escribir texto normal primero
            cy.get(editor).click().type('normal ')
    
            // Activar negrita, escribir, desactivar
            cy.get(botonNegrita).click()
            cy.get(editor).type('negrita ')
            cy.get(botonNegrita).click()
    
            // Escribir más texto normal
            cy.get(editor).type('normal de nuevo')
    
            // Verificar estructura: solo "negrita" está en <strong>
            cy.get(`${editor} strong`)
                .should('have.length', 1)
                .and('contain', 'negrita')
    
            cy.get(editor)
                .should('contain', 'normal')
                .and('contain', 'normal de nuevo')
        })
    })
})