import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  Pencil,
  ClipboardList,
  CalendarDays,
  Clock3,
  FileQuestion,
  Award,
  AlertCircle,
  Filter,
  RotateCcw,
} from "lucide-react";

import { useGetMyAssessmentsQuery } from "../../slices/assessmentApiSlice";
import { usePublishAssessmentResultsMutation } from "../../slices/resultApiSlice";

const ASSESSMENT_TYPES = [
  { value: "CHAPTER_TEST", label: "Chapter Test" },
  { value: "UNIT_TEST", label: "Unit Test" },
  { value: "MONTHLY_TEST", label: "Monthly Test" },
  { value: "REVISION_TEST", label: "Revision Test" },
  { value: "MOCK_EXAM", label: "Mock Exam" },
  { value: "PRE_BOARD", label: "Pre Board" },
  { value: "BOARD_PRACTICE", label: "Board Practice" },
];

const ASSESSMENT_STATUSES = [
  { value: "DRAFT", label: "Draft" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const getStatusStyles = (status) => {
  const styles = {
    DRAFT: "bg-slate-100 text-slate-700 border-slate-200",
    SCHEDULED: "bg-blue-50 text-blue-700 border-blue-200",
    ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    COMPLETED: "bg-purple-50 text-purple-700 border-purple-200",
    CANCELLED: "bg-red-50 text-red-700 border-red-200",
  };
  return styles[status] || "bg-slate-100 text-slate-700 border-slate-200";
};

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatAssessmentType = (type) => {
  if (!type) return "-";
  return type
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
};

const MyAssessmentsScreen = () => {
  const {
    data: assessments = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetMyAssessmentsQuery();

  const [publishAssessmentResults, { isLoading: isPublishing }] =
    usePublishAssessmentResultsMutation();

  const [publishingAssessmentId, setPublishingAssessmentId] = useState(null);
  const [publishFeedback, setPublishFeedback] = useState({});
  const [assessmentType, setAssessmentType] = useState("");
  const [status, setStatus] = useState("");

  const filteredAssessments = useMemo(() => {
    return assessments.filter((assessment) => {
      const matchesType =
        !assessmentType || assessment.assessmentType === assessmentType;
      const matchesStatus = !status || assessment.status === status;
      return matchesType && matchesStatus;
    });
  }, [assessments, assessmentType, status]);

  const resetFilters = () => {
    setAssessmentType("");
    setStatus("");
  };

  const hasActiveFilters = Boolean(assessmentType || status);

  const handlePublishResults = async (assessmentId) => {
    try {
      setPublishingAssessmentId(assessmentId);
      setPublishFeedback((prev) => ({ ...prev, [assessmentId]: null }));

      const response = await publishAssessmentResults(assessmentId).unwrap();

      setPublishFeedback((prev) => ({
        ...prev,
        [assessmentId]: {
          success: true,
          message: response.message,
          totalAttempts: response.totalAttempts,
          publishedAttempts: response.publishedAttempts,
        },
      }));
    } catch (error) {
      setPublishFeedback((prev) => ({
        ...prev,
        [assessmentId]: {
          success: false,
          message:
            error?.data?.message || "Unable to publish assessment results.",
          totalAttempts: error?.data?.totalAttempts,
          notEvaluatedAttempts: error?.data?.notEvaluatedAttempts,
          evaluatedAttempts: error?.data?.evaluatedAttempts,
        },
      }));
    } finally {
      setPublishingAssessmentId(null);
    }
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-50 px-3 py-3 sm:px-5 sm:py-5">
      <div className="mx-auto w-full max-w-7xl">
        {/* Compact page heading */}
        <section className="mb-3 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-4 py-4 text-white shadow-sm sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="shrink-0 rounded-lg bg-white/15 p-2">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-100 sm:text-xs">
                  Assessment Management
                </p>
                <h1 className="text-lg font-bold leading-tight sm:text-2xl">
                  My Assessments
                </h1>
                <p className="mt-0.5 text-xs text-blue-100">
                  Assessments created by you
                </p>
              </div>
            </div>
            <div className="shrink-0 rounded-lg bg-white/15 px-3 py-2 text-center">
              <p className="text-xl font-bold leading-none">{assessments.length}</p>
              <p className="mt-1 text-[10px] text-blue-100">Total</p>
            </div>
          </div>
        </section>

        {isError && (
          <section className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Unable to load assessments</p>
              <p className="mt-1 break-words text-xs">
                {error?.data?.message ||
                  "Something went wrong while loading your assessments."}
              </p>
              <button
                type="button"
                onClick={refetch}
                className="mt-2 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          </section>
        )}

        {!isLoading && !isError && (
          <section className="mb-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-semibold text-slate-800">
                  Filter Assessments
                </h2>
              </div>
              {hasActiveFilters && (
                <span className="rounded-full bg-indigo-50 px-2 py-1 text-[10px] font-medium text-indigo-700">
                  Filters applied
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <div className="min-w-0">
                <label
                  htmlFor="assessment-type-filter"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Assessment Type
                </label>
                <select
                  id="assessment-type-filter"
                  value={assessmentType}
                  onChange={(e) => setAssessmentType(e.target.value)}
                  className="min-h-10 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">All Assessment Types</option>
                  {ASSESSMENT_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="assessment-status-filter"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Assessment Status
                </label>
                <select
                  id="assessment-status-filter"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="min-h-10 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">All Statuses</option>
                  {ASSESSMENT_STATUSES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                disabled={!hasActiveFilters}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <p className="mt-2 text-[11px] text-slate-500">
              Showing{" "}
              <span className="font-semibold text-indigo-600">
                {filteredAssessments.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {assessments.length}
              </span>{" "}
              assessments
            </p>
          </section>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="mb-3 h-5 w-3/4 rounded bg-slate-200" />
                <div className="mb-4 h-3 w-1/2 rounded bg-slate-200" />
                <div className="grid grid-cols-2 gap-2">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-12 rounded-lg bg-slate-200" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : !isError && filteredAssessments.length === 0 ? (
          <section className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ClipboardList className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-800">
              {assessments.length === 0
                ? "No assessments found"
                : "No matching assessments"}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">
              {assessments.length === 0
                ? "Assessments created by your account will appear here."
                : "No assessments match the selected filters. Change the filters or clear them."}
            </p>
            {assessments.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Clear Filters
              </button>
            )}
          </section>
        ) : (
          <section className="relative">
            {isFetching && (
              <span className="absolute right-1 top-1 z-10 rounded-full bg-white px-2 py-1 text-[10px] font-medium text-slate-500 shadow">
                Refreshing...
              </span>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredAssessments.map((assessment) => (
                <article
                  key={assessment._id}
                  className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="border-b border-slate-100 p-3">
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h2 className="break-words text-sm font-bold leading-5 text-slate-800 sm:text-base">
                          {assessment.title}
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {assessment.subject?.name || "Subject not available"}
                        </p>
                      </div>
                      <span
                        className={`max-w-[42%] shrink-0 rounded-full border px-2 py-1 text-[9px] font-semibold leading-tight ${getStatusStyles(
                          assessment.status
                        )}`}
                      >
                        {assessment.status}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-semibold text-indigo-700">
                        {formatAssessmentType(assessment.assessmentType)}
                      </span>
                      {assessment.stream?.name && (
                        <span className="rounded-md bg-cyan-50 px-2 py-1 text-[10px] font-semibold text-cyan-700">
                          {assessment.stream.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-3">
                    <div className="min-w-0 rounded-lg bg-slate-50 p-2">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                        <span className="text-[10px] font-medium">Academic Year</span>
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-slate-700">
                        {assessment.academicYear?.name || "-"}
                      </p>
                    </div>
                    <div className="min-w-0 rounded-lg bg-slate-50 p-2">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <ClipboardList className="h-3.5 w-3.5 shrink-0" />
                        <span className="text-[10px] font-medium">Class</span>
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-slate-700">
                        {assessment.class?.name || "-"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <FileQuestion className="h-3.5 w-3.5 shrink-0" />
                        <span className="text-[10px] font-medium">Questions</span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {assessment.totalQuestions}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Award className="h-3.5 w-3.5 shrink-0" />
                        <span className="text-[10px] font-medium">Marks</span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {assessment.totalMarks}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 px-3 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="h-3.5 w-3.5" />
                        {assessment.durationMinutes} min
                      </span>
                      <span>Starts {formatDate(assessment.startDate)}</span>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <Link
                        to={`/assessments/${assessment._id}`}
                        className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                      <Link
                        to={`/assessments/${assessment._id}/edit`}
                        className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-2 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      {assessment.status === "ACTIVE" && (
                        <button
                          type="button"
                          onClick={() => handlePublishResults(assessment._id)}
                          disabled={isPublishing}
                          className="col-span-2 inline-flex min-h-9 items-center justify-center rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {publishingAssessmentId === assessment._id
                            ? "PUBLISHING..."
                            : "PUBLISH RESULTS"}
                        </button>
                      )}
                    </div>

                    {publishFeedback[assessment._id] && (
                      <div
                        className={`mt-2 rounded-lg border p-2.5 text-xs ${
                          publishFeedback[assessment._id].success
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        <p className="font-semibold">
                          {publishFeedback[assessment._id].success
                            ? "Publication Successful"
                            : "Publication Failed"}
                        </p>
                        <p className="mt-1 break-words">
                          {publishFeedback[assessment._id].message}
                        </p>
                        {publishFeedback[assessment._id].success && (
                          <p className="mt-1 font-medium">
                            Published Attempts:{" "}
                            {publishFeedback[assessment._id].publishedAttempts}
                          </p>
                        )}
                        {!publishFeedback[assessment._id].success &&
                          publishFeedback[assessment._id].totalAttempts !==
                            undefined && (
                            <div className="mt-1 space-y-0.5">
                              <p>
                                Total Attempts:{" "}
                                {publishFeedback[assessment._id].totalAttempts}
                              </p>
                              <p>
                                Evaluated:{" "}
                                {publishFeedback[assessment._id].evaluatedAttempts}
                              </p>
                              <p className="font-semibold">
                                Not Evaluated:{" "}
                                {
                                  publishFeedback[assessment._id]
                                    .notEvaluatedAttempts
                                }
                              </p>
                            </div>
                          )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-slate-100 bg-slate-50 px-3 py-2 text-[10px] text-slate-500">
                    <span>Created {formatDateTime(assessment.createdAt)}</span>
                    <span className="font-medium text-slate-400">
                      {assessment.section?.name || ""}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default MyAssessmentsScreen;
