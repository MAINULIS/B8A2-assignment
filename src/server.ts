import app from "./app";
import { init_db } from "./config/db";
import config from "./config/env";

const main = async () => {
  init_db();
  
  app.listen(config.port, () => {
    console.log(`The express server is running on the ${config.port}`)
  });
}

main();