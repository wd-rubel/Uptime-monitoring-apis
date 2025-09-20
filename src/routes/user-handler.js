/**
 * Title: User Handler
 * Description: Handler for user management
 */

// dependencies
import utilities from "../utils/utilities.js";
import lib from "../lib/data.js";
import tokenHandler from "./token-handler.js";

const handler = {};

handler.userHandler = (requestedProperties, callback) => {
  const alowedMethods = ["get", "post", "put", "delete"];
  const requestedMethod = requestedProperties.method;

  if (alowedMethods.includes(requestedMethod)) {
    handler._users[requestedMethod](requestedProperties, callback);
  } else {
    callback(405);
  }
};

handler._users = {};
handler._users.post = (requestedProperties, callback) => {
  let user = requestedProperties.body;

  const firstName =
    typeof user.firstName == "string" && user.firstName.trim().length > 0
      ? user.firstName.trim()
      : false;
  const lastName =
    typeof user.lastName == "string" && user.lastName.trim().length > 0
      ? user.lastName.trim()
      : false;
  const email =
    typeof user.email == "string" && user.email.trim().length > 0
      ? user.email.trim()
      : false;
  const phone =
    typeof user.phone == "string" && user.phone.trim().length > 0
      ? user.phone.trim()
      : false;
  const password =
    typeof user.password == "string" && user.password.trim().length > 0
      ? user.password.trim()
      : false;

  if (firstName && lastName && email && phone && password) {
    const userObject = {
      firstName,
      lastName,
      phone,
      email,
      password: utilities.hash(password),
    };

    lib.read("users", phone, (err, user) => {
      if (err) {
        lib.create("users", phone, userObject, (err) => {
          if (!err) {
            callback(200, {
              message: "user created successfully!",
            });
          } else {
            callback(500, {
              message: "user cant be created!",
            });
          }
        });
      } else {
        callback(500, {
          message: "user already existing!",
        });
      }
    });
  } else {
    callback(500, {
      message: "user cant be created! Fillup all required fields.",
    });
  }
};

handler._users.get = (requestedProperties, callback) => {
  const phone =
    typeof requestedProperties.queryStringObject.phone == "string" &&
    requestedProperties.queryStringObject.phone.trim().length > 0
      ? requestedProperties.queryStringObject.phone.trim()
      : false;
  if (phone) {
    const token =
      typeof requestedProperties.headersObject.token == "string"
        ? requestedProperties.headersObject.token
        : false;

    tokenHandler._token.verify(token, phone, (tokenId) => {
      if (tokenId) {
        lib.read("users", phone, (err, user) => {
          if (!err) {
            callback(200, utilities.parseJson(user));
          } else {
            callback(404, {
              message: "user not found!",
            });
          }
        });
      } else {
        callback(403, {
          message: "authentication failure",
        });
      }
    });
  } else {
    callback(404, {
      message: "invalid phone",
    });
  }
};

handler._users.put = (requestedProperties, callback) => {
  let user = requestedProperties.body;

  const firstName =
    typeof user.firstName == "string" && user.firstName.trim().length > 0
      ? user.firstName.trim()
      : false;
  const lastName =
    typeof user.lastName == "string" && user.lastName.trim().length > 0
      ? user.lastName.trim()
      : false;
  const email =
    typeof user.email == "string" && user.email.trim().length > 0
      ? user.email.trim()
      : false;
  const phone =
    typeof user.phone == "string" && user.phone.trim().length > 0
      ? user.phone.trim()
      : false;
  const password =
    typeof user.password == "string" && user.password.trim().length > 0
      ? user.password.trim()
      : false;

  if (phone) {
    if (firstName || lastName || email) {
      const token =
        typeof requestedProperties.headersObject.token == "string"
          ? requestedProperties.headersObject.token
          : false;

      tokenHandler._token.verify(token, phone, (tokenId) => {
        if (tokenId) {
          lib.read("users", phone, (err, user) => {
            if (!err) {
              const updateUserObject = { ...utilities.parseJson(user) };

              if (firstName) {
                updateUserObject.firstName = firstName;
              }
              if (lastName) {
                updateUserObject.lastName = lastName;
              }
              if (email) {
                updateUserObject.email = email;
              }

              if (password) {
                updateUserObject.password = password;
              }

              lib.update("users", phone, updateUserObject, (err) => {
                if (!err) {
                  callback(200, {
                    message: "user updated successfully!",
                  });
                } else {
                  callback(500, {
                    message: "user cant be updated!",
                  });
                }
              });
            } else {
              callback(500, {
                message: "user cant be updated!",
              });
            }
          });
        } else {
          callback(403, {
            message: "authentication failure",
          });
        }
      });
    } else {
      callback(500, {
        message: "user cant be updated!",
      });
    }
  } else {
    callback(500, {
      message: "user cant be updated!",
    });
  }
};

handler._users.delete = (requestedProperties, callback) => {
  const phone =
    typeof requestedProperties.queryStringObject.phone == "string" &&
    requestedProperties.queryStringObject.phone.trim().length > 0
      ? requestedProperties.queryStringObject.phone.trim()
      : false;
  if (phone) {
    const token =
      typeof requestedProperties.headersObject.token == "string"
        ? requestedProperties.headersObject.token
        : false;

    tokenHandler._token.verify(token, phone, (tokenId) => {
      if (tokenId) {
        lib.read("users", phone, (err, user) => {
          if (!err) {
            lib.delete("users", phone, (err) => {
              if (!err) {
                callback(200, {
                  message: "user deleted successfully!",
                });
              } else {
                callback(500, {
                  message: "user not be deleted!",
                });
              }
            });
          } else {
            callback(404, {
              message: "user not be deleted!",
            });
          }
        });
      } else {
        callback(403, {
          message: "authentication failure",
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
