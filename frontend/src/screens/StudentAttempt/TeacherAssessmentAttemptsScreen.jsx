
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ChevronDown,
  FileText,
  Filter,
  History,
  Loader2,
  Pencil,
  RefreshCw,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";

import {
  useGetAssessmentAttemptsForTeacherQuery,
} from "../../slices/answerEvaluationApiSlice";

import {
  useGetMyAssessmentsQuery,
} from "../../slices/assessmentApiSlice";

const TeacherAssessmentAttemptsScreen = () => {
  const navigate = useNavigate();
  const [assessmentId, setAssessmentId] = useState("");

const [statusFilter, setStatusFilter] = useState("");
const [assessmentTypeFilter, setAssessmentTypeFilter] = useState("");

const assessmentStatuses = [
  { value: "DRAFT", label: "Draft" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const assessmentTypes = [
  { value: "CHAPTER_TEST", label: "Chapter Test" },
  { value: "UNIT_TEST", label: "Unit Test" },
  { value: "MONTHLY_TEST", label: "Monthly Test" },
  { value: "REVISION_TEST", label: "Revision Test" },
  { value: "MOCK_EXAM", label: "Mock Exam" },
  { value: "PRE_BOARD", label: "Pre Board" },
  { value: "BOARD_PRACTICE", label: "Board Practice" },
];

  // Load assessments assigned to the current teacher.
  const {
    data: assessmentsResponse,
    isLoading: assessmentsLoading,
    isError: assessmentsError,
    error: assessmentsErrorDetails,
    refetch: refetchAssessments,
  } = useGetMyAssessmentsQuery();

  const assessments = Array.isArray(assessmentsResponse)
    ? assessmentsResponse
    : Array.isArray(assessmentsResponse?.assessments)
      ? assessmentsResponse.assessments
      : Array.isArray(assessmentsResponse?.data?.assessments)
        ? assessmentsResponse.data.assessments
        : Array.isArray(assessmentsResponse?.data)
          ? assessmentsResponse.data
          : [];

          // Filter assessments based on selected status and assessment type.
const filteredAssessments = assessments.filter((assessment) => {
  const matchesStatus =
    !statusFilter || assessment.status === statusFilter;

  const matchesType =
    !assessmentTypeFilter ||
    assessment.assessmentType === assessmentTypeFilter;

  return matchesStatus && matchesType;
});

// Clear the selected assessment whenever filters change.
const handleStatusFilterChange = (event) => {
  setStatusFilter(event.target.value);
  setAssessmentId("");
};

const handleAssessmentTypeFilterChange = (event) => {
  setAssessmentTypeFilter(event.target.value);
  setAssessmentId("");
};

  // Fetch attempts using only the selected assessment ID.
  const {
    data: attemptsResponse,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAssessmentAttemptsForTeacherQuery(
    assessmentId,
    { skip: !assessmentId }
  );

  const attempts = Array.isArray(attemptsResponse)
    ? attemptsResponse
    : Array.isArray(attemptsResponse?.attempts)
      ? attemptsResponse.attempts
      : Array.isArray(attemptsResponse?.data?.attempts)
        ? attemptsResponse.data.attempts
        : Array.isArray(attemptsResponse?.data)
          ? attemptsResponse.data
          : [];

  const selectedAssessment = assessments.find(
    (assessment) => assessment._id === assessmentId
  );

  const getStudentName = (student) => {
    if (!student) return "Unknown Student";

    if (typeof student === "string") {
      return "Unknown Student";
    }

    if (student.name?.trim()) {
      return student.name;
    }

    const fullName = [
      student.firstName,
      student.middleName,
      student.lastName,
    ]
      .filter((part) => typeof part === "string" && part.trim())
      .join(" ");

    return (
      fullName ||
      student.studentName ||
      student.user?.name ||
      "Unknown Student"
    );
  };

  const getAssessmentName = (assessment) => {
    if (!assessment) return "Assessment";

    return (
      assessment.title ||
      assessment.name ||
      assessment.assessmentName ||
      "Assessment"
    );
  };

  const getStatusConfig = (status) => {
    const configs = {
      IN_PROGRESS: {
        label: "In Progress",
        className: "border-amber-200 bg-amber-50 text-amber-700",
      },
      SUBMITTED: {
        label: "Submitted",
        className: "border-blue-200 bg-blue-50 text-blue-700",
      },
      EVALUATING: {
        label: "Evaluating",
        className: "border-purple-200 bg-purple-50 text-purple-700",
      },
      EVALUATED: {
        label: "Evaluated",
        className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      },
    };

    return (
      configs[status] || {
        label: status || "Unknown",
        className: "border-gray-200 bg-gray-50 text-gray-600",
      }
    );
  };

  const formatDateTime = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTimeSpent = (seconds = 0) => {
    const totalSeconds = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    if (minutes === 0) return `${remainingSeconds}s`;

    return `${minutes}m ${remainingSeconds}s`;
  };

  // Only submissions awaiting evaluation are displayed.
  const evaluableAttempts = attempts.filter((attempt) =>
    ["SUBMITTED", "EVALUATING"].includes(attempt.status)
  );

  const handleEvaluate = (attempt) => {
    if (!attempt?._id) return;

    navigate(`/answer-evaluations/create/${attempt._id}`, {
      state: {
        attemptId: attempt._id,
        assessmentId,
        assessmentName: getAssessmentName(
          attempt.assessment || selectedAssessment
        ),
        studentName: getStudentName(attempt.student),
      },
    });
  };

  const handleRefresh = () => {
    if (assessmentId) {
      refetch();
    } else {
      refetchAssessments();
    }
  };

  const isRefreshing =
    assessmentsLoading || (Boolean(assessmentId) && isFetching);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 px-2 py-3 sm:px-4 sm:py-4 lg:px-6">
      <div className="mx-auto w-full max-w-7xl min-w-0">
        {/* Header actions */}
        <div className="mb-3 flex flex-row flex-wrap items-center justify-between gap-2 sm:mb-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex min-h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/20 sm:text-sm"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex w-fit items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isRefreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="min-w-0 overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-xl backdrop-blur-xl">
          {/* Title */}
          <div className="border-b border-white/10 px-3 py-3 sm:px-4 sm:py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white sm:h-11 sm:w-11">
                  <History size={22} />
                </div>

                <div>
                  <h1 className="text-lg font-bold leading-tight text-white sm:text-xl">
                    Student Answer Evaluation
                  </h1>
                  <p className="mt-0.5 text-xs text-white/70 sm:text-sm">
                    Select an assessment to review student submissions.
                  </p>
                </div>
              </div>

              {assessmentId && !isLoading && !isError && (
                <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white">
                  <Users size={18} />
                  <div>
                    <p className="text-xs text-white/60">
                      Submissions Ready
                    </p>
                    <p className="text-lg font-bold">
                      {evaluableAttempts.length}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          
{/* Assessment Filters and Selector */}
<div className="border-b border-white/10 bg-white/5 px-3 py-3 sm:px-4">

  {/* Filters */}
  <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-2">

    {/* Status Filter */}
    <div>
      <label
        htmlFor="assessment-status-filter"
        className="mb-1 block text-[11px] font-semibold text-white"
      >
        Assessment Status
      </label>

      <div className="relative">
        <select
          id="assessment-status-filter"
          value={statusFilter}
          onChange={handleStatusFilterChange}
          disabled={assessmentsLoading || assessmentsError}
          className="h-9 w-full min-w-0 appearance-none rounded-lg border border-white/30 bg-white px-3 pr-9 text-sm text-gray-800 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200"
        >
          <option value="">All Statuses</option>

          {assessmentStatuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
        />
      </div>
    </div>

    {/* Assessment Type Filter */}
    <div>
      <label
        htmlFor="assessment-type-filter"
        className="mb-1 block text-[11px] font-semibold text-white"
      >
        Assessment Type
      </label>

      <div className="relative">
        <select
          id="assessment-type-filter"
          value={assessmentTypeFilter}
          onChange={handleAssessmentTypeFilterChange}
          disabled={assessmentsLoading || assessmentsError}
          className="h-9 w-full min-w-0 appearance-none rounded-lg border border-white/30 bg-white px-3 pr-9 text-sm text-gray-800 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200"
        >
          <option value="">All Assessment Types</option>

          {assessmentTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
        />
      </div>
    </div>

  </div>

  {/* Assessment Selector */}
  <div>
    <label
      htmlFor="teacher-assessment"
      className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-white"
    >
      <FileText size={17} />
      Select Assessment
    </label>

    <div className="relative">
      <select
        id="teacher-assessment"
        value={assessmentId}
        onChange={(event) => setAssessmentId(event.target.value)}
        disabled={assessmentsLoading || assessmentsError}
        className="h-10 w-full min-w-0 appearance-none rounded-lg border border-white/30 bg-white px-3 pr-10 text-sm font-medium text-gray-800 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200 disabled:bg-gray-100"
      >
        <option value="">
          {assessmentsLoading
            ? "Loading your assessments..."
            : assessmentsError
              ? "Unable to load assessments"
              : filteredAssessments.length === 0
                ? "No matching assessments found"
                : "Choose an assessment"}
        </option>

        {filteredAssessments.map((assessment) => (
          <option
            key={assessment._id}
            value={assessment._id}
          >
            {getAssessmentName(assessment)}
            {" - "}
            {assessment.assessmentType?.replace(/_/g, " ")}
            {" - "}
            {assessment.status}
          </option>
        ))}
      </select>

      <ChevronDown
        size={18}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
      />
    </div>

    {/* Filter Information */}
    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">

      <p className="text-xs text-white/70">
        Showing {filteredAssessments.length} of {assessments.length} assessments
      </p>

      {(statusFilter || assessmentTypeFilter) && (
        <button
          type="button"
          onClick={() => {
            setStatusFilter("");
            setAssessmentTypeFilter("");
            setAssessmentId("");
          }}
          className="flex items-center gap-1 text-xs font-medium text-cyan-200 hover:text-white"
        >
          <XCircle size={14} />
          Clear Filters
        </button>
      )}

    </div>

    {assessmentsError && (
      <div className="mt-3 text-sm text-white">
        {assessmentsErrorDetails?.data?.message ||
          "Unable to load your assessments."}

        <button
          type="button"
          onClick={refetchAssessments}
          className="ml-2 underline"
        >
          Try again
        </button>
      </div>
    )}
  </div>
</div>


          {/* Submission list */}
          {!assessmentId ? (
            <div className="px-3 py-8 text-center sm:px-5 sm:py-10">
              <Filter size={34} className="mx-auto text-white" />

              <h2 className="mt-3 text-base font-bold text-white sm:text-lg">
                Choose an Assessment
              </h2>

              <p className="mx-auto mt-1.5 max-w-lg text-xs text-white/70 sm:text-sm">
                Select an assessment to view student submissions
                available for evaluation.
              </p>
            </div>
          ) : isLoading ? (
            <div className="flex min-h-[160px] items-center justify-center gap-2 text-sm text-white">
              <Loader2 size={30} className="animate-spin" />
              Loading student submissions...
            </div>
          ) : isError ? (
            <div className="px-3 py-8 text-center text-white sm:py-10">
              <XCircle size={32} className="mx-auto" />

              <h2 className="mt-3 text-base font-bold sm:text-lg">
                Unable to Load Submissions
              </h2>

              <p className="mt-1.5 text-xs text-white/70 sm:text-sm">
                {error?.data?.message ||
                  error?.error ||
                  "Please try again."}
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 min-h-9 rounded-lg bg-white px-4 py-2 text-sm text-indigo-700"
              >
                Try Again
              </button>
            </div>
          ) : evaluableAttempts.length === 0 ? (
            <div className="px-3 py-8 text-center text-white sm:py-10">
              <Users size={34} className="mx-auto" />

              <h2 className="mt-5 text-xl font-bold">
                No Submissions Ready for Evaluation
              </h2>

              <p className="mx-auto mt-1.5 max-w-lg text-xs text-white/70 sm:text-sm">
                No submitted or currently evaluating attempts were
                found for this assessment.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 p-2.5 sm:gap-3 sm:p-4 lg:grid-cols-2">
              {evaluableAttempts.map((attempt) => {
                const statusConfig = getStatusConfig(attempt.status);

                return (
                  <div
                    key={attempt._id}
                    className="min-w-0 rounded-xl border border-white/20 bg-white p-3 shadow-md sm:p-3.5"
                  >
                    <div className="flex min-w-0 flex-col gap-2.5">
                      {/* Student details */}
                      <div className="flex min-w-0 items-start gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                          <UserRound size={19} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="break-words font-bold text-gray-800">
                            {getStudentName(attempt.student)}
                          </h3>

                          <p className="mt-0.5 break-words text-xs text-gray-500">
                            {getAssessmentName(
                              attempt.assessment || selectedAssessment
                            )}
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusConfig.className}`}
                            >
                              {statusConfig.label}
                            </span>

                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600">
                              Attempt #{attempt.attemptNumber ?? "-"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Attempt statistics */}
                      <div className="grid min-w-0 grid-cols-3 gap-1.5">
                        <div className="min-w-0 rounded-lg bg-indigo-50 p-2">
                          <p className="text-[10px] leading-tight text-indigo-600 sm:text-xs">
                            Questions
                          </p>
                          <p className="mt-0.5 break-words text-xs font-bold text-gray-800 sm:text-sm">
                            {attempt.attemptedQuestions ?? 0}/
                            {attempt.totalQuestions ?? 0}
                          </p>
                        </div>

                        <div className="min-w-0 rounded-lg bg-sky-50 p-2">
                          <p className="text-[10px] leading-tight text-sky-600 sm:text-xs">
                            Time Spent
                          </p>
                          <p className="mt-0.5 break-words text-xs font-bold text-gray-800 sm:text-sm">
                            {formatTimeSpent(attempt.timeSpent)}
                          </p>
                        </div>

                        <div className="col-span-1 min-w-0 rounded-lg bg-purple-50 p-2">
                          <p className="text-[10px] leading-tight text-purple-600 sm:text-xs">
                            Submitted
                          </p>
                          <p className="mt-0.5 break-words text-[11px] font-semibold leading-tight text-gray-800 sm:text-xs">
                            {formatDateTime(attempt.submittedAt)}
                          </p>
                        </div>
                      </div>

                      {/* Evaluate action */}
                      <button
                        type="button"
                        onClick={() => handleEvaluate(attempt)}
                        className="flex min-h-9 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-2 text-xs font-semibold text-white shadow transition hover:from-emerald-600 hover:to-teal-700 sm:text-sm"
                      >
                        <Pencil size={16} />
                        {attempt.status === "EVALUATING"
                          ? "Continue Evaluation"
                          : "Evaluate"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherAssessmentAttemptsScreen;
