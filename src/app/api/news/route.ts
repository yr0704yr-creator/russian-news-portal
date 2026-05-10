import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// 创建Supabase客户端
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // 解析查询参数，添加边界检查
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "12")));
    const category = searchParams.get("category");
    const source = searchParams.get("source");
    const sort = searchParams.get("sort") || "publishedAt";

    // 构建查询
    let query = supabase
      .from("articles")
      .select("*", { count: "exact" })
      .eq("status", "published")
      .order(sort, { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    // 应用过滤条件
    if (category) {
      query = query.eq("category", category);
    }

    if (source) {
      query = query.eq("sourceId", source);
    }

    // 执行查询
    const { data: articles, error, count } = await query;

    // 处理数据库错误
    if (error) {
      console.error("Database error:", error);
      return NextResponse.json(
        { error: "Failed to fetch articles from database" },
        { status: 500 }
      );
    }

    // 如果没有数据，返回空数组
    if (!articles) {
      return NextResponse.json({
        articles: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0,
        },
      });
    }

    // 返回格式化响应
    return NextResponse.json({
      articles,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    // 处理通用错误
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred" },
      { status: 500 }
    );
  }
}