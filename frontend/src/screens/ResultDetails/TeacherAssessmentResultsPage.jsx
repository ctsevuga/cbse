
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  useGetMyAssessmentsQuery,
} from "../../slices/assessmentApiSlice";

import {
  useGetResultsByAssessmentQuery,
} from "../../slices/resultApiSlice";

import LoadingState from "./Common/LoadingState";
import EmptyState from "./Common/EmptyState";
import Pagination from "./Common/Pagination";

const TeacherAssessmentResultsPage = ({
  pageSize = 10,
  className = "",
}) => {
  const navigate = useNavigate();

  const [selectedAssessmentId, setSelectedAssessmentId] =
    useState("");

  const [page, setPage] = useState(1);

  // --------------------------------------------------
  // Fetch teacher's assessments
  // --------------------------------------------------

  const {
    data: assessmentResponse,
    isLoading: assessmentsLoading,
    isError: assessmentsError,
    error: assessmentError,
  } = useGetMyAssessmentsQuery();

  const assessments = useMemo(
    () => normalizeArray(assessmentResponse, [
      "assessments",
      "data",
      "items",
    ]),
    [assessmentResponse]
  );

  // --------------------------------------------------
  // Fetch results for selected assessment
  // --------------------------------------------------

  const {
    data: resultResponse,
    isLoading: resultsLoading,
    isFetching: resultsFetching,
    isError: resultsError,
    error: resultError,
    refetch,
  } = useGetResultsByAssessmentQuery(
    {
      assessmentId: selectedAssessmentId,
    },
    {
      skip: !selectedAssessmentId,
    }
  );

  const results = useMemo(
    () => normalizeArray(resultResponse, [
      "results",
      "data",
      "items",
    ]),
    [resultResponse]
  );

  // --------------------------------------------------
  // Pagination
  // --------------------------------------------------

  const totalItems = results.length;

  const totalPages = Math.max(
    Math.ceil(totalItems / pageSize),
    1
  );

  const paginatedResults = useMemo(() => {
    const start = (page - 1) * pageSize;

    return results.slice(
      start,
      start + pageSize
    );
  }, [results, page, pageSize]);

  // --------------------------------------------------
  // Assessment selection
  // --------------------------------------------------

  const handleAssessmentChange = (event) => {
    setSelectedAssessmentId(event.target.value);
    setPage(1);
  };

  // --------------------------------------------------
  // View individual result
  // --------------------------------------------------

  const handleViewResult = (resultId) => {
    if (!resultId) return;

    navigate(
      `/result-details/result/${resultId}`
    );
  };

  // --------------------------------------------------
  // Loading assessments
  // --------------------------------------------------

  if (assessmentsLoading) {
    return (
      <PageShell className={className}>
        <LoadingState
          variant="page"
          message="Loading your assessments..."
          description="Please wait while your assessments are being loaded."
        />
      </PageShell>
    );
  }

  // --------------------------------------------------
  // Assessment loading error
  // --------------------------------------------------

  if (assessmentsError) {
    return (
      <PageShell className={className}>
        <EmptyState
          variant="card"
          title="Unable to load assessments"
          message={getErrorMessage(assessmentError)}
        />
      </PageShell>
    );
  }

  return (
    <PageShell className={className}>

      {/* Header */}

      <header>
        <h1 className="text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
          Assessment Results
        </h1>

        <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
          Select an assessment to view the results
          of your students.
        </p>
      </header>

      {/* Assessment Dropdown */}

      <section className="rounded-xl border bg-white p-3 shadow-sm sm:p-4">

        <label
          htmlFor="assessment"
          className="mb-1.5 block text-xs font-semibold text-gray-700 sm:text-sm"
        >
          Select Assessment
        </label>

        <select
          id="assessment"
          value={selectedAssessmentId}
          onChange={handleAssessmentChange}
          className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:max-w-2xl"
        >
          <option value="">
            -- Select Assessment --
          </option>

          {assessments.map((assessment) => {
            const id = getId(assessment);

            return (
              <option
                key={id}
                value={id}
              >
                {getAssessmentName(assessment)}
              </option>
            );
          })}
        </select>

        {assessments.length === 0 && (
          <p className="mt-2 text-sm text-gray-500">
            No assessments are currently assigned to you.
          </p>
        )}

      </section>

      {/* Results */}

      {!selectedAssessmentId ? (
        <EmptyState
          variant="card"
          title="Select an assessment"
          message="Choose an assessment from the dropdown to view its student results."
        />
      ) : resultsLoading ? (
        <LoadingState
          variant="card"
          message="Loading assessment results..."
          description="Please wait while student results are being retrieved."
        />
      ) : resultsError ? (
        <EmptyState
          variant="card"
          title="Unable to load results"
          message={getErrorMessage(resultError)}
          actionLabel="Try Again"
          onAction={refetch}
        />
      ) : (
        <section className="min-w-0 overflow-hidden rounded-xl border bg-white shadow-sm">

          {/* Results Header */}

          <div className="flex flex-col gap-2 border-b px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">

            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                Student Results
              </h2>

              <p className="mt-0.5 text-[11px] text-gray-500">
                {totalItems} result record(s) found
              </p>
            </div>

            {resultsFetching && (
              <LoadingState
                variant="inline"
                message="Refreshing..."
                size="sm"
              />
            )}

          </div>

          {results.length === 0 ? (
            <div className="p-6">
              <EmptyState
                variant="compact"
                title="No results found"
                message="No student results have been generated for this assessment."
                actionLabel="Refresh"
                onAction={refetch}
              />
            </div>
          ) : (
            <>
              <AssessmentResultTable
                results={paginatedResults}
                onView={handleViewResult}
              />

              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </>
          )}

        </section>
      )}

    </PageShell>
  );
};

// ==================================================
// Page Shell
// ==================================================

const PageShell = ({
  children,
  className = "",
}) => (
  <main
    className={[
      "min-h-screen min-w-0 overflow-x-hidden bg-gray-50",
      className,
    ]
      .filter(Boolean)
      .join(" ")}
  >
    <div className="mx-auto w-full max-w-7xl min-w-0 space-y-3 px-3 py-3 sm:space-y-4 sm:px-5 sm:py-4 lg:px-6">
      {children}
    </div>
  </main>
);

// ==================================================
// Results Table
// ==================================================

const AssessmentResultTable = ({
  results,
  onView,
}) => (
  <div className="grid min-w-0 grid-cols-1 gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">
    {results.map((result, index) => {
      const studentUser = result.student?.user || result.user;
      const resultId = getId(result);

      return (
        <article
          key={resultId || index}
          className="min-w-0 rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition hover:border-blue-200 hover:shadow"
        >
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="break-words text-sm font-semibold text-gray-900">
                {getDisplayName(studentUser)}
              </h3>
              {result.student?.admissionNumber && (
                <p className="mt-0.5 break-words text-xs text-gray-500">
                  Admission No: {result.student.admissionNumber}
                </p>
              )}
            </div>
            <ResultStatusBadge status={result.status} />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 rounded-md bg-gray-50 p-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                Obtained Marks
              </p>
              <p className="mt-0.5 break-words text-sm font-semibold text-gray-800">
                {formatNumber(result.obtainedMarks)} / {formatNumber(result.totalMarks)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                Percentage
              </p>
              <p className="mt-0.5 text-sm font-semibold text-gray-800">
                {formatNumber(result.percentage)}%
              </p>
            </div>
            <div className="col-span-2 min-w-0 border-t border-gray-200 pt-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                Published Date
              </p>
              <p className="mt-0.5 break-words text-xs text-gray-600">
                {formatDate(result.publishedAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!resultId}
            onClick={() => onView(resultId)}
            className="mt-3 min-h-9 w-full rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            View Result
          </button>
        </article>
      );
    })}
  </div>
);

// ==================================================
// Result Status Badge
// ==================================================

const ResultStatusBadge = ({
  status,
}) => {
  const normalizedStatus = status || "UNKNOWN";

  const styles = {
    PUBLISHED: "bg-green-100 text-green-700",
    EVALUATED: "bg-blue-100 text-blue-700",
    DRAFT: "bg-gray-100 text-gray-600",
    PENDING: "bg-yellow-100 text-yellow-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[normalizedStatus] ||
        "bg-gray-100 text-gray-600"
      }`}
    >
      {normalizedStatus.replace(/_/g, " ")}
    </span>
  );
};

// ==================================================
// Helpers
// ==================================================

const normalizeArray = (response, keys = []) => {
  if (!response) return [];

  if (Array.isArray(response)) {
    return response;
  }

  for (const key of keys) {
    if (Array.isArray(response[key])) {
      return response[key];
    }
  }

  return [];
};

const getId = (value) => {
  if (!value) return null;

  if (typeof value === "string") {
    return value;
  }

  return value._id || value.id || null;
};

const getDisplayName = (value) => {
  if (!value) return "—";

  if (typeof value === "string") {
    return value;
  }

  return (
    value.name ||
    value.studentName ||
    value.fullName ||
    value.title ||
    value.email ||
    getId(value) ||
    "—"
  );
};

const getAssessmentName = (assessment) => {
  return (
    assessment.title ||
    assessment.name ||
    assessment.assessmentName ||
    getId(assessment)
  );
};

const formatNumber = (value) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? number.toFixed(2)
    : "0.00";
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getErrorMessage = (error) => {
  return (
    error?.data?.message ||
    error?.data?.error ||
    error?.error ||
    error?.message ||
    "An unexpected error occurred."
  );
};

export default TeacherAssessmentResultsPage;
