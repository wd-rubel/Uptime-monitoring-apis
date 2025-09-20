/**
 * Title: Routes
 * Description: Application Routes
 * Author: Rubel
 * Date: 08/08/25
 */

import sampleHandler from "./routes/sample-handler.js";
import userHandler from "./routes/user-handler.js";
import tokenHandler from "./routes/token-handler.js";
import checkHandler from "./routes/check-handler.js";

const routes = {
  sample: sampleHandler.sampleHandler,
  user: userHandler.userHandler,
  token: tokenHandler.tokenHandler,
  check: checkHandler.checkHandler,
};

export default routes;
