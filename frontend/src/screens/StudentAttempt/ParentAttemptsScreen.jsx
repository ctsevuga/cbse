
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
  Users,
  XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  useGetMyChildrenAttemptsQuery,
} from "../../slices/studentAttemptApiSlice";

const ParentAttemptsScreen = ({ slug: propSlug }) => {
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);

  const slug =
    propSlug ||
    userInfo?.school?.slug ||
    userInfo?.schoolSlug;

  // Filters
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [status, setStatus] = useState("");
  const [assessmentId, setAssessmentId] = useState("");

  // Fetch attempts
  const {
    data: attempts = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetMyChildrenAttemptsQuery(
    { slug },
    {
      skip: !slug,
      refetchOnMountOrArgChange: true,
    }
  );

  // Format helpers
  const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDuration = (minutes) => {
    if (!minutes) return "0 min";

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours && mins) return `${hours}h ${mins}m`;
    if (hours) return `${hours}h`;

    return `${mins}m`;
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

  const getStudentName = (student) => {
    if (!student || typeof student === "string") {
      return "Student";
    }

    return (
      student.name ||
      student.user?.name ||
      student.studentName ||
      "Student"
    );
  };

  const getStudentDetails = (student) => {
    if (!student || typeof student === "string") return "";

    const className =
      student.class?.name ||
      student.class?.className ||
      "";

    const sectionName =
      student.section?.name ||
      student.section?.sectionName ||
      "";

    return [className, sectionName].filter(Boolean).join(" - ");
  };

  const getStudentId = (student) => {
    if (!student) return "";

    return typeof student === "string"
      ? student
      : student._id;
  };

  // Status configuration
  const getStatusConfig = (value) => {
    const configs = {
      IN_PROGRESS: {
        label: "In Progress",
        className: "bg-amber-50 text-amber-700 border-amber-200",
        icon: Clock3,
      },
      SUBMITTED: {
        label: "Submitted",
        className: "bg-blue-50 text-blue-700 border-blue-200",
        icon: CheckCircle2,
      },
      EVALUATING: {
        label: "Evaluating",
        className: "bg-purple-50 text-purple-700 border-purple-200",
        icon: Loader2,
      },
      EVALUATED: {
        label: "Evaluated",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon: Award,
      },
      ABANDONED: {
        label: "Abandoned",
        className: "bg-gray-100 text-gray-600 border-gray-200",
        icon: XCircle,
      },
      EXPIRED: {
        label: "Expired",
        className: "bg-red-50 text-red-700 border-red-200",
        icon: XCircle,
      },
    };

    return (
      configs[value] || {
        label: value || "Unknown",
        className: "bg-gray-100 text-gray-600 border-gray-200",
        icon: FileText,
      }
    );
  };

  // Child options
  const childOptions = useMemo(() => {
    const map = new Map();

    attempts.forEach((attempt) => {
      const student = attempt.student;
      const studentId = getStudentId(student);

      if (studentId) {
        map.set(studentId, student);
      }
    });

    return Array.from(map.values());
  }, [attempts]);

  // Assessment options
  const assessmentOptions = useMemo(() => {
    const map = new Map();

    attempts.forEach((attempt) => {
      const assessment = attempt.assessment;

      if (assessment?._id) {
        map.set(assessment._id, assessment);
      }
    });

    return Array.from(map.values());
  }, [attempts]);

  // Filter attempts
  const filteredAttempts = useMemo(() => {
    return attempts.filter((attempt) => {
      const attemptStudentId = getStudentId(attempt.student);

      const matchesStudent =
        !selectedStudentId ||
        attemptStudentId === selectedStudentId;

      const matchesAssessment =
        !assessmentId ||
        attempt.assessment?._id === assessmentId;

      const matchesStatus =
        !status || attempt.status === status;

      return (
        matchesStudent &&
        matchesAssessment &&
        matchesStatus
      );
    });
  }, [
    attempts,
    selectedStudentId,
    assessmentId,
    status,
  ]);

  // Statistics
  const statistics = useMemo(() => {
    const total = filteredAttempts.length;

    const evaluated = filteredAttempts.filter(
      (item) => item.status === "EVALUATED"
    ).length;

    const pending = filteredAttempts.filter(
      (item) =>
        ["SUBMITTED", "EVALUATING"].includes(item.status)
    ).length;

    const children = new Set(
      filteredAttempts
        .map((item) => getStudentId(item.student))
        .filter(Boolean)
    ).size;

    return {
      total,
      evaluated,
      pending,
      children,
    };
  }, [filteredAttempts]);

  // Navigation
  const handleViewAttempt = (attempt) => {
    const assessmentId = attempt.assessment?._id;
    const studentId = getStudentId(attempt.student);

    if (!assessmentId || !studentId) {
      console.error(
        "Assessment ID or Student ID is missing",
        attempt
      );
      return;
    }

    navigate(
      `/results/assessment/${assessmentId}/student/${studentId}`
    );
  };

  // Filters
  const clearFilters = () => {
    setSelectedStudentId("");
    setAssessmentId("");
    setStatus("");
  };

  const hasFilters = Boolean(
    selectedStudentId || assessmentId || status
  );

  // Score calculation
  const getPercentage = (attempt) => {
    if (
      !attempt.totalMarks ||
      attempt.obtainedMarks === undefined
    ) {
      return 0;
    }

    return Math.min(
      100,
      Math.round(
        (attempt.obtainedMarks / attempt.totalMarks) * 100
      )
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 px-2 py-3 sm:px-4 sm:py-5">

      <div className="mx-auto w-full max-w-7xl">

        {/* TOP ACTIONS */}

        <div className="mb-3 flex items-center justify-between gap-2">

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-white/20 sm:text-sm"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching || !slug}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-50 sm:text-sm"
          >
            <RefreshCw
              size={15}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>

        {/* MAIN CONTAINER */}

        <div className="min-w-0 overflow-hidden rounded-xl border border-white/20 bg-white/10 p-3 shadow-xl backdrop-blur-xl sm:p-5 lg:p-6">

          {/* HEADER */}

          <div className="mb-4 flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
              <History size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="break-words text-lg font-bold leading-tight text-white sm:text-2xl">
                Children's Assessment History
              </h1>

              <p className="mt-1 text-[11px] text-white/65 sm:text-sm">
                Monitor your children's assessment attempts and results
              </p>
            </div>

          </div>

          {/* SUMMARY CARDS */}

          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">

            <SummaryCard
              title="Total Attempts"
              value={statistics.total}
              icon={BarChart3}
              color="bg-indigo-400/15"
            />

            <SummaryCard
              title="Children"
              value={statistics.children}
              icon={Users}
              color="bg-blue-400/15"
            />

            <SummaryCard
              title="Evaluated"
              value={statistics.evaluated}
              icon={Award}
              color="bg-emerald-400/15"
            />

            <SummaryCard
              title="Awaiting Evaluation"
              value={statistics.pending}
              icon={Clock3}
              color="bg-amber-400/15"
            />

          </div>

          {/* FILTER SECTION */}

          <div className="mb-4 rounded-xl border border-white/15 bg-white/5 p-3">

            <div className="mb-3 flex items-center justify-between gap-2">

              <div className="flex items-center gap-2 text-white">
                <Filter size={16} />
                <h2 className="text-sm font-semibold">
                  Filters
                </h2>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[11px] font-semibold text-cyan-200 underline underline-offset-2"
                >
                  Clear All
                </button>
              )}

            </div>

            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">

              {/* CHILD */}

              <FilterField label="Select Child">
                <select
                  value={selectedStudentId}
                  onChange={(e) =>
                    setSelectedStudentId(e.target.value)
                  }
                  className="filter-select"
                >
                  <option value="">All Children</option>

                  {childOptions.map((student) => (
                    <option
                      key={getStudentId(student)}
                      value={getStudentId(student)}
                    >
                      {getStudentName(student)}
                    </option>
                  ))}
                </select>
              </FilterField>

              {/* ASSESSMENT */}

              <FilterField label="Assessment">
                <select
                  value={assessmentId}
                  onChange={(e) =>
                    setAssessmentId(e.target.value)
                  }
                  className="filter-select"
                >
                  <option value="">All Assessments</option>

                  {assessmentOptions.map((assessment) => (
                    <option
                      key={assessment._id}
                      value={assessment._id}
                    >
                      {getAssessmentName(assessment)}
                    </option>
                  ))}
                </select>
              </FilterField>

              {/* STATUS */}

              <FilterField label="Status">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Statuses</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="EVALUATING">Evaluating</option>
                  <option value="EVALUATED">Evaluated</option>
                  <option value="ABANDONED">Abandoned</option>
                  <option value="EXPIRED">Expired</option>
                </select>
              </FilterField>

              {/* CLEAR */}

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={!hasFilters}
                  className="h-10 w-full rounded-lg border border-white/25 bg-white/10 px-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Reset Filters
                </button>
              </div>

            </div>

            {hasFilters && (
              <div className="mt-2 flex flex-wrap gap-1.5">

                {selectedStudentId && (
                  <FilterTag
                    label={`Child: ${getStudentName(
                      childOptions.find(
                        (item) =>
                          getStudentId(item) === selectedStudentId
                      )
                    )}`}
                    onRemove={() => setSelectedStudentId("")}
                  />
                )}

                {assessmentId && (
                  <FilterTag
                    label={`Assessment: ${getAssessmentName(
                      assessmentOptions.find(
                        (item) => item._id === assessmentId
                      )
                    )}`}
                    onRemove={() => setAssessmentId("")}
                  />
                )}

                {status && (
                  <FilterTag
                    label={`Status: ${getStatusConfig(status).label}`}
                    onRemove={() => setStatus("")}
                  />
                )}

              </div>
            )}

          </div>

          {/* CONTENT STATES */}

          {!slug ? (

            <MessageBox
              title="School slug is not available"
              message="Please check the authenticated user's school details."
              type="error"
            />

          ) : isLoading ? (

            <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-white">
              <Loader2 size={28} className="animate-spin" />
              <p className="text-xs text-white/70">
                Loading assessment history...
              </p>
            </div>

          ) : error ? (

            <div className="rounded-xl border border-red-200/30 bg-red-500/10 p-5 text-center">

              <XCircle
                size={30}
                className="mx-auto mb-2 text-red-200"
              />

              <h3 className="text-sm font-semibold text-white">
                Unable to load assessment history
              </h3>

              <p className="mt-1 text-xs text-white/70">
                Something went wrong while loading your children's assessment attempts.
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 h-9 rounded-lg bg-white px-4 text-xs font-semibold text-indigo-700"
              >
                Try Again
              </button>

            </div>

          ) : filteredAttempts.length === 0 ? (

            <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-9 text-center">

              <Users
                size={32}
                className="mx-auto text-white/60"
              />

              <h3 className="mt-3 text-base font-semibold text-white">
                No Assessment Attempts Found
              </h3>

              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-white/65">
                {hasFilters
                  ? "No assessment attempts match the selected filters."
                  : "Your children have not attempted any assessments yet."}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-3 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-indigo-700"
                >
                  Clear Filters
                </button>
              )}

            </div>

          ) : (

            <>
              {/* RESULTS HEADER */}

              <div className="mb-3 flex items-center justify-between gap-2">

                <h2 className="text-sm font-semibold text-white">
                  Assessment Attempts
                </h2>

                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white">
                  {filteredAttempts.length} Records
                </span>

              </div>

              {/* ATTEMPT CARDS */}

              <div className="grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-2">

                {filteredAttempts.map((attempt) => {

                  const statusConfig =
                    getStatusConfig(attempt.status);

                  const StatusIcon = statusConfig.icon;

                  const percentage = getPercentage(attempt);

                  const student = attempt.student;

                  return (
                    <div
                      key={attempt._id}
                      className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-md transition hover:shadow-lg"
                    >

                      {/* CARD HEADER */}

                      <div className="border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-3">

                        <div className="flex min-w-0 items-start gap-2">

                          <div className="min-w-0 flex-1">

                            <div className="mb-1 flex min-w-0 items-center gap-1.5 text-xs font-semibold text-indigo-600">
                              <Users size={13} className="shrink-0" />
                              <span className="break-words">
                                {getStudentName(student)}
                              </span>
                            </div>

                            {getStudentDetails(student) && (
                              <p className="mb-1 text-[10px] text-gray-500">
                                {getStudentDetails(student)}
                              </p>
                            )}

                            <h3 className="break-words text-sm font-bold leading-snug text-gray-800 sm:text-base">
                              {getAssessmentName(attempt.assessment)}
                            </h3>

                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-semibold sm:text-[10px] ${statusConfig.className}`}
                          >
                            <StatusIcon
                              size={12}
                              className={
                                attempt.status === "EVALUATING"
                                  ? "animate-spin"
                                  : ""
                              }
                            />
                            {statusConfig.label}
                          </span>

                        </div>

                      </div>

                      {/* CARD BODY */}

                      <div className="p-3">

                        {/* METRICS - 2 X 2 */}

                        <div className="grid grid-cols-2 gap-2">

                          <MetricCard
                            label="Attempt"
                            value={`#${attempt.attemptNumber || 1}`}
                            icon={Target}
                            color="indigo"
                          />

                          <MetricCard
                            label="Questions"
                            value={`${attempt.attemptedQuestions || 0}/${attempt.totalQuestions || 0}`}
                            icon={FileText}
                            color="purple"
                          />

                          <MetricCard
                            label="Marks"
                            value={`${attempt.obtainedMarks ?? 0}/${attempt.totalMarks ?? 0}`}
                            icon={Award}
                            color="emerald"
                          />

                          <MetricCard
                            label="Duration"
                            value={formatDuration(
                              attempt.durationMinutes ??
                              Math.floor((attempt.timeSpent || 0) / 60)
                            )}
                            icon={Timer}
                            color="sky"
                          />

                        </div>

                        {/* SCORE */}

                        {attempt.status === "EVALUATED" && (

                          <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3">

                            <div className="mb-1.5 flex items-center justify-between">
                              <span className="text-xs font-semibold text-emerald-700">
                                Score
                              </span>

                              <span className="text-sm font-bold text-emerald-700">
                                {percentage}%
                              </span>
                            </div>

                            <div className="h-1.5 overflow-hidden rounded-full bg-emerald-100">
                              <div
                                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>

                          </div>

                        )}

                        {/* DATE DETAILS */}

                        <div className="mt-3 space-y-2 border-t border-gray-100 pt-3">

                          <DateRow
                            label="Started"
                            value={formatDateTime(attempt.startedAt)}
                            icon={CalendarDays}
                          />

                          {attempt.submittedAt && (
                            <DateRow
                              label="Submitted"
                              value={formatDateTime(attempt.submittedAt)}
                              icon={CheckCircle2}
                            />
                          )}

                          <DateRow
                            label="Time Spent"
                            value={`${Math.floor(
                              (attempt.timeSpent || 0) / 60
                            )}m ${(attempt.timeSpent || 0) % 60}s`}
                            icon={Clock3}
                          />

                          <DateRow
                            label="Attempt Date"
                            value={formatDate(attempt.createdAt)}
                            icon={History}
                          />

                        </div>

                        {/* VIEW RESULT */}

                        <button
                          type="button"
                          onClick={() => handleViewAttempt(attempt)}
                          disabled={
                            !attempt.assessment?._id ||
                            !getStudentId(attempt.student)
                          }
                          className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:from-indigo-600 hover:to-purple-600 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                        >
                          <Eye size={15} />
                          View Result
                        </button>

                      </div>

                    </div>
                  );
                })}

              </div>

            </>

          )}

        </div>

        <p className="mt-3 text-center text-[10px] text-white/50">
          Children's Assessment History
        </p>

      </div>

      {/* LOCAL STYLES */}

      <style>{`
        .filter-select {
          width: 100%;
          min-width: 0;
          height: 40px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.3);
          background-color: white;
          padding: 0 8px;
          font-size: 12px;
          color: #374151;
          outline: none;
          text-overflow: ellipsis;
        }

        .filter-select:focus {
          box-shadow: 0 0 0 2px rgba(199,210,254,0.8);
        }

        .filter-select option {
          color: #374151;
          background: white;
        }
      `}</style>

    </div>
  );
};

// =====================================================
// SUMMARY CARD
// =====================================================

const SummaryCard = ({ title, value, icon: Icon, color }) => (
  <div className="min-w-0 rounded-lg border border-white/15 bg-white/10 p-2.5 text-white">

    <div className="flex items-center gap-1.5">
      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${color}`}>
        <Icon size={15} />
      </div>

      <span className="min-w-0 break-words text-[10px] font-medium leading-tight text-white/75 sm:text-xs">
        {title}
      </span>
    </div>

    <p className="mt-1.5 text-xl font-bold leading-none sm:text-2xl">
      {value}
    </p>

  </div>
);

// =====================================================
// FILTER FIELD
// =====================================================

const FilterField = ({ label, children }) => (
  <div className="min-w-0">

    <label className="mb-1 block truncate text-[10px] font-medium text-indigo-100 sm:text-xs">
      {label}
    </label>

    {children}

  </div>
);

// =====================================================
// FILTER TAG
// =====================================================

const FilterTag = ({ label, onRemove }) => (
  <button
    type="button"
    onClick={onRemove}
    className="flex max-w-full items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[10px] text-white"
  >
    <span className="break-all">{label}</span>
    <XCircle size={12} className="shrink-0" />
  </button>
);

// =====================================================
// METRIC CARD
// =====================================================

const MetricCard = ({ label, value, icon: Icon, color }) => {

  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    purple: "bg-purple-50 text-purple-600",
    emerald: "bg-emerald-50 text-emerald-600",
    sky: "bg-sky-50 text-sky-600",
  };

  return (
    <div className="min-w-0 rounded-lg border border-gray-100 bg-gray-50 p-2">

      <div className="flex items-center gap-1.5">
        <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${colors[color]}`}>
          <Icon size={13} />
        </div>

        <span className="text-[10px] font-medium text-gray-500">
          {label}
        </span>
      </div>

      <p className="mt-1 break-words text-sm font-bold leading-tight text-gray-800 sm:text-base">
        {value}
      </p>

    </div>
  );
};

// =====================================================
// DATE ROW
// =====================================================

const DateRow = ({ label, value, icon: Icon }) => (
  <div className="flex min-w-0 items-start justify-between gap-2">

    <div className="flex shrink-0 items-center gap-1.5 text-[10px] text-gray-500 sm:text-xs">
      <Icon size={13} className="shrink-0" />
      {label}
    </div>

    <span className="min-w-0 break-words text-right text-[10px] font-medium leading-snug text-gray-700 sm:text-xs">
      {value}
    </span>

  </div>
);

// =====================================================
// MESSAGE BOX
// =====================================================

const MessageBox = ({ title, message, type = "info" }) => (
  <div
    className={`rounded-xl p-5 text-center ${
      type === "error"
        ? "bg-red-500/10 text-red-100"
        : "bg-white/10 text-white"
    }`}
  >
    <h3 className="text-sm font-semibold">{title}</h3>
    <p className="mt-1 text-xs opacity-80">{message}</p>
  </div>
);

export default ParentAttemptsScreen;
