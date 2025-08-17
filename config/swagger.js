const swaggerJSDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Education Management API",
      version: "1.0.0",
      description:
        "A comprehensive education management system API with role-based authentication",
      contact: {
        name: "API Support",
        email: "support@education-api.com",
      },
    },
    servers: [
      {
        url: process.env.API_URL || "http://localhost:3000",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            _id: { type: "string" },
            username: { type: "string" },
            email: { type: "string" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            role: {
              type: "string",
              enum: ["admin", "teacher", "student"],
            },
            isActive: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Profile: {
          type: "object",
          properties: {
            _id: { type: "string" },
            user: { type: "string" },
            avatar: { type: "string" },
            bio: { type: "string" },
            dateOfBirth: { type: "string", format: "date" },
            phone: { type: "string" },
            address: {
              type: "object",
              properties: {
                street: { type: "string" },
                city: { type: "string" },
                state: { type: "string" },
                country: { type: "string" },
                zipCode: { type: "string" },
              },
            },
            studentId: { type: "string" },
            employeeId: { type: "string" },
            department: { type: "string" },
            skills: {
              type: "array",
              items: { type: "string" },
            },
          },
        },
        Course: {
          type: "object",
          properties: {
            _id: { type: "string" },
            title: { type: "string" },
            description: { type: "string" },
            courseCode: { type: "string" },
            credits: { type: "number" },
            duration: { type: "number" },
            teacher: { type: "string" },
            category: { type: "string" },
            level: {
              type: "string",
              enum: ["beginner", "intermediate", "advanced"],
            },
            startDate: { type: "string", format: "date" },
            endDate: { type: "string", format: "date" },
            isActive: { type: "boolean" },
          },
        },
        Result: {
          type: "object",
          properties: {
            _id: { type: "string" },
            student: { type: "string" },
            course: { type: "string" },
            overallGrade: { type: "string" },
            overallPercentage: { type: "number" },
            status: {
              type: "string",
              enum: ["pass", "fail", "incomplete"],
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            error: { type: "string" },
            message: { type: "string" },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./routes/*.js"], // paths to files containing OpenAPI definitions
};

const swaggerSpecs = swaggerJSDoc(options);

module.exports = {
  swaggerSpecs,
  swaggerUi,
};
