import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Filter,
  History,
  Loader2,
  RefreshCw,
  Target,
  Timer,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useGetMyStudentAttemptsQuery } from "../../slices/studentAttemptApiSlice";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return `${date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  })}, ${date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
};

const formatDuration = (minutes) => {
  if (!minutes) return "0 min";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
};

const getStatusConfig = (value) => {
  const configs = {
    IN_PROGRESS: {
      label: "In Progress",
      className: "border-amber-200 bg-amber-50 text-amber-700",
      icon: Clock3,
    },
    SUBMITTED: {
      label: "Submitted",
      className: "border-blue-200 bg-blue-50 text-blue-700",
      icon: CheckCircle2,
    },
    EVALUATING: {
      label: "Evaluating",
      className: "border-purple-200 bg-purple-50 text-purple-700",
      icon: Loader2,
    },
    EVALUATED: {
      label: "Evaluated",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      icon: Award,
    },
    ABANDONED: {
      label: "Abandoned",
      className: "border-gray-200 bg-gray-100 text-gray-600",
      icon: XCircle,
    },
    EXPIRED: {
      label: "Expired",
      className: "border-red-200 bg-red-50 text-red-700",
      icon: XCircle,
    },
  };

  return (
    configs[value] || {
      label: value || "Unknown",
      className: "border-gray-200 bg-gray-100 text-gray-600",
      icon: FileText,
    }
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

const getPercentage = (attempt) => {
  if (
    !attempt.totalMarks ||
    attempt.obtainedMarks === undefined ||
    attempt.obtainedMarks === null
  ) {
    return 0;
  }

  return Math.min(
    100,
    Math.round((attempt.obtainedMarks / attempt.totalMarks) * 100)
  );
};

const Metric = ({ icon: Icon, label, value, tone = "indigo" }) => {
  const tones = {
    indigo: "bg-indigo-50 text-indigo-600",
    purple: "bg-purple-50 text-purple-600",
    emerald: "bg-emerald-50 text-emerald-600",
    sky: "bg-sky-50 text-sky-600",
  };

  return (
    <div className="flex min-w-0 items-center justify-between gap-1.5 border-b border-slate-100 px-1.5 py-2 last:border-b-0">
      <span className="flex min-w-0 items-center gap-1 text-[11px] font-medium text-slate-600">
        <Icon size={13} className="shrink-0" />
        <span className="truncate">{label}</span>
      </span>
      <span className="shrink-0 whitespace-nowrap text-xs font-bold tabular-nums text-slate-900">
        {value}
      </span>
    </div>
  );
};

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-center justify-between gap-1.5 border-b border-slate-100 px-1.5 py-1.5 text-[11px] leading-4 last:border-b-0">
    <div className="flex min-w-0 items-center gap-1 text-slate-500">
      <Icon size={12} className="shrink-0" />
      <span className="truncate">{label}</span>
    </div>
    <span className="shrink-0 whitespace-nowrap text-right text-[11px] font-semibold tabular-nums text-slate-800">
      {value}
    </span>
  </div>
);

const StudentAttemptsScreen = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState("");
  const [assessmentId, setAssessmentId] = useState("");

  const {
    data: attempts = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetMyStudentAttemptsQuery(
    {
      ...(assessmentId ? { assessmentId } : {}),
      ...(status ? { status } : {}),
    },
    { refetchOnMountOrArgChange: true }
  );

  const assessmentOptions = useMemo(() => {
    const map = new Map();
    attempts.forEach((attempt) => {
      const assessment = attempt.assessment;
      if (assessment?._id) map.set(assessment._id, assessment);
    });
    return Array.from(map.values());
  }, [attempts]);

  const handleViewAttempt = (attempt) => {
    const selectedAssessmentId = attempt.assessment?._id;
    const studentId = attempt.student?._id;

    if (!selectedAssessmentId || !studentId) {
      console.error("Assessment ID or Student ID is missing");
      return;
    }

    navigate(
      `/results/assessment/${selectedAssessmentId}/student/${studentId}`
    );
  };

  const clearFilters = () => {
    setStatus("");
    setAssessmentId("");
  };

  const hasFilters = Boolean(status || assessmentId);

  return (
    <main className="min-h-screen w-full max-w-none overflow-x-hidden bg-slate-50 px-0 py-0 sm:px-3 sm:py-4">
      <div className="mx-auto w-full max-w-none">
        {/* Compact page actions */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
          >
            <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="w-full min-w-0 bg-transparent p-0 sm:rounded-xl sm:border sm:border-slate-200 sm:bg-white sm:p-4 sm:shadow-sm lg:p-5">
          {/* Title and count */}
          <header className="mb-2 flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3 sm:mb-3 sm:rounded-lg sm:border sm:p-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <History size={21} />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold leading-tight text-slate-900 sm:text-2xl">
                  My Attempts
                </h1>
                <p className="mt-0.5 text-[11px] leading-4 text-slate-500 sm:text-sm">
                  Assessment history and results
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-700 sm:px-4">
              <BarChart3 size={17} />
              <div>
                <p className="text-[10px] leading-3 text-slate-500 sm:text-xs">
                  Total
                </p>
                <p className="text-lg font-bold leading-5">{attempts.length}</p>
              </div>
            </div>
          </header>

          {/* Filters */}
          <section className="mb-2 border-b border-slate-200 bg-white px-3 py-2 sm:mb-4 sm:rounded-lg sm:border sm:p-3">
            <div className="mb-2 flex items-center justify-between gap-2 text-slate-800">
              <div className="flex items-center gap-1.5">
                <Filter size={16} />
                <h2 className="text-sm font-semibold">Filter attempts</h2>
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="min-h-8 rounded-md px-2 text-xs font-semibold text-indigo-700 underline underline-offset-2 hover:bg-white/10"
                >
                  Clear filters
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="attempt-assessment-filter"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Assessment
                </label>
                <select
                  id="attempt-assessment-filter"
                  value={assessmentId}
                  onChange={(event) => setAssessmentId(event.target.value)}
                  className="min-h-10 w-full min-w-0 rounded-lg border border-white/30 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="">All assessments</option>
                  {assessmentOptions.map((assessment) => (
                    <option key={assessment._id} value={assessment._id}>
                      {getAssessmentName(assessment)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="attempt-status-filter"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Status
                </label>
                <select
                  id="attempt-status-filter"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="min-h-10 w-full min-w-0 rounded-lg border border-white/30 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="">All statuses</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="EVALUATING">Evaluating</option>
                  <option value="EVALUATED">Evaluated</option>
                  <option value="ABANDONED">Abandoned</option>
                  <option value="EXPIRED">Expired</option>
                </select>
              </div>
            </div>
          </section>

          {/* Results */}
          {isLoading ? (
            <div className="flex min-h-40 items-center justify-center rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-2 text-slate-800">
                <Loader2 size={25} className="animate-spin" />
                <p className="text-sm">Loading your attempts...</p>
              </div>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200/30 bg-red-500/10 p-5 text-center text-slate-800">
              <XCircle size={32} className="mx-auto mb-2 text-red-200" />
              <h3 className="text-base font-semibold">
                Unable to load attempts
              </h3>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Something went wrong while loading your assessment history.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 min-h-10 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                Try again
              </button>
            </div>
          ) : attempts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-9 text-center text-slate-800">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
                <FileText size={24} />
              </div>
              <h3 className="mt-3 text-lg font-semibold">No attempts found</h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500 sm:text-sm">
                {hasFilters
                  ? "No attempts match the selected filters. Change or clear the filters to see more results."
                  : "You have not completed any assessment attempts yet."}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-3 min-h-10 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="flex w-full min-w-0 flex-col gap-1.5">
              {attempts.map((attempt) => {
                const statusConfig = getStatusConfig(attempt.status);
                const StatusIcon = statusConfig.icon;
                const percentage = getPercentage(attempt);

                return (
                  <article
                    key={attempt._id}
                    className="w-full min-w-0 overflow-hidden border-b border-slate-200 bg-white pb-2 last:border-b-0 sm:rounded-lg sm:border sm:p-3"
                  >
                    {/* Assessment title and status */}
                    <div className="flex min-w-0 flex-row items-center justify-between gap-2 bg-white px-3 py-2 sm:rounded-md sm:bg-slate-50">
                      <div className="min-w-0">
                        <div className="mb-0 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
                          <FileText size={13} />
                          Assessment
                        </div>
                        <h3 className="line-clamp-2 min-w-0 text-[13px] font-bold leading-4 text-slate-800 sm:text-base">
                          {getAssessmentName(attempt.assessment)}
                        </h3>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold leading-3 ${statusConfig.className}`}
                      >
                        <StatusIcon
                          size={12}
                          className={
                            attempt.status === "EVALUATING"
                              ? "animate-spin"
                              : ""
                          }
                        />
                        <span className="break-words">
                          {statusConfig.label}
                        </span>
                      </span>
                    </div>

                    <div className="min-w-0 px-3 py-0.5 sm:px-0 sm:pt-2">
                      {/* Compact metrics: 2 columns on small screens */}
                      <div className="grid w-full min-w-0 grid-cols-2 gap-x-2 border-y border-slate-100 sm:gap-x-6">
                        <Metric
                          icon={Target}
                          label="Attempt"
                          value={`#${attempt.attemptNumber ?? "-"}`}
                          tone="indigo"
                        />
                        <Metric
                          icon={FileText}
                          label="Questions"
                          value={`${attempt.attemptedQuestions || 0}/${attempt.totalQuestions || 0}`}
                          tone="purple"
                        />
                        <Metric
                          icon={Award}
                          label="Marks"
                          value={`${attempt.obtainedMarks || 0}/${attempt.totalMarks || 0}`}
                          tone="emerald"
                        />
                        <Metric
                          icon={Timer}
                          label="Duration"
                          value={formatDuration(attempt.durationMinutes)}
                          tone="sky"
                        />
                      </div>

                      {attempt.status === "EVALUATED" && (
                        <div className="mt-1 border-b border-slate-100 px-0 py-1.5">
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-600">
                              Score
                            </span>
                            <span className="text-sm font-bold text-emerald-700">
                              {percentage}%
                            </span>
                          </div>
                          <div
                            className="h-1.5 overflow-hidden rounded-full bg-emerald-100"
                            role="progressbar"
                            aria-valuenow={percentage}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Score ${percentage}%`}
                          >
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Dates and time */}
                      <div className="mt-1 grid grid-cols-2 gap-x-2 sm:gap-x-4">
                        <InfoRow
                          icon={CalendarDays}
                          label="Started"
                          value={formatDateTime(attempt.startedAt)}
                        />
                        {attempt.submittedAt && (
                          <InfoRow
                            icon={CheckCircle2}
                            label="Submitted"
                            value={formatDateTime(attempt.submittedAt)}
                          />
                        )}
                        <InfoRow
                          icon={Clock3}
                          label="Time spent"
                          value={`${Math.floor((attempt.timeSpent || 0) / 60)}m ${(attempt.timeSpent || 0) % 60}s`}
                        />
                        <InfoRow
                          icon={History}
                          label="Attempt date"
                          value={formatDate(attempt.createdAt)}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleViewAttempt(attempt)}
                        className="mt-2 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-600 hover:via-purple-600 hover:to-pink-500 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:ring-offset-2"
                      >
                        <Eye size={16} />
                        View Attempt
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default StudentAttemptsScreen;
