import { app } from "./server.ts";
import { env } from "../env.ts";

app.listen(env.PORT, () => {
    console.log(`App running on the port ${env.PORT}${env.APP_STAGE}`)
})