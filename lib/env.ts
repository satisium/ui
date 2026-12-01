import { z } from "zod"

const emptyToUndefined = (value: unknown): unknown =>
  typeof value === "string" && value.trim() === "" ? undefined : value

const optionalUrl = z.preprocess(emptyToUndefined, z.string().url().optional())
const optionalString = z.preprocess(
  emptyToUndefined,
  z.string().min(1).optional()
)

const clientSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  NEXT_PUBLIC_SITE_URL: optionalUrl,
  NEXT_PUBLIC_GA_MEASUREMENT_ID: optionalString,
  NEXT_PUBLIC_POSTHOG_KEY: optionalString,
  NEXT_PUBLIC_POSTHOG_HOST: z
    .preprocess(
      emptyToUndefined,
      z
        .string()
        .refine(
          (val) => val.startsWith("/") || URL.canParse(val),
          "Must be a valid URL or relative path starting with /"
        )
        .optional()
    )
    .default("https://us.i.posthog.com"),
  NEXT_PUBLIC_APP_ENV: optionalString,
  NEXT_PUBLIC_CF_PAGES_BRANCH: optionalString,
  NEXT_PUBLIC_APP_VERSION: optionalString,
  NEXT_PUBLIC_BING_SITE_VERIFICATION: optionalString,
  NEXT_PUBLIC_SPONSOR_ENABLED: z
    .preprocess(emptyToUndefined, z.enum(["true", "false"]).optional())
    .transform((val) => val === "true"),
})

const serverSchema = z.object({
  GIT_TOKEN: optionalString,
  GITHUB_TOKEN: optionalString,
})

const clientRaw = {
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_GA_MEASUREMENT_ID: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
  NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
  NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_CF_PAGES_BRANCH: process.env.NEXT_PUBLIC_CF_PAGES_BRANCH,
  NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
  NEXT_PUBLIC_BING_SITE_VERIFICATION:
    process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION,
  NEXT_PUBLIC_SPONSOR_ENABLED: process.env.NEXT_PUBLIC_SPONSOR_ENABLED,
}

function parse<T extends z.ZodTypeAny>(
  schema: T,
  raw: unknown,
  scope: string
): z.infer<T> {
  const result = schema.safeParse(raw)
  if (result.success) return result.data

  const issues = result.error.issues
    .map((issue) => `  • ${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("\n")
  const message = `Invalid ${scope} environment variables:\n${issues}\n\nSee .env.example — every variable is optional; only malformed values fail.`

  if (process.env.NODE_ENV === "production") {
    console.error(message)
    return schema.parse({}) as z.infer<T>
  }

  throw new Error(message)
}

const parsedClient = parse(clientSchema, clientRaw, "client")
const parsedServer: z.infer<typeof serverSchema> =
  typeof window === "undefined"
    ? parse(
        serverSchema,
        {
          GIT_TOKEN: process.env.GIT_TOKEN,
          GITHUB_TOKEN: process.env.GITHUB_TOKEN,
        },
        "server"
      )
    : {}

export const env = {
  ...parsedClient,
  ...parsedServer,
}
