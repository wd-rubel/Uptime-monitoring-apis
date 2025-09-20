/**
 * Title: Sample Handler
 * Description: Handler for sample route
 */

const handler = {};

handler.sampleHandler = (requestedProperties, callback) => {
  callback(200, {
    message: "this is sample route",
  });
};

export default handler;
