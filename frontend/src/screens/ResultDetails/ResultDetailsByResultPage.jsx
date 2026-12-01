import React, { useMemo, useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import {
  useGetResultDetailsByResultQuery,
} from "../../slices/resultDetailApiSlice";

import LoadingState from "./Common/LoadingState";
import EmptyState from "./Common/EmptyState";
import Pagination from "./Common/Pagination";

import ResultSummaryHeader from "./components/Result/ResultSummaryHeader";
import ResultScoreSummary from "./components/Result/ResultScoreSummary";
import ResultQuestionTable from "./components/Result/ResultQuestionTable";
import EvaluationQueue from "./components/Evaluation/EvaluationQueue";
import ResultDetailActions from "./ResultDetail/ResultDetailActions";

const ResultDetailsByResultPage = ({
  resultId: providedResultId,
  result: providedResult,
  showSummary = true,
  showEvaluationQueue = false,
  showActions = true,
  pageSize = 10,
  className = "",
}) => {
  const params = useParams();

  const { userInfo } = useSelector((state) => state.auth);
  const schoolSlug = userInfo?.school?.slug;

  const resultId =
    providedResultId ||
    params.resultId ||
    params.id;

  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [resultId]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetResultDetailsByResultQuery(
    {
      schoolSlug,
      resultId,
    },
    {
      skip: !schoolSlug || !resultId,
    }
  );

  const normalizedData = useMemo(
    () => normalizeResponse(data),
    [data]
  );

  const result =
    providedResult ||
    normalizedData.result;

  const paginatedDetails = useMemo(() => {
    const start = (page - 1) * pageSize;

    return normalizedData.items.slice(
      start,
      start + pageSize
    );
  }, [normalizedData.items, page, pageSize]);

  const totalItems =
    normalizedData.pagination?.total ??
    normalizedData.items.length;

  const totalPages =
    normalizedData.pagination?.totalPages ??
    Math.max(Math.ceil(totalItems / pageSize), 1);

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
  };

  if (!resultId) {
    return (
      <div className={`w-full min-w-0 px-3 py-3 sm:px-4 ${className}`}>
        <EmptyState
          variant="card"
          title="Result not selected"
          message="A valid result ID is required to view result details."
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`w-full min-w-0 ${className}`}>
        <LoadingState
          variant="page"
          message="Loading result details..."
          description="Please wait while the question-level result is being loaded."
        />
      </div>
    );
  }

  if (isError) {
    return (
      <div className={`w-full min-w-0 px-3 py-3 sm:px-4 ${className}`}>
        <EmptyState
          variant="card"
          title="Unable to load result details"
          message={getErrorMessage(error)}
          actionLabel="Try Again"
          onAction={refetch}
        />
      </div>
    );
  }

  if (!isFetching && normalizedData.items.length === 0) {
    return (
      <div className={`w-full min-w-0 space-y-3 px-3 py-3 sm:px-4 ${className}`}>
        {showSummary && result && (
          <div className="min-w-0">
            <ResultSummaryHeader result={result} />
          </div>
        )}

        <EmptyState
          variant="card"
          title="No result details found"
          message="This result does not contain any question-level details."
          actionLabel="Refresh"
          onAction={refetch}
        />
      </div>
    );
  }

  return (
    <div
      className={[
        "w-full min-w-0 space-y-3 overflow-x-hidden sm:space-y-4",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {showSummary && (
        <div className="min-w-0">
          <ResultSummaryHeader
            result={result}
            resultDetails={normalizedData.items}
          />
        </div>
      )}

      {showActions && (
        <div className="min-w-0">
          <ResultDetailActions
            resultId={resultId}
            result={result}
            onRefresh={refetch}
            isRefreshing={isFetching}
          />
        </div>
      )}

      <div className="min-w-0">
        <ResultScoreSummary
          result={result}
          resultDetails={normalizedData.items}
        />
      </div>

      <section className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-3 sm:px-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
              Question Results
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Question-level performance for this result.
            </p>
          </div>

          {isFetching && (
            <div className="shrink-0">
              <LoadingState
                variant="inline"
                message="Refreshing..."
                size="sm"
              />
            </div>
          )}
        </div>

        {paginatedDetails.length > 0 ? (
          <>
            <div className="min-w-0">
              <ResultQuestionTable
                resultDetails={paginatedDetails}
                result={result}
                isLoading={isFetching}
              />
            </div>

            <div className="border-t border-gray-100 px-2 py-2 sm:px-3">
              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={handlePageChange}
              />
            </div>
          </>
        ) : (
          <div className="p-3 sm:p-4">
            <EmptyState
              variant="compact"
              title="No question details found"
              message="There are no question details available for this result."
            />
          </div>
        )}
      </section>

      {showEvaluationQueue && (
        <div className="min-w-0">
          <EvaluationQueue resultId={resultId} />
        </div>
      )}
    </div>
  );
};

// ==================================================
// Response Normalization
// ==================================================

const normalizeResponse = (response) => {
  if (!response) {
    return {
      items: [],
      result: null,
      pagination: null,
    };
  }

  if (Array.isArray(response)) {
    return {
      items: response,
      result: null,
      pagination: null,
    };
  }

  const items =
    response.data ||
    response.resultDetails ||
    response.results ||
    response.items ||
    [];

  return {
    items: Array.isArray(items) ? items : [],
    result: response.result || null,
    pagination: response.pagination || response.meta || null,
  };
};

// ==================================================
// Error Helper
// ==================================================

const getErrorMessage = (error) => {
  return (
    error?.data?.message ||
    error?.data?.error ||
    error?.error ||
    error?.message ||
    "An unexpected error occurred while loading the result details."
  );
};

export default ResultDetailsByResultPage;
