import { z } from "zod";

const serverEnvSchema = z.object({
  FIREBASE_PROJECT_ID: z.string().min(1),
  FIREBASE_SESSION_COOKIE_NAME: z.string().default("__Host-tt_session"),
  FIREBASE_SESSION_MAX_AGE_SECONDS: z.coerce.number().int().min(300).max(43_200).default(43_200),
  APP_ORIGIN: z.string().url(),
});
export function getServerEnv() {
  return serverEnvSchema.parse({
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
    FIREBASE_SESSION_COOKIE_NAME: process.env.FIREBASE_SESSION_COOKIE_NAME,
    FIREBASE_SESSION_MAX_AGE_SECONDS: process.env.FIREBASE_SESSION_MAX_AGE_SECONDS,
    APP_ORIGIN: process.env.APP_ORIGIN,
  });
}
