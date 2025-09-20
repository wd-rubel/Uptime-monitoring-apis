/**
 * Title: Utilities
 * Description: Utility functions
 */

// dependencies
import { environment } from "../config/environment.js";
import crypto from "crypto";

const utilities = {};

// hash function
utilities.hash = function (str) {
  if (typeof str === "string" && str.length > 0) {
    const hash = crypto
      .createHmac("sha256", environment.secretKey)
      .update(str)
      .digest("hex");

    return hash;
  }
  return false;
};

utilities.parseJson = (str) => {
  let object;

  try {
    object = JSON.parse(str);
  } catch (error) {
    object = {};
  }

  return object;
};

utilities.createRandomString = (length) => {
  const strLength = typeof length == "number" ? length : false;
  let output = "";
  if (strLength) {
    let string = "abcdefghijklmnopqrstuvwxyz123456789";

    for (let index = 0; index < strLength; index++) {
      const randomChar = string.charAt(
        Math.floor(Math.random() * string.length)
      );
      output += randomChar;
    }
  }
  return output;
};

export default utilities;
