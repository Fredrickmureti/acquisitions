import express, { urlencoded } from 'express';
import logger from '#config/logger.js';
import helmet from 'helmet';
import morgan from 'morgan';
const app = express();

app.use(helmet());
app.use(express.json());
app.use(urlencoded({ extended: true })); // Allows to parse URL-emncoded bodies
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

export default app;
