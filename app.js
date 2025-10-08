const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
require('dotenv').config();

// Initialize DB connection
require('./app/config/db');

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Swagger setup
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Daily Task To-Do Planner API',
      version: '1.0.0',
      description: 'API documentation for Daily Task To-Do Planner',
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT}`,
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: [
    './app/routes/*.js',
  ],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec,{
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'To-do Planner API Documentation'
}));

// Versioned API prefix
const api = express.Router();
app.use('/api', api);

// Routes
api.use('/auth', require('./app/routes/auth.routes'));
api.use('/users', require('./app/routes/user.routes'));
api.use('/tasks', require('./app/routes/task.routes'));
api.use('/categories', require('./app/routes/category.routes'));
api.use('/labels', require('./app/routes/label.routes'));
api.use('/reminders', require('./app/routes/reminder.routes'));
api.use('/reports', require('./app/routes/report.routes'));

app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'Daily Task To-Do Planner API' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  console.log(`Swagger Documentation: http://localhost:${PORT}/api/docs`);
});

module.exports = app;
