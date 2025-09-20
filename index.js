/**
 * Title: Uptime Monitoring
 * Description: A REST API to monitor up or down time of user defined links
 */

// dependencies
import server from './src/lib/server.js';
import worker from './src/lib/worker.js';

// app object - module scafolding
const app = {};

app.init = () => {
  // initialize the server init
  server.init();

  // initialize the worker init
  worker.init();
}

app.init();
