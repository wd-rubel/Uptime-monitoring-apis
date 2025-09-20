/*
 * Title: Handle Request Response
 * Description: Request & response management functions
 */

import url from "url";
import { StringDecoder } from "string_decoder";
import routes from "../routes.js";
import notFoundHandler from "../routes/not-found-handler.js";
import utilities from "./utilities.js";

// module scafolding
const handler = {};

handler.handleReqRes = (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.path;
  const trimedPath = path.split("?")[0].replace(/^\/+/, "");
  const method = req.method.toLowerCase();
  const queryStringObject = parsedUrl.query;
  const headersObject = req.headers;

  const requestedProperties = {
    parsedUrl,
    path,
    trimedPath,
    method,
    queryStringObject,
    headersObject,
  };

  const decoder = new StringDecoder("utf8");
  let realData = "";

  const choosenHandler = routes[trimedPath]
    ? routes[trimedPath]
    : notFoundHandler.notFoundHandler;

  req.on("data", (buffer) => {
    realData += decoder.write(buffer);
  });

  req.on("end", () => {
    realData += decoder.end();

    requestedProperties.body = utilities.parseJson(realData);

    choosenHandler(requestedProperties, (statusCode, payLoad) => {
      statusCode = typeof statusCode === "number" ? statusCode : 500;
      payLoad = typeof payLoad === "object" ? payLoad : {};
      const payLoadString = JSON.stringify(payLoad);

      // finally send response
      res.setHeader("Content-Type", "application/json");
      res.writeHead(statusCode);
      res.end(payLoadString);
    });
  });
};

export default handler;
