
'use strict';

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

const apiRoutes = require('./routes/api.js');
const fccTestingRoutes = require('./routes/fcctesting.js');
const runner = require('./test-runner');
const myDB = require('./database.js');

const app = express();

app.use('/public', express.static(process.cwd() + '/public'));
app.use(cors({ origin: '*' }));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.route('/:project/')
  .get(function (req, res) {
    res.sendFile(process.cwd() + '/views/issue.html');
  });

app.route('/')
  .get(function (req, res) {
    res.sendFile(process.cwd() + '/views/index.html');
  });

async function startServer() {
  const db = await myDB();

  fccTestingRoutes(app);
  apiRoutes(app, db);

  app.use(function (req, res) {
    res.status(404).type('text').send('Not Found');
  });

  return new Promise((resolve, reject) => {
    const listener = app.listen(process.env.PORT || 3000, function () {
      console.log('Your app is listening on port ' + listener.address().port);
      resolve(listener);
    });

    listener.on('error', reject);
  });
}

if (require.main === module) {
  startServer()
    .then(() => {
      if (process.env.NODE_ENV === 'test') {
        runner.run();
      }
    })
    .catch(err => {
      console.error('Server startup error:', err);
      process.exit(1);
    });
}

module.exports = {
  app,
  startServer
};
