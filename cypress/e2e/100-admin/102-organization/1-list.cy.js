/// <reference types="cypress" />

const ORGANIZATION_URL = Cypress.env('BASE_URL') + '/organization';
const ORGANIZATION_LIST_API = '/api/Organization/GetAll*';

describe('Organization List', () => {
  before(() => {
    cy.restoreLocalStorageState();
    cy.intercept('GET', ORGANIZATION_LIST_API).as('getAllList');
    cy.visit(ORGANIZATION_URL);
  });

  it('should correctly reflect organizations in the table based on API response', () => {
    cy.wait('@getAllList').then((interception) => {
      const organizations = interception.response.body?.data?.data;

      expect(organizations).to.be.an('array');

      if (organizations.length > 0) {
        cy.get('table.table-container tbody td').should('exist');
      } else {
        cy.get('table.table-container tbody tr td')
          .find('div')
          .contains('No data available.');
      }
    });
  });
});
