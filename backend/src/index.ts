import config from './config';
import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import bodyParser from 'body-parser';
import cors from 'cors';
import routes from './routes';
import cookieParser from 'cookie-parser';
import logger from './util/logger';
import { ForbiddenException } from './util/exceptions/ForbiddenException';


// fo2 lzm nzabet helmet and cors , lzm ykoono impor from nafs 2smon

const app = express();

// config helmet
app.use(helmet());

// config body parser
app.use(bodyParser.json()); // always accept l body l bkoon type ta3ola json
app.use(bodyParser.urlencoded({ extended: true })); // 3mal encoding lal Query parameters l bkono bl url

// config cors
app.use(
  cors({

    origin: "https://manglystore.netlify.app",

    credentials: true

  })
)

// add middlewares


// cookie parser
app.use(cookieParser());

// config routes
app.use('/', routes);


app.use((err: Error, req: Request, res: Response, next: NextFunction) => {

  logger.error({
    message: err.message,
    stack: err.stack,
    name: err.name,
  });

  const status =
    err instanceof ForbiddenException ? 403 :
    500;

  res.status(status).json({
    message: err.message
  });
});



// config 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not Found" });
});

app.listen(config.port, config.host, async () => {
  logger.info(`Server is running on http://${config.host}:${config.port}`);
});