import axios from "axios";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const apiUrl = process.env.BOOKS_API_URL;

  const shelfName = request.nextUrl.searchParams.get("shelf");

  if (!apiUrl) {
    return Response.json(
      { error: "BOOKS_API_URL is not configured" },
      { status: 500 },
    );
  }

  try {
    const response = await axios.get(apiUrl + "shelf/" + shelfName);
    return Response.json(response.data);
  } catch (error) {
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    return Response.json(
      { error: "The books API request failed" },
      { status: error.response?.status ?? 502 },
    );
  }
}
