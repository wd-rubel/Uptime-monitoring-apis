/**
 * Title: Server
 * Description: Server related files
 */

// dependancies
import http from "http";
import handler from "../utils/handle-req-res.js";
import { environment } from "../config/environment.js";

// app object - module scafolding
const server = {};

// request handler
server.handleReqRes = handler.handleReqRes;

// create server
server.createServer = () => {
  const createdServer = http.createServer(server.handleReqRes);
  createdServer.listen(environment.port, () => {
    console.log(`server is listening on port ${environment.port}`);
  });
};

server.init = () => {
  server.createServer();
};

export default server;
