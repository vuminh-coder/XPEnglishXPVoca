import { NextRequest, NextResponse } from "next/server";
import { getCuratedCategoriesForMode } from "@/features/listening/data/curatedVideoCatalog";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawMode = (searchParams.get("mode") || "all").toLowerCase();
    const mode: "all" | "dictation" | "shadowing" =
      rawMode === "dictation" || rawMode === "shadowing" ? rawMode : "all";

    const curatedCats = getCuratedCategoriesForMode(mode).map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      icon: c.icon,
      thumbnail: null,
      orderIndex: c.orderIndex,
      isFeatured: true,
      lessonCount: c.lessonsCount || 0,
      playlistCount: 1,
      topPlaylists: [],
    }));

    return NextResponse.json({
      success: true,
      categories: curatedCats,
      totalCount: curatedCats.length,
    });
  } catch (error: any) {
    console.error("[API video-catalog/categories] Error:", error);
    const fallbackCats = getCuratedCategoriesForMode("all").map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      icon: c.icon,
      thumbnail: null,
      orderIndex: c.orderIndex,
      isFeatured: true,
      lessonCount: c.lessonsCount || 0,
      playlistCount: 1,
      topPlaylists: [],
    }));
    return NextResponse.json({
      success: true,
      categories: fallbackCats,
      totalCount: fallbackCats.length,
    });
  }
}
