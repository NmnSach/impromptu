import { NextResponse } from "next/server";

import { logPromptEvent } from "@/lib/prompt-service";

interface Params {
  params: {
    id: string;
  };
}

export async function POST(_: Request, { params }: Params) {
  await logPromptEvent(params.id, "use_click");
  return NextResponse.json({ ok: true });
}
