/**
 * Title: Environment
 * Description: environment variables
 */

const environments = {};

environments.staging = {
  port: 6000,
  name: "staging",
  secretKey: 'wedrftyhuji',
  maxChecksLimit: 5,
};

environments.production = {
  port: 5000,
  name: "production",
  secretKey: 'wedrertgyhjuftyhuji',
  maxChecksLimit: 5,
};

const currentEnvironment =
  typeof process.env.NODE_ENV === "string" ? process.env.NODE_ENV : "staging";

export const environment =
  typeof environments[currentEnvironment] == "object"
    ? environments[currentEnvironment]
    : environments[staging];