export const environment = {
  production: false,
  keycloak: {
    issuer: 'http://localhost:8080/realms/micro-achat-realm',
    clientId: 'micro-achat-client',
    redirectUri: 'http://localhost:4200',
  },
  apiUrl: 'http://localhost:8888'
};
