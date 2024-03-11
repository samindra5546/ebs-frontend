/// <reference types="cypress" />

const ORGANIZATION_URL = Cypress.env('BASE_URL') + '/organization';
const ORGANIZATION_LIST_API = '/api/Organization/GetAll*';
const ORGANIZATION_DELETE_API = '/api/Organization/Delete/*';

describe('Organization Delete', () => {
  before(() => {
    cy.restoreLocalStorageState();
    cy.intercept('GET', ORGANIZATION_LIST_API).as('getAllList');
    cy.intercept('DELETE', ORGANIZATION_DELETE_API).as('deleteItem');
    cy.visit(ORGANIZATION_URL);
  });

  it('should delete organization if exists', () => {
    cy.fixture('organization').then((organization) => {
      cy.wait('@getAllList').then((interception) => {
        const organizations = interception.response.body?.data?.data;
        expect(organizations).to.be.an('array');

        if (organizations.length > 0) {
          cy.get('input#val-search').should('exist');
          cy.get('input#val-search').click().type(organization.name);
          cy.get('button#table-search-btn').click();
          cy.wait('@getAllList').then((subInterception) => {
            const filteredOrganizations =
              subInterception.response.body?.data?.data;
            expect(filteredOrganizations).to.be.an('array');
            const organizationExists = filteredOrganizations.some(
              (org) => org.name === organization.name
            );

            if (organizationExists) {
              cy.contains('td', organization.name)
                .parents('tr')
                .within(() => {
                  cy.get('button[title="Delete"]').click();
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
                `${organization.name} does not exist or has already been deleted.`
              );
            }
          });
        }
      });
    });
  });
});
