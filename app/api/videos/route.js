import { NextResponse } from "next/server";
import { getChannelVideos } from "@/lib/youtube";

export const revalidate = 600;

export async function GET() {
  const videos = await getChannelVideos(15);
  return NextResponse.json({ videos });
}
