/**
 * Title: Token Handler
 * Description: Handler for user management
 */

// dependencies
import utilities from "../utils/utilities.js";
import lib from "../lib/data.js";

const handler = {};

handler.tokenHandler = (requestedProperties, callback) => {
  const alowedMethods = ["get", "post", "put", "delete"];
  const requestedMethod = requestedProperties.method;

  if (alowedMethods.includes(requestedMethod)) {
    handler._token[requestedMethod](requestedProperties, callback);
  } else {
    callback(405);
  }
};

handler._token = {};
handler._token.post = (requestedProperties, callback) => {
  const user = requestedProperties.body;

  const phone =
    typeof user.phone === "string" && user.phone.trim().length > 0
      ? user.phone.trim()
      : false;
  const password =
    typeof user.password === "string" && user.password.trim().length > 0
      ? user.password.trim()
      : false;

  if (phone && password) {
    lib.read("users", phone, (err, user) => {
      if (!err) {
        const hasehdPassword = utilities.hash(password);

        if (hasehdPassword === utilities.parseJson(user).password) {
          const tokenId = utilities.createRandomString(20);
          const expires = Date.now() + 60 * 60 * 1000;

          const tokenObject = {
            id: tokenId,
            expires,
            phone,
          };

          lib.create("tokens", tokenId, tokenObject, (err) => {
            if (!err) {
              callback(200, {
                message: "token created successfully!",
              });
            } else {
              callback(500, {
                message: "token cant be created!",
              });
            }
          });
        } else {
          callback(500, {
            message: "invalid user authentication!",
          });
        }
      } else {
        callback(500, {
          message: "invalid user authentication!",
        });
      }
    });
  } else {
    callback(500, {
      message: "token cant be created! Fillup all required fields.",
    });
  }
};

handler._token.get = (requestedProperties, callback) => {
  const id =
    typeof requestedProperties.queryStringObject.id === "string" &&
    requestedProperties.queryStringObject.id.trim().length == 20
      ? requestedProperties.queryStringObject.id.trim()
      : false;

  if (id) {
    lib.read("tokens", id, (err, token) => {
      if (!err) {
        callback(200, utilities.parseJson(token));
      } else {
        callback(404, {
          message: "token not found!",
        });
      }
    });
  } else {
    callback(404, {
      message: "invalid id",
    });
  }
};

handler._token.put = (requestedProperties, callback) => {
  const requestBody = requestedProperties.body;

  const id =
    typeof requestBody.id === "string" && requestBody.id.trim().length == 20
      ? requestBody.id.trim()
      : false;
  const extend =
    typeof requestBody.extend === "boolean" && requestBody.extend === true
      ? true
      : false;

  if (id && extend) {
    lib.read("tokens", id, (err, token) => {
      if (!err) {
        const updateTokenObject = { ...utilities.parseJson(token) };

        updateTokenObject.expires = Date.now() + 60 * 60 * 1000;

        lib.update("tokens", id, updateTokenObject, (err) => {
          if (!err) {
            callback(200, {
              message: "token updated successfully!",
            });
          } else {
            callback(500, {
              message: "token cant be updated!",
            });
          }
        });
      } else {
        callback(500, {
          message: "invalid token id!",
        });
      }
    });
  } else {
    callback(500, {
      message: "invalid token id!",
    });
  }
};

handler._token.delete = (requestedProperties, callback) => {
  const requestBody = requestedProperties.body;
  const id =
    typeof requestBody.id === "string" && requestBody.id.trim().length == 20
      ? requestBody.id.trim()
      : false;
  if (id) {
    lib.read("tokens", id, (err, token) => {
      if (!err) {
        lib.delete("tokens", id, (err) => {
          if (!err) {
            callback(200, {
              message: "token deleted successfully!",
            });
          } else {
            callback(500, {
              message: "token not be deleted!",
            });
          }
        });
      } else {
        callback(404, {
          message: "token not be deleted!",
        });
      }
    });
  } else {
    callback(404, {
      message: "invalid token id!",
    });
  }
};

handler._token.verify = (id, phone, callback) => {
  lib.read("tokens", id, (err, tokenData) => {
    if (!err) {
      if (
        utilities.parseJson(tokenData).phone == phone &&
        utilities.parseJson(tokenData).expires > Date.now()
      ) {
        callback(true);
      } else {
        callback(false);
      }
    } else {
      callback(false);
    }
  });
};

export default handler;
