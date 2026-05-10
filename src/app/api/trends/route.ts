import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const mockTrends = {
  telegram: [
    { topic: "能源危机", posts: "125.4K", growth: "+24%" },
    { topic: "科技制裁", posts: "98.2K", growth: "+18%" },
    { topic: "卢布汇率", posts: "87.6K", growth: "+12%" },
    { topic: "军事演习", posts: "76.3K", growth: "+8%" },
    { topic: "粮食出口", posts: "65.1K", growth: "+15%" },
  ],
  vk: [
    { topic: "新能源汽车", views: "2.3M", growth: "+32%" },
    { topic: "AI技术", views: "1.8M", growth: "+28%" },
    { topic: "旅游攻略", views: "1.5M", growth: "+22%" },
    { topic: "电影推荐", views: "1.2M", growth: "+15%" },
    { topic: "美食教程", views: "980K", growth: "+19%" },
  ],
  yandex: [
    { topic: "天气预报", queries: "850K", growth: "+5%" },
    { topic: "购房政策", queries: "720K", growth: "+25%" },
    { topic: "教育改革", queries: "680K", growth: "+18%" },
    { topic: "医疗改革", queries: "590K", growth: "+12%" },
    { topic: "交通规划", queries: "520K", growth: "+8%" },
  ],
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const platform = searchParams.get("platform") || "all";
    const limit = parseInt(searchParams.get("limit") || "10");

    if (!supabase) {
      if (platform === "all") {
        return NextResponse.json({ trends: mockTrends });
      }
      return NextResponse.json({ trends: mockTrends[platform] || [] });
    }

    let query = supabase
      .from("trends")
      .select("*")
      .order("volume", { ascending: false })
      .limit(limit);

    if (platform !== "all") {
      query = query.eq("platform", platform);
    }

    const { data: trends, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ trends });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { platform, keyword, volume, growth, sentiment } = await request.json();

    if (!supabase) {
      return NextResponse.json({
        success: true,
        message: "Mock mode - no Supabase configured"
      });
    }

    const { data: trend, error } = await supabase
      .from("trends")
      .insert({
        platform,
        keyword,
        volume,
        growth,
        sentiment,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ trend });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}