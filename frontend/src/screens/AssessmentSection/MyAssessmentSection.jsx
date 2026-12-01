import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiEye,
  FiEdit2,
  FiTrash2,
  FiFilter,
  FiRefreshCw,
  FiFileText,
  FiBookOpen,
  FiChevronDown,
} from "react-icons/fi";

import {
  useGetAssessmentSectionsQuery,
  useDeleteAssessmentSectionMutation,
} from "../../slices/assessmentSectionApiSlice";

import { useGetMyAssessmentsQuery } from "../../slices/assessmentApiSlice";

const QUESTION_TYPES = [
  "MCQ",
  "DESCRIPTIVE",
  "ASSERTION_REASON",
  "CASE_STUDY",
  "FILL_BLANK",
  "MATCHING",
  "TRUE_FALSE",
];

const formatLabel = (value) => {
  if (!value) return "";

  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getAssessmentName = (assessment) => {
  if (!assessment) return "Unknown Assessment";

  if (typeof assessment === "string") {
    return assessment;
  }

  return assessment.title || "Untitled Assessment";
};

const getSubjectName = (assessment) => {
  if (!assessment?.subject) return "";

  if (typeof assessment.subject === "string") {
    return assessment.subject;
  }

  return assessment.subject.name || assessment.subject.shortName || "";
};

const getClassName = (assessment) => {
  if (!assessment?.class) return "";

  if (typeof assessment.class === "string") {
    return assessment.class;
  }

  return assessment.class.name || "";
};

const getSectionName = (assessment) => {
  if (!assessment?.section) return "";

  if (typeof assessment.section === "string") {
    return assessment.section;
  }

  return assessment.section.name || "";
};

const MyAssessmentSection = () => {
  const navigate = useNavigate();

  const [assessmentFilter, setAssessmentFilter] = useState("");

  const [questionTypeFilter, setQuestionTypeFilter] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    data: assessmentsData,
    isLoading: assessmentsLoading,
    isError: assessmentsError,
  } = useGetMyAssessmentsQuery();

  const assessments = useMemo(() => {
    if (Array.isArray(assessmentsData)) {
      return assessmentsData;
    }

    if (Array.isArray(assessmentsData?.data)) {
      return assessmentsData.data;
    }

    if (Array.isArray(assessmentsData?.assessments)) {
      return assessmentsData.assessments;
    }

    if (Array.isArray(assessmentsData?.results)) {
      return assessmentsData.results;
    }

    return [];
  }, [assessmentsData]);
  const {
    data: sections = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetAssessmentSectionsQuery({
    ...(assessmentFilter ? { assessment: assessmentFilter } : {}),
    ...(questionTypeFilter ? { questionType: questionTypeFilter } : {}),
  });

  const [deleteAssessmentSection, { isLoading: isDeleting }] =
    useDeleteAssessmentSectionMutation();

  const filteredSections = useMemo(() => sections || [], [sections]);

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;

    try {
      await deleteAssessmentSection(deleteTarget._id).unwrap();

      setDeleteTarget(null);
      refetch();
    } catch (err) {
      setDeleteTarget(null);
    }
  };

  const handleClearFilters = () => {
    setAssessmentFilter("");
    setQuestionTypeFilter("");
  };

  const handleView = (id) => {
    navigate(`/assessment-sections/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/assessment-sections/${id}/edit`);
  };

  const hasFilters = assessmentFilter || questionTypeFilter;

  return (
    <div className="min-h-screen bg-slate-50 px-3 py-3 sm:px-5 sm:py-5">
      <div className="mx-auto max-w-7xl space-y-3 sm:space-y-4">
        {/* Compact page header */}
        <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-700 p-4 text-white shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
              <FiFileText size={20} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-100">
                Assessment Management
              </p>
              <h1 className="mt-0.5 text-xl font-bold leading-tight sm:text-2xl">
                Assessment Sections
              </h1>
              <p className="mt-1 text-xs text-indigo-100 sm:text-sm">
                Manage section questions, marks, types and instructions.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/assessment-sections/create")}
            className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 sm:mt-0 sm:w-auto"
          >
            <span className="text-lg leading-none">+</span>
            Add Section
          </button>
        </div>

        {/* Compact filters */}
        <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <FiFilter className="shrink-0 text-indigo-600" size={17} />
              <h2 className="text-sm font-bold text-slate-800">Filter Sections</h2>
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="shrink-0 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Clear filters
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="assessment-filter" className="mb-1 block text-xs font-semibold text-slate-600">
                Assessment
              </label>
              <div className="relative">
                <FiBookOpen className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <select
                  id="assessment-filter"
                  value={assessmentFilter}
                  onChange={(e) => setAssessmentFilter(e.target.value)}
                  disabled={assessmentsLoading || assessmentsError}
                  className="h-10 w-full min-w-0 appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
                >
                  <option value="">
                    {assessmentsLoading
                      ? "Loading assessments..."
                      : assessmentsError
                        ? "Unable to load assessments"
                        : "All My Assessments"}
                  </option>
                  {assessments.map((assessment) => (
                    <option key={assessment._id} value={assessment._id}>
                      {getAssessmentName(assessment)}
                    </option>
                  ))}
                </select>
                <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              </div>
            </div>
            <div className="min-w-0">
              <label htmlFor="question-type-filter" className="mb-1 block text-xs font-semibold text-slate-600">
                Question Type
              </label>
              <div className="relative">
                <FiFileText className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <select
                  id="question-type-filter"
                  value={questionTypeFilter}
                  onChange={(e) => setQuestionTypeFilter(e.target.value)}
                  className="h-10 w-full min-w-0 appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">All Question Types</option>
                  {QUESTION_TYPES.map((type) => (
                    <option key={type} value={type}>{formatLabel(type)}</option>
                  ))}
                </select>
                <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error?.data?.message || "Unable to load assessment sections. Please try again."}
          </div>
        )}

        {/* Section list */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-3 py-3 sm:px-4">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-800">Section List</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {isLoading
                  ? "Loading sections..."
                  : `${filteredSections.length} section${filteredSections.length !== 1 ? "s" : ""} found`}
              </p>
            </div>
            <button
              type="button"
              onClick={refetch}
              disabled={isFetching}
              className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <FiRefreshCw className={isFetching ? "animate-spin" : ""} size={14} />
              Refresh
            </button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="animate-pulse rounded-lg border border-slate-100 p-3">
                  <div className="h-4 w-2/5 rounded bg-slate-200" />
                  <div className="mt-3 h-3 w-4/5 rounded bg-slate-200" />
                  <div className="mt-2 h-3 w-3/5 rounded bg-slate-200" />
                </div>
              ))}
            </div>
          ) : filteredSections.length === 0 ? (
            <div className="px-4 py-10 text-center sm:py-12">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500">
                <FiFileText size={23} />
              </div>
              <h3 className="text-base font-bold text-slate-800">No assessment sections found</h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                {hasFilters
                  ? "Try changing or clearing your filters to see more sections."
                  : "Create your first assessment section to start organizing questions."}
              </p>
              <button
                type="button"
                onClick={hasFilters ? handleClearFilters : () => navigate("/assessment-sections/create")}
                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {hasFilters ? "Clear Filters" : "Create Section"}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-2 sm:gap-3 sm:p-3 xl:grid-cols-3">
              {filteredSections.map((item) => {
                const assessment = item.assessment;
                return (
                  <article
                    key={item._id}
                    className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 transition hover:border-indigo-200 hover:bg-indigo-50/20"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 px-1 text-xs font-bold text-indigo-700">
                        {item.sectionCode || "—"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 flex-wrap items-start justify-between gap-1.5">
                          <h3 className="min-w-0 flex-1 break-words text-sm font-bold leading-5 text-slate-800">
                            {item.title}
                          </h3>
                          <span className="max-w-full rounded-full bg-violet-50 px-2 py-1 text-[10px] font-semibold leading-4 text-violet-700">
                            {formatLabel(item.questionType)}
                          </span>
                        </div>
                        <p className="mt-0.5 break-words text-xs text-slate-500">
                          {getAssessmentName(assessment)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      <div className="rounded-md bg-slate-50 px-2 py-1.5">
                        <p className="text-[9px] font-medium uppercase tracking-wide text-slate-400">Questions</p>
                        <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-700">{item.numberOfQuestions ?? "—"}</p>
                      </div>
                      <div className="rounded-md bg-slate-50 px-2 py-1.5">
                        <p className="text-[9px] font-medium uppercase tracking-wide text-slate-400">Total Marks</p>
                        <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-700">{item.totalMarks ?? "—"}</p>
                      </div>
                      <div className="rounded-md bg-slate-50 px-2 py-1.5">
                        <p className="text-[9px] font-medium uppercase tracking-wide text-slate-400">Order</p>
                        <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-700">{item.order ?? "—"}</p>
                      </div>
                    </div>

                    <div className="mt-2 flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <p className="text-[11px] text-slate-500">
                        {item.marksPerQuestion ?? "—"} mark{Number(item.marksPerQuestion) === 1 ? "" : "s"} / question
                      </p>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          title="View section"
                          aria-label={`View ${item.title}`}
                          onClick={() => handleView(item._id)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                        >
                          <FiEye size={16} />
                        </button>
                        <button
                          type="button"
                          title="Edit section"
                          aria-label={`Edit ${item.title}`}
                          onClick={() => handleEdit(item._id)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          type="button"
                          title="Delete section"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => setDeleteTarget(item)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {item.instructions && (
                      <p className="mt-2 border-t border-slate-100 pt-2 text-[11px] leading-4 text-slate-500">
                        <span className="font-semibold text-slate-600">Instructions: </span>
                        {item.instructions}
                      </p>
                    )}
                    {(getSubjectName(assessment) || getClassName(assessment) || getSectionName(assessment)) && (
                      <p className="mt-1 break-words text-[10px] text-slate-400">
                        {[getSubjectName(assessment), getClassName(assessment), getSectionName(assessment)]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-3 py-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="p-4 sm:p-5">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-600">
                <FiTrash2 size={20} />
              </div>
              <h2 className="text-center text-base font-bold text-slate-800">
                Delete Assessment Section?
              </h2>
              <p className="mt-2 break-words text-center text-xs leading-5 text-slate-500">
                You are about to delete{" "}
                <span className="font-semibold text-slate-700">
                  {deleteTarget.sectionCode} — {deleteTarget.title}
                </span>
                . This action cannot be undone.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={isDeleting}
                  className="min-h-10 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeleting && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
                  {isDeleting ? "Deleting..." : "Delete Section"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAssessmentSection;
