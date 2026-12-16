import { NextRequest, NextResponse } from "next/server";
import {
  validOrganizationNumber,
  withValidSessionForApi,
} from "@catalog-frontend/utils";
import { searchInformationModels } from "@catalog-frontend/data-access";
import { parseInformationModelSearchRequest } from "@information-model-catalog/utils/parse-information-model-search-request";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ catalogId: string }> },
) {
  const { catalogId } = await context.params;
  return await withValidSessionForApi(async (session) => {
    if (!validOrganizationNumber(catalogId)) {
      return NextResponse.json(
        { error: "A valid catalog ID is required" },
        { status: 400 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Request body must be valid JSON" },
        { status: 400 },
      );
    }

    const searchRequest = parseInformationModelSearchRequest(body);
    if (!searchRequest) {
      return NextResponse.json(
        {
          error:
            "Invalid search: expected { query?: string, filters?: { published?: boolean, status?: string[] }, sort?: { field: RELEVANCE|TITLE|LAST_MODIFIED|CREATED, direction?: ASC|DESC }, page?: number, size?: number }",
        },
        { status: 400 },
      );
    }

    try {
      const response = await searchInformationModels(
        catalogId,
        searchRequest,
        session.accessToken,
      );
      if (!response.ok) {
        console.error(
          "[SEARCH INFORMATION MODELS] API call failed with status:",
          response.status,
        );
        return NextResponse.json(
          { error: "Failed to search information models" },
          { status: response.status },
        );
      }

      const searchPage = await response.json();
      return NextResponse.json(searchPage, { status: 200 });
    } catch (error) {
      console.error("[SEARCH INFORMATION MODELS] Error:", error);
      return NextResponse.json(
        { error: "Failed to search information models" },
        { status: 500 },
      );
    }
  });
}
