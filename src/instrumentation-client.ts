import { initBotId } from "botid/client/core";

initBotId({
  protect: [{ path: "/prijava/*", method: "POST" }],
});
