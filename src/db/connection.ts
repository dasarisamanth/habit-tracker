import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env, isProd } from "../../env.ts";
import * as schema from "./schema.ts";
import { remember } from "@epic-web/remember";

console.log(env,'env')
const createConnectPool = () => {
    return new Pool({
        connectionString: env.DATABASE_URL,
    })
};

let client: Pool | null = null;
if (isProd()) {
    client = createConnectPool();
} else {
    client = remember("dbPool",()=>createConnectPool());
}

const db = drizzle({client,  schema });
export { db };