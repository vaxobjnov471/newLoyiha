const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: "AvtoUz API",
            version: '1.0.0',
            description: 'Authentication, marketplace, premium, cart and favorites API.',
        },
        servers: [
            {
                url: process.env.API_BASE_URL || 'http://localhost:3333',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            parameters: {
                UuidId: {
                    in: 'path',
                    name: 'id',
                    required: true,
                    schema: { type: 'integer', minimum: 1 },
                },
            },
            responses: {
                Unauthorized: {
                    description: 'Authentication required or token invalid',
                },
                Forbidden: {
                    description: 'Authenticated user lacks permission',
                },
                ValidationError: {
                    description: 'Request validation failed',
                },
            },
            schemas: {
                SignupRequest: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string', minLength: 2, maxLength: 100 },
                        email: { type: 'string', format: 'email' },
                        phone: { type: 'string', example: '+998 90 123 45 67' },
                        password: { type: 'string', format: 'password', minLength: 6 },
                    },
                },
                SigninRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', format: 'email' },
                        password: { type: 'string', format: 'password' },
                    },
                },
                UserUpdateRequest: {
                    type: 'object',
                    minProperties: 1,
                    properties: {
                        name: { type: 'string', minLength: 2, maxLength: 100 },
                        email: { type: 'string', format: 'email' },
                        phone: { type: 'string', nullable: true },
                        password: { type: 'string', format: 'password', minLength: 6 },
                    },
                },
                PremiumSubscribeRequest: {
                    type: 'object',
                    required: ['planId', 'phone'],
                    properties: {
                        planId: { type: 'string', enum: ['free', 'dealer', 'business'] },
                        phone: { type: 'string', example: '+998 90 123 45 67' },
                        cardNumber: { type: 'string' },
                        cardExpiry: { type: 'string', example: '12/30' },
                        cardHolder: { type: 'string' },
                    },
                },
                CartItemRequest: {
                    type: 'object',
                    required: ['carId'],
                    properties: {
                        carId: { type: 'integer', minimum: 1 },
                        quantity: { type: 'integer', minimum: 1, maximum: 99, default: 1 },
                    },
                },
                CheckoutRequest: {
                    type: 'object',
                    required: ['customerName', 'customerPhone'],
                    properties: {
                        customerName: { type: 'string', minLength: 2 },
                        customerPhone: { type: 'string', example: '+998 90 123 45 67' },
                        note: { type: 'string', maxLength: 500 },
                    },
                },
                FavoriteRequest: {
                    type: 'object',
                    required: ['carId'],
                    properties: {
                        carId: { type: 'integer', minimum: 1 },
                    },
                },
                CarRequest: {
                    type: 'object',
                    required: ['brand', 'model', 'year', 'price', 'city', 'descriptionUz', 'descriptionEn', 'images'],
                    properties: {
                        brand: { type: 'string', maxLength: 60 },
                        model: { type: 'string', maxLength: 80 },
                        title: { type: 'string' },
                        year: { type: 'integer', minimum: 1886 },
                        price: { type: 'number', exclusiveMinimum: 0 },
                        mileage: { type: 'integer', minimum: 0 },
                        fuel: { type: 'string' },
                        transmission: { type: 'string' },
                        bodyType: { type: 'string' },
                        color: { type: 'string' },
                        city: { type: 'string' },
                        descriptionUz: { type: 'string', minLength: 10 },
                        descriptionEn: { type: 'string', minLength: 10 },
                        images: { type: 'array', items: { type: 'string', format: 'uri' } },
                    },
                },
                CarUpdateRequest: {
                    allOf: [{ $ref: '#/components/schemas/CarRequest' }],
                    required: [],
                },
                ContactRequest: {
                    type: 'object',
                    required: ['name', 'email', 'subject', 'message'],
                    properties: {
                        name: { type: 'string', minLength: 2 },
                        email: { type: 'string', format: 'email' },
                        subject: { type: 'string', minLength: 3 },
                        message: { type: 'string', minLength: 10 },
                    },
                },
            },
        },
    },
    apis: ['./router/**/*.js'],

}
const swaggerSpec = swaggerJsdoc(options);

const setupSwagger = (app) => {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

module.exports = setupSwagger;
module.exports.spec = swaggerSpec;