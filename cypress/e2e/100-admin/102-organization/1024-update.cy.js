/// <reference types="cypress" />

const ORGANIZATION_URL = Cypress.env('BASE_URL') + '/organization';
const ORGANIZATION_LIST_API = '/api/Organization/GetAll*';
const ORGANIZATION_GET_API = '/api/Organization/Get/*';
const ORGANIZATION_UPDATE_API = '/api/Organization/Update';

describe('Organization Edit', () => {
  before(() => {
    cy.restoreLocalStorageState();
    cy.intercept('GET', ORGANIZATION_LIST_API).as('getAllList');
    cy.intercept('GET', ORGANIZATION_GET_API).as('getById');
    cy.intercept('PUT', ORGANIZATION_UPDATE_API).as('editItem');
    cy.visit(ORGANIZATION_URL);
  });

  it('should update an organization if it exists', () => {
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
                  cy.get('button[title="Edit"]').click();
                });

              cy.get('button[type="submit"]').contains('Update').click();

              cy.wait('@editItem').then((interception) => {
                expect(interception.response.statusCode).to.eq(200);
              });
            } else {
              cy.log(`${organization.name} does not exist.`);
            }
          });
        }
      });
    });
  });
});
