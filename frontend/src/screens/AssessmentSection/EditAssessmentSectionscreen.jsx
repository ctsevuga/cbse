import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  Hash,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";

import {
  useGetAssessmentSectionDetailsQuery,
  useUpdateAssessmentSectionMutation,
} from "../../slices/assessmentSectionApiSlice";

const QUESTION_TYPES = [
  "MCQ",
  "DESCRIPTIVE",
  "ASSERTION_REASON",
  "CASE_STUDY",
  "FILL_BLANK",
  "MATCHING",
  "TRUE_FALSE",
];

const formatLabel = (value = "") =>
  value
    .toLowerCase()
    .split("_")
    .map(
      (word) =>
        word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");

const getId = (value) =>
  typeof value === "object" && value !== null
    ? value._id
    : value;

const EditAssessmentSectionScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: section,
    isLoading,
    isError,
    error,
  } = useGetAssessmentSectionDetailsQuery(id, {
    skip: !id,
  });

  const [updateAssessmentSection, { isLoading: isUpdating }] =
    useUpdateAssessmentSectionMutation();

  const [formData, setFormData] = useState({
    sectionCode: "",
    title: "",
    questionType: "",
    marksPerQuestion: "",
    numberOfQuestions: "",
    totalMarks: "",
    instructions: "",
    order: "",
  });

  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!section) return;

    setFormData({
      sectionCode: section.sectionCode || "",
      title: section.title || "",
      questionType: section.questionType || "",
      marksPerQuestion:
        section.marksPerQuestion ?? "",
      numberOfQuestions:
        section.numberOfQuestions ?? "",
      totalMarks: section.totalMarks ?? "",
      instructions: section.instructions || "",
      order: section.order ?? "",
    });
  }, [section]);

  const assessment = useMemo(
    () =>
      section?.assessment &&
      typeof section.assessment === "object"
        ? section.assessment
        : null,
    [section],
  );

  const calculatedMarks =
    Number(formData.marksPerQuestion || 0) *
    Number(formData.numberOfQuestions || 0);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (formError) {
      setFormError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!formData.sectionCode.trim()) {
      setFormError("Section code is required.");
      return;
    }

    if (!formData.title.trim()) {
      setFormError("Section title is required.");
      return;
    }

    if (!formData.questionType) {
      setFormError("Please select a question type.");
      return;
    }

    if (
      formData.marksPerQuestion === "" ||
      Number(formData.marksPerQuestion) < 0
    ) {
      setFormError(
        "Marks per question must be 0 or greater.",
      );
      return;
    }

    if (
      formData.numberOfQuestions === "" ||
      Number(formData.numberOfQuestions) < 1 ||
      !Number.isInteger(
        Number(formData.numberOfQuestions),
      )
    ) {
      setFormError(
        "Number of questions must be a positive integer.",
      );
      return;
    }

    if (
      formData.totalMarks === "" ||
      Number(formData.totalMarks) < 0
    ) {
      setFormError(
        "Total marks must be 0 or greater.",
      );
      return;
    }

    if (
      calculatedMarks !== Number(formData.totalMarks)
    ) {
      setFormError(
        "Total marks must equal marks per question multiplied by number of questions.",
      );
      return;
    }

    if (
      formData.order === "" ||
      Number(formData.order) < 1 ||
      !Number.isInteger(Number(formData.order))
    ) {
      setFormError(
        "Order must be a positive integer.",
      );
      return;
    }

    try {
      await updateAssessmentSection({
        assessmentSectionId: id,
        sectionCode: formData.sectionCode
          .trim()
          .toUpperCase(),
        title: formData.title.trim(),
        questionType: formData.questionType,
        marksPerQuestion: Number(
          formData.marksPerQuestion,
        ),
        numberOfQuestions: Number(
          formData.numberOfQuestions,
        ),
        totalMarks: Number(formData.totalMarks),
        instructions:
          formData.instructions.trim(),
        order: Number(formData.order),
      }).unwrap();

      navigate(`/assessment-sections/${id}`);
    } catch (err) {
      setFormError(
        err?.data?.message ||
          err?.error ||
          "Unable to update assessment section.",
      );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-white px-10 py-12 shadow-xl border border-slate-200">
          <div className="rounded-full bg-indigo-50 p-4">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-slate-800">
              Loading section
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Preparing assessment section details...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !section) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl border border-red-100">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <FileText className="h-7 w-7 text-red-500" />
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            Assessment section not found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error?.data?.message ||
              "The requested assessment section could not be loaded."}
          </p>

          <button
            type="button"
            onClick={() =>
              navigate("/assessment-sections")
            }
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Sections
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-3 py-3 sm:px-5 sm:py-5">
      <div className="mx-auto max-w-5xl space-y-3 sm:space-y-4">
        {/* Compact page heading */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`/assessment-sections/${id}`)}
            aria-label="Back to section"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 shrink-0 text-indigo-600" />
              <h1 className="text-lg font-bold leading-tight text-slate-900 sm:text-xl">
                Edit Assessment Section
              </h1>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Update section details and scoring.
            </p>
          </div>
          <Link
            to={`/assessment-sections/${id}`}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:px-3"
          >
            <FileText className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">View</span>
            <span className="xs:hidden">View</span>
          </Link>
        </div>

        {assessment && (
          <section className="overflow-hidden rounded-xl border border-indigo-100 bg-white shadow-sm">
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-2.5 text-white sm:px-4">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                <span className="text-[10px] font-semibold uppercase tracking-wider">Assessment</span>
              </div>
              <h2 className="mt-0.5 break-words text-sm font-bold sm:text-base">
                {assessment.title}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 px-3 py-2.5 sm:grid-cols-4 sm:px-4">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Subject</p>
                <p className="mt-0.5 break-words text-xs font-semibold text-slate-700">{assessment.subject?.name || "—"}</p>
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Class</p>
                <p className="mt-0.5 break-words text-xs font-semibold text-slate-700">{assessment.class?.name || "—"}</p>
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Academic Year</p>
                <p className="mt-0.5 break-words text-xs font-semibold text-slate-700">{assessment.academicYear?.name || "—"}</p>
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Status</p>
                <span className="mt-0.5 inline-flex max-w-full break-words rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                  {assessment.status || "—"}
                </span>
              </div>
            </div>
          </section>
        )}

        <form onSubmit={handleSubmit} className="pb-16">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5 sm:px-4">
              <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900">Section Details</h2>
                <p className="text-[11px] text-slate-500">All fields can be edited below.</p>
              </div>
            </div>

            <div className="space-y-3 p-3 sm:p-4">
              {formError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  <span className="font-bold">!</span>
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="min-w-0">
                  <label htmlFor="sectionCode" className="mb-1 block text-xs font-semibold text-slate-700">
                    Section Code
                  </label>
                  <div className="relative">
                    <Hash className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="sectionCode"
                      name="sectionCode"
                      type="text"
                      value={formData.sectionCode}
                      onChange={handleChange}
                      placeholder="e.g. A"
                      className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-2 text-sm font-medium uppercase text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <label htmlFor="order" className="mb-1 block text-xs font-semibold text-slate-700">
                    Display Order
                  </label>
                  <input
                    id="order"
                    name="order"
                    type="number"
                    min="1"
                    step="1"
                    value={formData.order}
                    onChange={handleChange}
                    placeholder="1"
                    className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="title" className="mb-1 block text-xs font-semibold text-slate-700">
                  Section Title
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Multiple Choice Questions"
                  className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label htmlFor="questionType" className="mb-1 block text-xs font-semibold text-slate-700">
                  Question Type
                </label>
                <select
                  id="questionType"
                  name="questionType"
                  value={formData.questionType}
                  onChange={handleChange}
                  className="h-10 w-full min-w-0 appearance-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">Select question type</option>
                  {QUESTION_TYPES.map((type) => (
                    <option key={type} value={type}>{formatLabel(type)}</option>
                  ))}
                </select>
              </div>

              {/* Scoring fields are editable and arranged in a compact grid */}
              <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">
                <div className="mb-2 flex items-center gap-2">
                  <div className="rounded-md bg-white p-1.5 text-indigo-600 shadow-sm">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-900">Scoring Configuration</h3>
                    <p className="text-[10px] leading-4 text-slate-500">Set marks and question count.</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <div className="min-w-0">
                    <label htmlFor="marksPerQuestion" className="mb-1 block text-[11px] font-semibold text-slate-700">
                      Marks / Question
                    </label>
                    <input
                      id="marksPerQuestion"
                      name="marksPerQuestion"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.marksPerQuestion}
                      onChange={handleChange}
                      placeholder="1"
                      className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="numberOfQuestions" className="mb-1 block text-[11px] font-semibold text-slate-700">
                      No. of Questions
                    </label>
                    <input
                      id="numberOfQuestions"
                      name="numberOfQuestions"
                      type="number"
                      min="1"
                      step="1"
                      value={formData.numberOfQuestions}
                      onChange={handleChange}
                      placeholder="10"
                      className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                  <div className="col-span-2 min-w-0 sm:col-span-1">
                    <label htmlFor="totalMarks" className="mb-1 block text-[11px] font-semibold text-slate-700">
                      Total Marks
                    </label>
                    <input
                      id="totalMarks"
                      name="totalMarks"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.totalMarks}
                      onChange={handleChange}
                      placeholder="10"
                      className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2">
                  <span className="text-[11px] text-slate-500">Calculated total</span>
                  <span className="text-sm font-bold tabular-nums text-indigo-600">{calculatedMarks} marks</span>
                </div>
              </div>

              <div>
                <label htmlFor="instructions" className="mb-1 block text-xs font-semibold text-slate-700">
                  Instructions <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <textarea
                  id="instructions"
                  name="instructions"
                  rows="3"
                  value={formData.instructions}
                  onChange={handleChange}
                  placeholder="Enter instructions that students should follow for this section..."
                  className="w-full min-w-0 resize-y rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            {/* Compact sticky actions remain reachable on small screens */}
            <div className="sticky bottom-0 z-10 flex gap-2 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur sm:justify-end sm:px-4">
              <button
                type="button"
                onClick={() => navigate(`/assessment-sections/${id}`)}
                disabled={isUpdating}
                className="min-h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:flex-none sm:px-5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-5"
              >
                {isUpdating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </section>
        </form>
      </div>
    </div>
  );
};

export default EditAssessmentSectionScreen;
