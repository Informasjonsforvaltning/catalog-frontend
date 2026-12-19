import { NextRequest, NextResponse } from "next/server";
import {
  validInformationModelID,
  validOrganizationNumber,
  withValidSessionForApi,
} from "@catalog-frontend/utils";
import { getInformationModelHistory } from "@catalog-frontend/data-access";
import { parseHistoryPaging } from "@information-model-catalog/utils/parse-history-paging";

const DEFAULT_PAGE_SIZE = 10;

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ catalogId: string; informationModelId: string }>;
  },
) {
  const { catalogId, informationModelId } = await context.params;
  return await withValidSessionForApi(async (session) => {
    if (
      !validOrganizationNumber(catalogId) ||
      !validInformationModelID(informationModelId)
    ) {
      return NextResponse.json(
        { error: "A valid catalog ID and information model ID are required" },
        { status: 400 },
      );
    }

    const paging = parseHistoryPaging(
      request.nextUrl.searchParams,
      DEFAULT_PAGE_SIZE,
    );
    if (!paging) {
      return NextResponse.json(
        {
          error:
            "Invalid paging: page must be a non-negative integer and size an integer from 1 to 100",
        },
        { status: 400 },
      );
    }

    try {
      const response = await getInformationModelHistory(
        catalogId,
        informationModelId,
        session.accessToken,
        paging.page,
        paging.size,
      );
      if (!response.ok) {
        console.error(
          "[GET INFORMATION MODEL HISTORY] API call failed with status:",
          response.status,
        );
        return NextResponse.json(
          { error: "Failed to get information model history" },
          { status: response.status },
        );
      }

      const historyPage = await response.json();
      return NextResponse.json(historyPage, { status: 200 });
    } catch (error) {
      console.error("[GET INFORMATION MODEL HISTORY] Error:", error);
      return NextResponse.json(
        { error: "Failed to get information model history" },
        { status: 500 },
      );
    }
  });
}
