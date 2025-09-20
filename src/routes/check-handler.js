/**
 * Title: Check Handler
 * Description: Handler for check management
 */

// dependencies
import utilities from "../utils/utilities.js";
import lib from "../lib/data.js";
import tokenHandler from "./token-handler.js";
import { environment } from "../config/environment.js";

const handler = {};

handler.checkHandler = (requestedProperties, callback) => {
  const alowedMethods = ["get", "post", "put", "delete"];
  const requestedMethod = requestedProperties.method;

  if (alowedMethods.includes(requestedMethod)) {
    handler._check[requestedMethod](requestedProperties, callback);
  } else {
    callback(405);
  }
};

handler._check = {};
handler._check.post = (requestedProperties, callback) => {
  const protocol =
    typeof requestedProperties.body.protocol == "string" &&
    ["http", "https"].indexOf(requestedProperties.body.protocol) > -1
      ? requestedProperties.body.protocol
      : false;

  const url =
    typeof requestedProperties.body.url == "string" &&
    requestedProperties.body.url.trim().length > 0
      ? requestedProperties.body.url
      : false;

  const method =
    typeof requestedProperties.body.method == "string" &&
    ["GET", "POST", "PUT", "DELETE"].indexOf(requestedProperties.body.method) >
      -1
      ? requestedProperties.body.method
      : false;

  const successCodes =
    typeof requestedProperties.body.successCodes == "object" &&
    requestedProperties.body.successCodes instanceof Array
      ? requestedProperties.body.successCodes
      : false;

  const timeoutSeconds =
    typeof requestedProperties.body.timeoutSeconds == "number" &&
    requestedProperties.body.timeoutSeconds % 1 == 0 &&
    requestedProperties.body.timeoutSeconds >= 1 &&
    requestedProperties.body.timeoutSeconds <= 5
      ? requestedProperties.body.timeoutSeconds
      : false;

  if (protocol && url && method && successCodes && timeoutSeconds) {
    const token =
      typeof requestedProperties.headersObject.token == "string"
        ? requestedProperties.headersObject.token
        : false;

    lib.read("tokens", token, (err, tokenData) => {
      if (!err) {
        let phone = utilities.parseJson(tokenData).phone;
        lib.read("users", phone, (err, userData) => {
          if (!err) {
            tokenHandler._token.verify(token, phone, (tokenIsValid) => {
              if (tokenIsValid) {
                let userObject = utilities.parseJson(userData);
                let userChecks =
                  typeof userObject.checks == "object" &&
                  userObject.checks instanceof Array
                    ? userObject.checks
                    : [];
                if (userChecks.length < environment.maxChecksLimit) {
                  const checkId = utilities.createRandomString(20);
                  const checkObject = {
                    id: checkId,
                    protocol,
                    method,
                    url,
                    timeoutSeconds,
                    successCodes,
                    phone,
                  };
                  lib.create("checks", checkId, checkObject, (err) => {
                    if (!err) {
                      userObject.checks = userChecks;
                      userObject.checks.push(checkId);
                      lib.update("users", phone, userObject, (err) => {
                        if (!err) {
                          callback(200, checkObject);
                        } else {
                          callback(500, {
                            message: "check cant be created! server side error",
                          });
                        }
                      });
                    } else {
                      callback(500, {
                        message: "check cant be created! server side error",
                      });
                    }
                  });
                } else {
                  callback(401, {
                    message: "user already reached max check limit",
                  });
                }
              } else {
                callback(403, {
                  message: "authentication failure",
                });
              }
            });
          } else {
            callback(500, {
              message: "authentication failure",
            });
          }
        });
      } else {
        callback(404, {
          message: "token not found!",
        });
      }
    });
  } else {
    callback(400, {
      error: "You have problem in your request!",
    });
  }
};

handler._check.get = (requestedProperties, callback) => {
  const id =
    typeof requestedProperties.queryStringObject.id == "string" &&
    requestedProperties.queryStringObject.id.trim().length > 0
      ? requestedProperties.queryStringObject.id.trim()
      : false;
  if (id) {
    lib.read("checks", id, (err, checkData) => {
      if (!err) {
        const token =
          typeof requestedProperties.headersObject.token == "string"
            ? requestedProperties.headersObject.token
            : false;

        tokenHandler._token.verify(
          token,
          utilities.parseJson(checkData).phone,
          (tokenIsValid) => {
            if (tokenIsValid) {
              callback(200, utilities.parseJson(checkData));
            } else {
              callback(403, {
                message: "authentication failure",
              });
            }
          }
        );
      } else {
        callback(500, {
          message: "you have a problem in your request!",
        });
      }
    });
  } else {
    callback(404, {
      message: "invalid phone",
    });
  }
};

handler._check.put = (requestedProperties, callback) => {
  const id =
    typeof requestedProperties.body.id == "string" &&
    requestedProperties.body.id.trim().length === 20
      ? requestedProperties.body.id.trim()
      : false;

  const protocol =
    typeof requestedProperties.body.protocol == "string" &&
    ["http", "https"].indexOf(requestedProperties.body.protocol) > -1
      ? requestedProperties.body.protocol
      : false;

  const url =
    typeof requestedProperties.body.url == "string" &&
    requestedProperties.body.url.trim().length > 0
      ? requestedProperties.body.url
      : false;

  const method =
    typeof requestedProperties.body.method == "string" &&
    ["GET", "POST", "PUT", "DELETE"].indexOf(requestedProperties.body.method) >
      -1
      ? requestedProperties.body.method
      : false;

  const successCodes =
    typeof requestedProperties.body.successCodes == "object" &&
    requestedProperties.body.successCodes instanceof Array
      ? requestedProperties.body.successCodes
      : false;

  const timeoutSeconds =
    typeof requestedProperties.body.timeoutSeconds == "number" &&
    requestedProperties.body.timeoutSeconds % 1 == 0 &&
    requestedProperties.body.timeoutSeconds >= 1 &&
    requestedProperties.body.timeoutSeconds <= 5
      ? requestedProperties.body.timeoutSeconds
      : false;

  if (id) {
    if (protocol || url || method || successCodes || timeoutSeconds) {
      lib.read("checks", id, (err, checkData) => {
        if (!err) {
          const token =
            typeof requestedProperties.headersObject.token == "string"
              ? requestedProperties.headersObject.token
              : false;

          tokenHandler._token.verify(
            token,
            utilities.parseJson(checkData).phone,
            (tokenIsValid) => {
              if (tokenIsValid) {
                const updateCheckObject = { ...utilities.parseJson(checkData) };

                if (protocol) {
                  updateCheckObject.protocol = protocol;
                }
                if (url) {
                  updateCheckObject.url = url;
                }
                if (method) {
                  updateCheckObject.method = method;
                }

                if (successCodes) {
                  updateCheckObject.successCodes = successCodes;
                }

                if (timeoutSeconds) {
                  updateCheckObject.timeoutSeconds = timeoutSeconds;
                }

                lib.update("checks", id, updateCheckObject, (err) => {
                  if (!err) {
                    callback(200, {
                      message: "check updated successfully!",
                    });
                  } else {
                    callback(500, {
                      message: "server side error",
                    });
                  }
                });
              } else {
                callback(403, {
                  message: "authentication failure",
                });
              }
            }
          );
        } else {
          callback(500, {
            message: "you have a problem in your request!",
          });
        }
      });
    } else {
      callback(500, {
        message:
          "check cant be updated! You have to provide at least one field to update",
      });
    }
  } else {
    callback(500, {
      message: "you have a problem in your request!",
    });
  }
};

handler._check.delete = (requestedProperties, callback) => {
  const id =
    typeof requestedProperties.queryStringObject.id == "string" &&
    requestedProperties.queryStringObject.id.trim().length > 0
      ? requestedProperties.queryStringObject.id.trim()
      : false;
  if (id) {
    lib.read("checks", id, (err, checkData) => {
      if (!err) {
        const token =
          typeof requestedProperties.headersObject.token == "string"
            ? requestedProperties.headersObject.token
            : false;

        tokenHandler._token.verify(
          token,
          utilities.parseJson(checkData).phone,
          (tokenIsValid) => {
            if (tokenIsValid) {
              // delete check
              lib.delete("checks", id, (err) => {
                if (!err) {
                  // delete checkid from userdata
                  lib.read(
                    "users",
                    utilities.parseJson(checkData).phone,
                    (err, userData) => {
                      if (!err && userData) {
                        let userObject = utilities.parseJson(userData);
                        let userChecks =
                          typeof userObject.checks === "object" &&
                          userObject.checks instanceof Array
                            ? userObject.checks
                            : [];
                        const checkIndex = userChecks.indexOf(id);
                        if (checkIndex > -1) {
                          userChecks.splice(checkIndex, 1);

                          userObject.checks = userChecks;

                          // update user
                          lib.update(
                            "users",
                            userObject.phone,
                            userObject,
                            (err) => {
                              if (!err) {
                                callback(200, {
                                  message: "check deleted successfully!",
                                });
                              }
                            }
                          );
                        }
                      } else {
                        callback(500, {
                          message: "server side error",
                        });
                      }
                    }
                  );
                }
              });
            } else {
              callback(403, {
                message: "authentication failure",
              });
            }
          }
        );
      } else {
        callback(500, {
          message: "you have a problem in your request!",
        });
      }
    });
  } else {
    callback(404, {
      message: "invalid phone",
    });
  }
};

export default handler;
