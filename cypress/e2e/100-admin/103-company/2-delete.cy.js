/// <reference types="cypress" />

const COMPANY_URL = Cypress.env('BASE_URL') + '/company';
const COMPANY_LIST_API = '/api/Company/GetAll*';
const COMPANY_DELETE_API = '/api/Company/Delete/*';

describe('Company Delete', () => {
  before(() => {
    cy.restoreLocalStorageState();
    cy.intercept('GET', COMPANY_LIST_API).as('getAllList');
    cy.intercept('DELETE', COMPANY_DELETE_API).as('deleteItem');
    cy.visit(COMPANY_URL);
  });

  it('should delete company if exists', () => {
    cy.fixture('company').then((company) => {
      cy.wait('@getAllList').then((interception) => {
        const companys = interception.response.body?.data?.data;
        expect(companys).to.be.an('array');

        if (companys.length > 0) {
          cy.get('input#val-search').should('exist');
          cy.get('input#val-search').click().type(company.name);
          cy.get('button#table-search-btn').click();
          cy.wait('@getAllList').then((subInterception) => {
            const filteredCompanys = subInterception.response.body?.data?.data;
            expect(filteredCompanys).to.be.an('array');
            const companyExists = filteredCompanys.some(
              (org) => org.name === company.name
            );

            if (companyExists) {
              cy.contains('td', company.name)
                .parents('tr')
                .within(() => {
                  cy.get('button[title="Delete"]').click({ force: true });
                });

              cy.get(
                'div[aria-labelledby="swal2-title"][aria-describedby="swal2-html-container"]'
              ).then(() => {
                cy.get('button.swal2-confirm')
                  .contains('Yes, delete it!')
                  .click();
              });

              cy.wait('@deleteItem').then((subInterception) => {
                expect(subInterception.response.statusCode).to.eq(200);
              });
            } else {
              cy.log(
                `${company.name} does not exist or has already been deleted.`
              );
            }
          });
        }
      });
    });
  });
});
