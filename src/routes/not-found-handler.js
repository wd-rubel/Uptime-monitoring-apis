/**
 * Title: Not Found Handler
 * Description: Handler for 404 route
 */

const handler = {};

handler.notFoundHandler = (requestedProperties, callback) => {
  callback(404, {
    message: "Your requested url is not found!",
  });
};

export default handler;