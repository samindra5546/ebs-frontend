/// <reference types="cypress" />

const COMPANY_URL = Cypress.env('BASE_URL') + '/company';
const COMPANY_LIST_API = '/api/Company/GetAll*';

describe('Company List', () => {
  before(() => {
    cy.restoreLocalStorageState();
    cy.intercept('GET', COMPANY_LIST_API).as('getAllList');
    cy.visit(COMPANY_URL);
  });

  it('should correctly reflect companys in the table based on API response', () => {
    cy.wait('@getAllList').then((interception) => {
      const companys = interception.response.body?.data?.data;

      expect(companys).to.be.an('array');

      if (companys.length > 0) {
        cy.get('table.table-container tbody td').should('exist');
      } else {
        cy.get('table.table-container tbody tr td')
          .find('div')
          .contains('No data available.');
      }
    });
  });
});
