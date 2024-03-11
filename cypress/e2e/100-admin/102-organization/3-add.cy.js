/// <reference types="cypress" />

const ORGANIZATION_URL = Cypress.env('BASE_URL') + '/organization';
const ORGANIZATION_ADD_API = '/api/Organization/Add';

describe('Organization Add', () => {
  before(() => {
    cy.restoreLocalStorageState();
    cy.intercept('POST', ORGANIZATION_ADD_API).as('addNew');
    cy.visit(ORGANIZATION_URL);
  });

  it('should add new organization successfully', () => {
    cy.fixture('organization').then((organization) => {
      cy.get('form#organization-form').should('exist');

      cy.get('input[name="name"]').click().type(organization.name);
      cy.get('button[type="submit"]').contains('Save').click();

      cy.wait('@addNew').then((interception) => {
        expect(interception.response.statusCode).to.eq(201);
      });
    });
  });
});
