/// <reference types="cypress" />

const COMPANY_URL = Cypress.env('BASE_URL') + '/company';
const COMPANY_ADD_API = '/api/Company/Add';

describe('Company Add', () => {
  before(() => {
    cy.restoreLocalStorageState();
    cy.intercept('POST', COMPANY_ADD_API).as('addNew');
    cy.visit(COMPANY_URL);
  });

  it('should add new company successfully', () => {
    cy.fixture('company').then((company) => {
      cy.get('form#company-form').should('exist');

      cy.get('input[name="name"]').click().type(company.name);
      cy.get('textarea[name="addressFirstLine"]')
        .click()
        .type(company.addressFirstLine);
      cy.get('textarea[name="addressSecondLine"]')
        .click()
        .type(company.addressSecondLine);
      cy.get('input[name="email"]').click().type(company.email);
      cy.get('input[name="phone"]').click().type(company.phone);

      cy.get('select[name="organizationId"] option')
        .last()
        .then(($lastOption) => {
          cy.get('select[name="organizationId"]').select($lastOption.text());
        });

      cy.fixture('assets/dummy-image.png', null).as('dummyImage');

      cy.get('div[name="logo"] label.dropzone__selector').selectFile(
        '@dummyImage'
      );

      cy.get('button[type="submit"]').contains('Save').click();

      cy.wait('@addNew').then((interception) => {
        expect(interception.response.statusCode).to.eq(201);
      });
    });
  });
});
