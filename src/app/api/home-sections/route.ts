import { revalidatePath } from "next/cache";
import { connectDB } from "../../../lib/mongodb";
import { DEFAULT_HOME_CONTENT, mergeHomeContent } from "../../../lib/home/home-defaults";
import HomeSection from "../../../models/HomeSection";
import { HOME_SECTION_KEYS, type HomeSectionKey } from "../../../types/home";
import { apiError, apiSuccess } from "../../../lib/api-response";

function normalizeContent(section: HomeSectionKey, input: Record<string, unknown>) {
  const defaults = DEFAULT_HOME_CONTENT[section] as unknown as Record<string, unknown>;
  const output: Record<string, unknown> = {};

  for (const [key, fallback] of Object.entries(defaults)) {
    const value = input[key];
    if (typeof fallback === "string") {
      output[key] = typeof value === "string" ? value.slice(0, 5000) : fallback;
    } else if (typeof fallback === "boolean") {
      output[key] = typeof value === "boolean" ? value : fallback;
    } else if (Array.isArray(fallback)) {
      if (!Array.isArray(value)) {
        output[key] = fallback;
      } else if (fallback.length === 0 || typeof fallback[0] === "string") {
        output[key] = value.filter((item): item is string => typeof item === "string").slice(0, 100);
      } else {
        const sample = fallback[0] as Record<string, unknown>;
        output[key] = value.filter((item) => item && typeof item === "object" && !Array.isArray(item)).slice(0, 100).map((item) => {
          const source = item as Record<string, unknown>;
          const clean: Record<string, unknown> = {};
          for (const [field, defaultValue] of Object.entries(sample)) {
            const candidate = source[field];
            clean[field] = typeof defaultValue === "boolean"
              ? typeof candidate === "boolean" ? candidate : defaultValue
              : typeof candidate === "string" ? candidate.slice(0, 5000) : defaultValue;
          }
          return clean;
        });
      }
    }
  }

  return output;
}

export async function GET() {
  try {
    await connectDB();
    const saved = await HomeSection.find({ key: { $in: HOME_SECTION_KEYS } }).lean();
    const data = mergeHomeContent(
      Object.fromEntries(saved.map((entry) => [entry.key, entry.content]))
    );
    return apiSuccess({ data });
  } catch (error) {
    console.error("GET home sections error:", error);
    return apiError("Unable to load homepage sections.", 500);
  }
}

export async function PUT(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("section" in body) || !("content" in body) ||
        typeof body.section !== "string" || !HOME_SECTION_KEYS.includes(body.section as HomeSectionKey) ||
        !body.content || typeof body.content !== "object" || Array.isArray(body.content)) {
      return apiError("Choose a valid homepage section and provide its content.", 400);
    }

    const section = body.section as HomeSectionKey;
    const content = normalizeContent(section, body.content as Record<string, unknown>);
    await connectDB();
    await HomeSection.findOneAndUpdate(
      { key: section },
      { $set: { content } },
      { upsert: true, new: true, runValidators: true }
    );
    revalidatePath("/");

    return apiSuccess({ message: "Homepage section saved.", data: { section, content } });
  } catch (error) {
    console.error("PUT home section error:", error);
    return apiError("Unable to save homepage section.", 500);
  }
}
