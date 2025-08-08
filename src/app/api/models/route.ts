import { NextResponse } from "next/server";
import { getAllModelMetas } from "@/lib/modelRegistry";

export async function GET() {
  const models = getAllModelMetas();
  return NextResponse.json({ models });
}


