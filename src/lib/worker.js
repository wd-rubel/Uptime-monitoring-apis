/**
 * Title: Worker
 * Description: Worker related files
 */

// dependancies
import lib from "./data.js";
import utilities from "../utils/utilities.js";
import http from "http";
import https from "https";
import { URL } from "url";

// app object - module scafolding
const worker = {};

// timer to execute the worker processs

worker.loop = () => {
  setInterval(() => {
    worker.gatherAllChecks();
  }, 8000);
};

// validate individual check
worker.validateCheck = (checkData) => {
  if (checkData && checkData.id) {
    checkData.state =
      typeof checkData.state === "string" &&
      ["up", "down"].indexOf(checkData.state) > -1
        ? checkData.state
        : "down";
    checkData.lastCheck =
      typeof checkData.lastCheck === "number" && checkData.lastCheck.length > 0
        ? checkData.lastCheck
        : false;

    // pass to the next process
    worker.performCheck(checkData);
  } else {
    console.error("check was invalid");
  }
};

worker.performCheck = (checkData) => {
  let checkOutCome = {
    error: false,
    response_code: false,
  };

  let outcomeSent = false;

  // ✅ use URL instead of Url
  let parsedUrl = new URL(checkData.protocol + "://" + checkData.url);
  const hostname = parsedUrl.hostname;
  const path = parsedUrl.pathname; // use pathname instead of path

  // construct the request
  const requestDetails = {
    protocol: checkData.protocol + ":",
    hostname: hostname,
    method: checkData.method.toUpperCase(),
    path: path,
    timeout:
      (typeof checkData.timeoutseconds === "number" &&
      checkData.timeoutseconds > 0
        ? checkData.timeoutseconds
        : 5) * 1000, // default 5 seconds if invalid
  };

  const protocolToUse = checkData.protocol === "http" ? http : https;
  let req = protocolToUse.request(requestDetails, (res) => {
    const status = res.statusCode;
    checkOutCome.response_code = status;
    console.log("status: ", status);

    if (!outcomeSent) {
      worker.processChekOutCome(checkData, checkOutCome);
      outcomeSent = true;
    }
  });

  req.on("error", (error) => {
    checkOutCome = {
      error: true,
      value: error,
    };

    if (!outcomeSent) {
      worker.processChekOutCome(checkData, checkOutCome);
      outcomeSent = true;
    }
  });

  req.on("timeout", () => {
    checkOutCome = {
      error: true,
      value: "timeout",
    };

    if (!outcomeSent) {
      worker.processChekOutCome(checkData, checkOutCome);
      outcomeSent = true;
    }
  });

  req.end();
};

worker.processChekOutCome = (checkData, checkOutCome) => {
  // check if check outCome is up or down
  let state =
    !checkOutCome.error &&
    checkOutCome.response_code &&
    checkData.successCodes.indexOf(checkOutCome.response_code) > -1
      ? "up"
      : "down";

  // decide whether we should send alert or not
  let alertWanted =
    checkData.lastChecked && checkData.state !== state ? true : false;

  let newCheckData = checkData;
  newCheckData.state = state;
  newCheckData.lastChecked = Date.now();

  // update the check
  lib.update("checks", newCheckData.id, newCheckData, (error) => {
    if (!error) {
      if (alertWanted) {
        worker.sendAlerttoUserForStatus(newCheckData);
      } else {
        console.log("no need to send alert!");
      }
    } else {
      console.error("error: trying to save data");
    }
  });
};

worker.sendAlerttoUserForStatus = (checkData) => {
  const msg = `Alert: Your check for ${checkData.method.toUpperCase()} ${checkData.protocol}://${checkData.url} is currently ${checkData.state}`;
  console.log("check alert: ", msg);
};

worker.gatherAllChecks = () => {
  // get all the checks
  lib.list("checks", (error, checks) => {
    if (!error && checks.length > 0) {
      checks.forEach((check) => {
        lib.read("checks", check, (error, checkData) => {
          if (!error && checkData) {
            worker.validateCheck(utilities.parseJson(checkData));
          }
        });
      });
    } else {
      console.error("checks not found!", 404);
    }
  });
};

worker.init = () => {
  // execute all checks
  worker.gatherAllChecks();

  // call the loo so that  checks continue
  worker.loop();
};

export default worker;
