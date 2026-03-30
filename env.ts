import { env as loadEnv } from "custom-env";
import { z } from "zod";

process.env.APP_STAGE = process.env.APP_STAGE || "dev";

const isProduction = process.env.APP_STAGE === "production";
const isDevelopment = process.env.APP_STAGE === "dev";
const isTesting = process.env.APP_STAGE === "test";

if (isDevelopment) {
  loadEnv();
} else if(isTesting) {
  loadEnv("test");
}

const envSchema = z.object({
  APP_STAGE: z.enum(["production", "dev", "test"]).default("dev"),
  NODE_ENV: z.enum(["production", "development", "test"]).default("development"),
  PORT: z.coerce.number().positive().default(3000),
  DATABASE_URL: z.string().startsWith("postgresql://"),
  JWT_SECRET: z.string().min(32, "Must be 32 characters long"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  BYCRPT_ROUNDS:z.coerce.number().min(10).max(20).default(12)
})

export type Env = z.infer<typeof envSchema>;

let env: Env;
try {
  env = envSchema.parse(process.env);
} catch (e) {
  if (e instanceof z.ZodError) {
    console.log('Invalid env var');
    console.error(JSON.stringify(e.flatten().fieldErrors, null, 2));

    e.issues.forEach(err => {
      const path = err.path.join('.')
      console.log(`${path}: ${err.message}`)
    });

    process.exit(1);
  }
  throw e;

}

export const isProd = () => process.env.APP_STAGE === 'production';
export const isDev = () => process.env.APP_STAGE === "dev";
export const isTest = () => process.env.APP_STAGE = "test";
export { env };