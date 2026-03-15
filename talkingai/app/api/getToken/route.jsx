import { NextResponse } from "next/server";

export async function GET() {
  try {
    const apiKey = process.env.ASSEMBLYAI_API_KEY;
    if (!apiKey) {
      console.error("ASSEMBLYAI_API_KEY is missing in environment variables");
      return NextResponse.json({ error: "Server misconfiguration: missing API key" }, { status: 500 });
    }

    // Use V3 endpoint for Universal Streaming
    const response = await fetch(
      "https://streaming.assemblyai.com/v3/token?expires_in_seconds=600",
      {
        method: "GET",
        headers: {
          "Authorization": apiKey,
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AssemblyAI Token API Error:", response.status, errorText);
      return NextResponse.json({ error: "Failed to get token", details: errorText }, { status: response.status });
    }

    const data = await response.json();
    console.log(data);
    console.log("Token generated successfully");

    return NextResponse.json(data);

  } catch (err) {
    console.error("TOKEN ERROR:", err);
    return NextResponse.json({ error: "token failed", details: err.message }, { status: 500 });
  }
}
