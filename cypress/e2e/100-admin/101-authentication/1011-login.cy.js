/// <reference types="cypress" />

const GET_USER_API = '/api/User/GetUserInfobyToken';
const LOGIN_API = '/api/Login/user-login';

describe('Login Process Verification', () => {
  before(() => {
    cy.intercept('GET', GET_USER_API).as('getUserInfo');
    cy.intercept('POST', LOGIN_API).as('loginRequest');
    cy.visit(Cypress.env('BASE_URL'));
  });

  after(() => {
    cy.saveLocalStorageState();
  });

  it('should login successfully and navigate to homepage', () => {
    cy.fixture('loginUser').then((loginUser) => {
      cy.wait('@getUserInfo').then((interception) => {
        expect(interception.response.statusCode).to.eq(401);
      });

      cy.url().should('equal', `${Cypress.env('BASE_URL')}/login`);
      cy.get('input[name="email"]').click().type(loginUser.email);
      cy.get('input[name="password"]').click().type(loginUser.password);
      cy.get('button[type="submit"]').contains('Login').click();
      cy.wait('@loginRequest').its('response.statusCode').should('eq', 200);

      cy.get('nav').should('exist');
      cy.wait('@getUserInfo').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body?.data?.email).to.equal(
          loginUser.email
        );
      });
      cy.url().should((url) => {
        expect(url.replace(/\/$/, '')).to.equal(
          Cypress.env('BASE_URL').replace(/\/$/, '')
        );
      });
    });
  });
});
