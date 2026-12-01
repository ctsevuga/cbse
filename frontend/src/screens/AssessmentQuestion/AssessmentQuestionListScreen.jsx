import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGetAssessmentQuestionsQuery } from "../../slices/assessmentQuestionApiSlice";
import { useGetMyAssessmentsQuery } from "../../slices/assessmentApiSlice";

const AssessmentQuestionListScreen = () => {
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState("");
  const [assessmentStatus, setAssessmentStatus] = useState("");

  const [showFilters, setShowFilters] = useState(true);

  const { data: assessmentsData, isLoading: isAssessmentsLoading } =
    useGetMyAssessmentsQuery();

  const {
    data: assessmentQuestionsData,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetAssessmentQuestionsQuery({
    ...(assessment && { assessment }),
  });

  const assessments = useMemo(() => {
    if (Array.isArray(assessmentsData)) {
      return assessmentsData;
    }

    return assessmentsData?.assessments || assessmentsData?.data || [];
  }, [assessmentsData]);

  const filteredAssessments = useMemo(() => {
    if (!assessmentStatus) {
      return assessments;
    }

    return assessments.filter((item) => item.status === assessmentStatus);
  }, [assessments, assessmentStatus]);

  const assessmentQuestions = useMemo(() => {
    let questions = [];

    if (Array.isArray(assessmentQuestionsData)) {
      questions = assessmentQuestionsData;
    } else {
      questions =
        assessmentQuestionsData?.assessmentQuestions ||
        assessmentQuestionsData?.data ||
        [];
    }

    if (!assessmentStatus) {
      return questions;
    }

    const matchingAssessmentIds = new Set(
      filteredAssessments.map((item) => String(item._id)),
    );

    return questions.filter((item) => {
      const assessmentId =
        typeof item.assessment === "object"
          ? item.assessment?._id
          : item.assessment;

      return matchingAssessmentIds.has(String(assessmentId));
    });
  }, [assessmentQuestionsData, assessmentStatus, filteredAssessments]);

  const getAssessmentName = (item) => {
    if (!item?.assessment) {
      return "—";
    }

    if (typeof item.assessment === "object") {
      return (
        item.assessment.name ||
        item.assessment.title ||
        item.assessment.code ||
        "—"
      );
    }

    return "—";
  };

  const getSectionName = (item) => {
    if (!item?.section) {
      return "—";
    }

    if (typeof item.section === "object") {
      return (
        item.section.name || item.section.title || item.section.code || "—"
      );
    }

    return "—";
  };

  const getQuestionName = (item) => {
    if (!item?.question) {
      return "—";
    }

    if (typeof item.question === "object") {
      return (
        item.question.name ||
        item.question.title ||
        item.question.text ||
        item.question.question ||
        item.question.code ||
        "Question"
      );
    }

    return "Question";
  };

  const getQuestionGroupName = (item) => {
    if (!item?.questionGroup) {
      return "No group";
    }

    if (typeof item.questionGroup === "object") {
      return (
        item.questionGroup.name ||
        item.questionGroup.title ||
        item.questionGroup.code ||
        "Question group"
      );
    }

    return "Question group";
  };

  const getChoiceGroupName = (item) => {
    if (!item?.choiceGroup) {
      return "No choice";
    }

    if (typeof item.choiceGroup === "object") {
      return (
        item.choiceGroup.name ||
        item.choiceGroup.title ||
        item.choiceGroup.code ||
        "Choice group"
      );
    }

    return "Choice group";
  };

  const hasFilters = Boolean(assessment || assessmentStatus);

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-br from-indigo-700 via-purple-700 to-indigo-600 px-2 py-3 sm:px-4 sm:py-4">
      <div className="mx-auto w-full max-w-7xl">
        <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-xl backdrop-blur-xl">
          <div className="border-b border-white/10 px-3 py-3 sm:px-5 sm:py-4">
            <div className="flex min-w-0 flex-col gap-1.5">
              <div>
                <div className="mb-1 inline-flex items-center rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-100">
                  Assessment Management
                </div>

                <h1 className="text-lg font-bold text-white sm:text-2xl">
                  Assessment Questions
                </h1>

                <p className="mt-1 max-w-2xl text-xs text-white/70 sm:text-sm">
                  Manage questions assigned to assessments, sections, and
                  question groups.
                </p>
              </div>
            </div>
          </div>

          <div className="px-3 py-3 sm:px-5 sm:py-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="mb-2 flex flex-row flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Filter Questions
                  </h2>
                  <p className="text-xs text-white/60">
                    Narrow the list using an assessment.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFilters((prev) => !prev)}
                    className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs sm:text-sm font-medium text-white transition hover:bg-white/20"
                  >
                    {showFilters ? "Hide Filters" : "Show Filters"}
                  </button>
                </div>
              </div>

              {showFilters && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {/* Assessment Status */}
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label className="text-xs font-semibold text-indigo-100">
                      Assessment Status
                    </label>

                    <select
                      value={assessmentStatus}
                      onChange={(e) => {
                        setAssessmentStatus(e.target.value);
                        setAssessment("");
                      }}
                      className="h-10 w-full min-w-0 rounded-lg border border-white/20 bg-white px-3 text-sm text-gray-800 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-300"
                    >
                      <option value="">All Statuses</option>
                      <option value="DRAFT">Draft</option>
                      <option value="SCHEDULED">Scheduled</option>
                      <option value="ACTIVE">Active</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>

                  {/* Assessment */}
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label className="text-xs font-semibold text-indigo-100">
                      Assessment
                    </label>

                    <select
                      value={assessment}
                      onChange={(e) => setAssessment(e.target.value)}
                      disabled={isAssessmentsLoading}
                      className="h-10 w-full min-w-0 rounded-lg border border-white/20 bg-white px-3 text-sm text-gray-800 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-300 disabled:cursor-not-allowed disabled:bg-gray-200"
                    >
                      <option value="">
                        {isAssessmentsLoading
                          ? "Loading assessments..."
                          : "All assessments"}
                      </option>

                      {filteredAssessments.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name ||
                            item.title ||
                            item.code ||
                            "Untitled Assessment"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="px-3 pb-4 sm:px-5">
            {isLoading || isFetching ? (
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-8 text-center">
                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-white/20 border-t-cyan-400" />

                <p className="font-medium text-white">
                  Loading assessment questions...
                </p>

                <p className="mt-1 text-xs text-white/60">
                  Please wait while the questions are being loaded.
                </p>
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-300/20 bg-red-500/10 px-4 py-8 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20 text-2xl">
                  !
                </div>

                <h3 className="text-base font-semibold text-white">
                  Unable to load questions
                </h3>

                <p className="mx-auto mt-2 max-w-lg text-sm text-white/70">
                  {error?.data?.message ||
                    error?.error ||
                    "Something went wrong while loading assessment questions."}
                </p>

                <button
                  type="button"
                  onClick={refetch}
                  className="mt-4 rounded-lg bg-white px-4 py-2 font-semibold text-indigo-700 transition hover:bg-indigo-50"
                >
                  Try Again
                </button>
              </div>
            ) : assessmentQuestions.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-8 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-3xl">
                  ?
                </div>

                <h3 className="text-lg font-semibold text-white">
                  No assessment questions found
                </h3>

                <p className="mx-auto mt-2 max-w-lg text-xs text-white/60">
                  {hasFilters
                    ? "No questions match your selected filters. Try changing or clearing the filters."
                    : "No questions have been assigned to an assessment yet."}
                </p>
              </div>
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/60">Showing</p>

                    <p className="text-lg font-bold text-white">
                      {assessmentQuestions.length}{" "}
                      {assessmentQuestions.length === 1
                        ? "Question"
                        : "Questions"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {assessmentQuestions.map((item, index) => (
                    <article
                      key={item._id}
                      className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-3 shadow-md"
                    >
                      <div className="flex min-w-0 items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <span className="inline-flex rounded-full bg-cyan-400/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                            #{item.order || index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate(`/assessment-questions/${item._id}`)}
                            className="mt-1 block w-full break-words text-left text-sm font-semibold leading-5 text-cyan-100 underline decoration-cyan-300/40 underline-offset-2 hover:text-white"
                            title="View question details"
                          >
                            {getQuestionName(item)}
                          </button>
                        </div>
                        <div className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1.5 text-center">
                          <p className="text-[10px] text-white/60">Marks</p>
                          <p className="text-sm font-bold text-white">{item.marks ?? "—"}</p>
                          {Number(item.negativeMarks) > 0 && (
                            <p className="text-[10px] text-red-300">-{item.negativeMarks}</p>
                          )}
                        </div>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <div className="min-w-0 rounded-lg bg-white/5 p-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-white/50">Assessment</p>
                          <p className="break-words text-xs leading-4 text-white">{getAssessmentName(item)}</p>
                        </div>
                        <div className="min-w-0 rounded-lg bg-white/5 p-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-white/50">Section</p>
                          <p className="break-words text-xs leading-4 text-white">{getSectionName(item)}</p>
                        </div>
                        <div className="min-w-0 rounded-lg bg-white/5 p-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-white/50">Question Group</p>
                          <p className="break-words text-xs leading-4 text-white">{getQuestionGroupName(item)}</p>
                        </div>
                        <div className="min-w-0 rounded-lg bg-white/5 p-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-white/50">Choice Group</p>
                          <p className="break-words text-xs leading-4 text-white">{getChoiceGroupName(item)}</p>
                        </div>
                      </div>

                      <div className="mt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => navigate(`/assessment-questions/${item._id}`)}
                          className="rounded-lg border border-cyan-300/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-400/20"
                        >
                          View Details
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentQuestionListScreen;
