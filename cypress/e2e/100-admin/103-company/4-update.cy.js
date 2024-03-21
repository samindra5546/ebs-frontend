/// <reference types="cypress" />

const COMPANY_URL = Cypress.env('BASE_URL') + '/company';
const COMPANY_LIST_API = '/api/Company/GetAll*';
const COMPANY_GET_API = '/api/Company/Get/*';
const COMPANY_UPDATE_API = '/api/Company/Update';

describe('Company Edit', () => {
  before(() => {
    cy.restoreLocalStorageState();
    cy.intercept('GET', COMPANY_LIST_API).as('getAllList');
    cy.intercept('GET', COMPANY_GET_API).as('getById');
    cy.intercept('PUT', COMPANY_UPDATE_API).as('editItem');
    cy.visit(COMPANY_URL);
  });

  it('should update an company if it exists', () => {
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
                  cy.get('button[title="Edit"]').click({ force: true });
                });

              cy.get('button[type="submit"]').contains('Update').click();

              cy.wait('@editItem').then((interception) => {
                expect(interception.response.statusCode).to.eq(200);
              });
            } else {
              cy.log(`${company.name} does not exist.`);
            }
          });
        }
      });
    });
  });
});
