describe('Roamio — Application', () => {
    it('should display the application homepage', () => {
        cy.visit('/');

        cy.contains('h1', 'Get started').should('be.visible');
    });
});