import { NextRequest, NextResponse } from "next/server";

const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL || "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("file") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, error: "No files provided" },
        { status: 400 }
      );
    }

    // Validate each file
    const validExtensions = [".csv", ".xlsx", ".xlsm"];
    const maxSize = 50 * 1024 * 1024; // 50MB

    for (const file of files) {
      // Validate file size
      if (file.size > maxSize) {
        return NextResponse.json(
          { success: false, error: `File ${file.name} exceeds 50MB limit` },
          { status: 400 }
        );
      }

      // Validate file type
      const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      if (!validExtensions.includes(fileExtension)) {
        return NextResponse.json(
          { success: false, error: `Invalid file type for ${file.name}. Only ${validExtensions.join(", ")} are supported.` },
          { status: 400 }
        );
      }
    }

    // Forward all files to Python backend
    const backendFormData = new FormData();
    files.forEach(file => {
      backendFormData.append("files", file);
    });

    let backendResponse;
    try {
      backendResponse = await fetch(`${PYTHON_BACKEND_URL}/api/upload`, {
        method: "POST",
        body: backendFormData,
      });
    } catch (fetchError) {
      console.error("Failed to connect to backend:", fetchError);
      const errorMessage = fetchError instanceof Error
        ? fetchError.message
        : "Unknown connection error";
      return NextResponse.json(
        {
          success: false,
          error: `Cannot connect to backend server at ${PYTHON_BACKEND_URL}. Error: ${errorMessage}. Make sure the Python backend is running (python api_server.py).`
        },
        { status: 503 }
      );
    }

    if (!backendResponse.ok) {
      let errorMessage = "Backend upload failed";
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
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error"
      },
      { status: 500 }
    );
  }
}
