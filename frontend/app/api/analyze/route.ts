import { NextRequest, NextResponse } from "next/server";

const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL || "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { dataset_id, query, conversation_history } = body;

    if (!dataset_id || !query) {
      return NextResponse.json(
        { success: false, error: "dataset_id and query are required" },
        { status: 400 }
      );
    }

    // Forward the request to Python backend
    const backendResponse = await fetch(`${PYTHON_BACKEND_URL}/api/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        dataset_id,
        query,
        conversation_history,
      }),
    });

    if (!backendResponse.ok) {
      let errorMessage = "Backend analysis failed";
      try {
        const errorData = await backendResponse.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
      } catch {
        errorMessage = `Backend returned status ${backendResponse.status}`;
      }
      
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
