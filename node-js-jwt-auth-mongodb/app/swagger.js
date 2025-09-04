const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Bezkoder Node.js JWT Auth API",
      version: "1.0.0",
      description: "API documentation for JWT authentication with MongoDB",
    },
    servers: [
      {
        url: `http://${process.env.HOST || "localhost"}:${process.env.PORT || 8080}`,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "apiKey",
          in: "header",
          name: "x-access-token", // explicitly instruct Swagger to use x-access-token
          description: "Provide the JWT token",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./app/routes/*.js"], // scan route files for documentation
};

const specs = swaggerJsDoc(options);

module.exports = { swaggerUi, specs };

