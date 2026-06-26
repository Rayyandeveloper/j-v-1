import { NextResponse } from "next/server";
import { generatePlannerResponse, toErrorResponse } from "@/lib/ai/service";
import type { PlannerRequest, PlannerType } from "@/types/ai";

export const runtime = "nodejs";

const PLANNER_TYPES: PlannerType[] = [
  "learning-roadmap",
  "project-plan",
  "goal-breakdown",
  "weekly-action-plan",
];

function isValidPlannerRequest(body: unknown): body is PlannerRequest {
  if (!body || typeof body !== "object") return false;
  const req = body as PlannerRequest;
  return (
    PLANNER_TYPES.includes(req.type) &&
    typeof req.prompt === "string" &&
    req.prompt.trim().length > 0
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PlannerRequest;

    if (!isValidPlannerRequest(body)) {
      return NextResponse.json(
        { error: { code: "INVALID_REQUEST", message: "Invalid planner request payload" } },
        { status: 400 }
      );
    }

    const result = await generatePlannerResponse(body);
    return NextResponse.json(result);
  } catch (error) {
    const err = toErrorResponse(error);
    return NextResponse.json(
      { error: { code: err.code, message: err.message } },
      { status: err.status }
    );
  }
}
