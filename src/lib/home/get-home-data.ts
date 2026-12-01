import "server-only";

import { connectDB } from "../mongodb";
import HomeSection from "../../models/HomeSection";
import { DEFAULT_HOME_CONTENT, mergeHomeContent } from "./home-defaults";

export async function getHomePageData() {
  try {
    await connectDB();
    const saved = await HomeSection.find({}).lean();
    return mergeHomeContent(
      Object.fromEntries(saved.map((item) => [item.key, item.content]))
    );
  } catch (error) {
    console.error("Unable to load home page content:", error);
    return DEFAULT_HOME_CONTENT;
  }
}
