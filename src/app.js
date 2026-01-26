import express, { urlencoded } from 'express';
import logger from '#config/logger.js';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser'; 
import router from '#routes/auth.routes.js';
import { securityMiddleware } from './middleware/security.middleware.js';


const app = express();

app.use(securityMiddleware);
app.use(helmet());
app.use(express.json());
app.use(urlencoded({ extended: true })); // Allows to parse URL-encoded bodies
app.use(cookieParser());

// HTTP request logger middleware
app.use(morgan('combined',  {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}))
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  logger.info('Received request on root endpoint');
  res.send('Hello from acquisition API!');
});

app.get('/health', (req, res) => {
  res.status(200).json({status: 'OK', timestamp: new Date().toISOString(), uptime: process.uptime()});
});

app.get('/api',  (req, res) => {
    res.status(200).json({message: 'Acquiquisition API is running!'});
})
app.use('/api/auth', router);

export default app;
