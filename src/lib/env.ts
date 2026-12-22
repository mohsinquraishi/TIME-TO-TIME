import { z } from "zod";

const serverEnvSchema = z.object({
  FIREBASE_PROJECT_ID: z.string().min(1),
  FIREBASE_SESSION_MAX_AGE_SECONDS: z.coerce.number().int().min(300).max(43_200).default(43_200),
  APP_ORIGIN: z.string().url().refine((value) => {
    const parsed = new URL(value);
    return parsed.origin === value && (process.env.NODE_ENV !== "production" || parsed.protocol === "https:");
  }, "APP_ORIGIN must be a bare origin and use HTTPS in production"),
});

export function getServerEnv() {
  return serverEnvSchema.parse({
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID ?? process.env.GCLOUD_PROJECT,
    FIREBASE_SESSION_MAX_AGE_SECONDS: process.env.FIREBASE_SESSION_MAX_AGE_SECONDS,
    APP_ORIGIN: process.env.APP_ORIGIN,
  });
}
