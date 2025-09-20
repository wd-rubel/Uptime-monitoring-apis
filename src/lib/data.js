/*
 * Title: Custom Databse
 * Description: Custom database management functionalities
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

// 👇 Define __dirname manually
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const lib = {};

// base directory
lib.basedir = path.join(__dirname, "../.data/");

// write data to file
lib.create = (dir, file, data, callback) => {
  // open file
  fs.open(
    `${lib.basedir + dir}/${file}.json`,
    "wx",
    (error, fileDescriptor) => {
      const stringData = JSON.stringify(data);
      if (!error && fileDescriptor) {
        fs.writeFile(fileDescriptor, stringData, (writingError) => {
          if (!writingError) {
            fs.close(fileDescriptor, (closingError) => {
              if (!closingError) {
                callback(false);
              } else {
                callback(closingError);
              }
            });
          } else {
            callback(writingError);
          }
        });
      } else {
        callback(error);
      }
    }
  );
};

lib.read = (dir, file, callback) => {
  fs.readFile(`${lib.basedir + dir}/${file}.json`, "utf-8", (error, data) => {
    callback(error, data);
  });
};

lib.update = (dir, file, newData, callback) => {
  fs.open(
    `${lib.basedir + dir}/${file}.json`,
    "r+",
    (error, fileDescriptor) => {
      if (!error && fileDescriptor) {
        // truncate the file
        fs.ftruncate(fileDescriptor, (error) => {
          if (!error) {
            const stringData = JSON.stringify(newData);
            fs.writeFile(fileDescriptor, stringData, (error) => {
              if (!error) {
                fs.close(fileDescriptor, (error) => {
                  if (!error) {
                    callback(false);
                  } else {
                    callback("file close error: " + error);
                  }
                });
              } else {
                callback("file write error: " + error);
              }
            });
          } else {
            callback("truncate error: " + error);
          }
        });
      } else {
        callback("file open error: " + error);
      }
    }
  );
};

lib.delete = (dir, file, callback) => {
  fs.unlink(`${lib.basedir + dir}/${file}.json`, (error) => {
    if (!error) {
      callback(false);
    } else {
      callback("delete error " + error);
    }
  });
};

lib.list = (dir, callback) => {
  fs.readdir(`${lib.basedir + dir}/`, (error, fileNames) => {
    if (!error && fileNames && fileNames.length > 0) {
      let trimmedFileNames = [];
      fileNames.forEach((fileName) => {
        trimmedFileNames.push(fileName.replace(".json", ""));
      });
      callback(false, trimmedFileNames);
    } else {
      callback("error reading directory");
    }
  });
};

export default lib;
