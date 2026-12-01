import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  Layers3,
  ListOrdered,
  Loader2,
  Plus,
  Save,
} from "lucide-react";

import {
  useCreateAssessmentSectionMutation,
  useGetAssessmentSectionsByAssessmentQuery,
} from "../../slices/assessmentSectionApiSlice";

import {
  useGetAssessmentsQuery,
} from "../../slices/assessmentApiSlice";

const QUESTION_TYPES = [
  "MCQ",
  "DESCRIPTIVE",
  "ASSERTION_REASON",
  "CASE_STUDY",
  "FILL_BLANK",
  "MATCHING",
  "TRUE_FALSE",
];

const formatLabel = (value) =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) =>
      char.toUpperCase(),
    );

const getId = (item) =>
  item?._id || item?.id || "";

const getName = (item) =>
  item?.name ||
  item?.title ||
  item?.code ||
  "";

const getReferenceName = (value, fallback = "Not available") => {
  if (!value) return fallback;

  if (typeof value === "string") {
    // Reference IDs are not useful to display as academic labels.
    return fallback;
  }

  return (
    value.name ||
    value.title ||
    value.code ||
    value.year ||
    value.academicYearName ||
    value.className ||
    value.sectionName ||
    value.subjectName ||
    fallback
  );
};

const formatDate = (value) => {
  if (!value) return "Not set";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error) =>
  error?.data?.message ||
  error?.error ||
  "Something went wrong. Please try again.";

const CreateAssessmentSectionScreen = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    assessment: "",
    sectionCode: "",
    title: "",
    questionType: "",
    marksPerQuestion: "",
    numberOfQuestions: "",
    totalMarks: "",
    instructions: "",
    order: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    data: assessmentsData,
    isLoading: assessmentsLoading,
    isFetching: assessmentsFetching,
  } = useGetAssessmentsQuery();

  const [
    createAssessmentSection,
    {
      isLoading: creating,
    },
  ] = useCreateAssessmentSectionMutation();

  const assessments = (
    Array.isArray(assessmentsData)
      ? assessmentsData
      : assessmentsData?.assessments || []
  ).filter(
    (assessment) =>
      String(assessment?.status || "").toUpperCase() === "DRAFT",
  );

  const selectedAssessment = assessments.find(
    (assessment) =>
      getId(assessment) === formData.assessment,
  );

  const {
  data: assessmentSectionsData,
  isLoading: sectionsForAssessmentLoading,
  isFetching: sectionsForAssessmentFetching,
  refetch: refetchAssessmentSections,
} = useGetAssessmentSectionsByAssessmentQuery(
  formData.assessment,
  {
    skip: !formData.assessment,
  },
);

const assessmentSections = Array.isArray(
  assessmentSectionsData,
)
  ? assessmentSectionsData
  : assessmentSectionsData?.sections || [];

const allocatedMarks =
  assessmentSectionsData?.totalMarks ??
  assessmentSections.reduce(
    (total, section) =>
      total + Number(section.totalMarks || 0),
    0,
  );

const assessmentMaximum = Number(
  selectedAssessment?.totalMarks || 0,
);

const remainingMarks =
  assessmentMaximum - allocatedMarks;

const newSectionMarks = Number(
  formData.totalMarks || 0,
);

const projectedTotal =
  allocatedMarks + newSectionMarks;

const projectedRemaining =
  assessmentMaximum - projectedTotal;

const exceedsAssessmentMaximum =
  allocatedMarks > assessmentMaximum;

const newSectionExceedsMaximum =
  allocatedMarks + Number(formData.totalMarks || 0) >
  assessmentMaximum;

  useEffect(() => {
    if (
      !formData.marksPerQuestion ||
      !formData.numberOfQuestions
    ) {
      setFormData((previous) => ({
        ...previous,
        totalMarks: "",
      }));

      return;
    }

    const marks =
      Number(formData.marksPerQuestion) *
      Number(formData.numberOfQuestions);

    setFormData((previous) => ({
      ...previous,
      totalMarks: marks,
    }));
  }, [
    formData.marksPerQuestion,
    formData.numberOfQuestions,
  ]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setErrorMessage("");
    setSuccessMessage("");

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAssessmentChange = (event) => {
    const assessmentId = event.target.value;

    setFormData((previous) => ({
      ...previous,
      assessment: assessmentId,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (!formData.assessment) {
      setErrorMessage(
        "Please select an assessment.",
      );
      return;
    }

    if (!formData.sectionCode.trim()) {
      setErrorMessage(
        "Section code is required.",
      );
      return;
    }

    if (!formData.title.trim()) {
      setErrorMessage(
        "Section title is required.",
      );
      return;
    }

    if (!formData.questionType) {
      setErrorMessage(
        "Please select a question type.",
      );
      return;
    }

    if (
      formData.marksPerQuestion === "" ||
      Number(formData.marksPerQuestion) < 0
    ) {
      setErrorMessage(
        "Marks per question must be zero or greater.",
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
      setErrorMessage(
        "Number of questions must be a positive integer.",
      );
      return;
    }

    if (
      formData.order === "" ||
      Number(formData.order) < 1 ||
      !Number.isInteger(
        Number(formData.order),
      )
    ) {
      setErrorMessage(
        "Section order must be a positive integer.",
      );
      return;
    }

    try {
      await createAssessmentSection({
        assessment: formData.assessment,
        sectionCode:
          formData.sectionCode.trim(),
        title: formData.title.trim(),
        questionType:
          formData.questionType,
        marksPerQuestion: Number(
          formData.marksPerQuestion,
        ),
        numberOfQuestions: Number(
          formData.numberOfQuestions,
        ),
        totalMarks: Number(
          formData.totalMarks,
        ),
        instructions:
          formData.instructions.trim(),
        order: Number(formData.order),
      }).unwrap();

      setSuccessMessage(
        "Assessment section created successfully.",
      );

      setFormData({
        assessment: "",
        sectionCode: "",
        title: "",
        questionType: "",
        marksPerQuestion: "",
        numberOfQuestions: "",
        totalMarks: "",
        instructions: "",
        order: "",
      });
    } catch (error) {
      setErrorMessage(
        getErrorMessage(error),
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-3 py-3 sm:px-5 sm:py-5">
      <div className="mx-auto max-w-5xl space-y-3 sm:space-y-4">
        {/* Compact page header */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
              <Layers3 className="h-3.5 w-3.5" />
              Assessment Management
            </p>
            <h1 className="mt-0.5 text-lg font-bold leading-tight text-slate-900 sm:text-xl">
              Create Assessment Section
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Add a section to an existing assessment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-3 text-white sm:px-4">
            <div className="rounded-lg bg-white/15 p-2">
              <ClipboardList className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold">Assessment Section Setup</h2>
              <p className="text-[11px] text-indigo-100">
                Select an assessment and configure its section.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-3 sm:p-4">
            {errorMessage && (
              <div className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                <span className="font-bold">!</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Assessment selection and compact read-only context */}
            <section className="mb-4 rounded-lg border border-indigo-100 bg-indigo-50/50 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <BookOpen className="h-4 w-4 shrink-0 text-indigo-600" />
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-900">Select Assessment</h3>
                    <p className="text-[10px] text-slate-500">Only draft assessments are listed.</p>
                  </div>
                </div>
                {assessmentsFetching && (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-600" />
                )}
              </div>

              <select
                value={formData.assessment}
                onChange={handleAssessmentChange}
                disabled={assessmentsLoading || assessmentsFetching}
                className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100"
              >
                <option value="">
                  {assessmentsLoading ? "Loading assessments..." : "Select an assessment"}
                </option>
                {assessments.map((assessment) => (
                  <option key={getId(assessment)} value={getId(assessment)}>
                    {getName(assessment)}
                    {assessment.assessmentType
                      ? ` — ${formatLabel(assessment.assessmentType)}`
                      : ""}
                  </option>
                ))}
              </select>

              {!assessmentsLoading && assessments.length === 0 && (
                <p className="mt-2 text-xs text-amber-700">
                  No DRAFT assessments are available. Create an assessment first or check its status.
                </p>
              )}

              {selectedAssessment && (
                <div className="mt-3 space-y-3">
                  <div className="flex min-w-0 items-start justify-between gap-2 rounded-lg border border-indigo-100 bg-white px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                        Selected assessment
                      </p>
                      <h4 className="mt-0.5 break-words text-sm font-bold text-slate-900">
                        {selectedAssessment.title || getName(selectedAssessment)}
                      </h4>
                      {selectedAssessment.description && (
                        <p className="mt-0.5 break-words text-[11px] leading-4 text-slate-600">
                          {selectedAssessment.description}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-[9px] font-semibold text-amber-800">
                      {selectedAssessment.status || "DRAFT"}
                    </span>
                  </div>

                  <div>
                    <h4 className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      Academic Structure
                    </h4>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
                      <InfoCard label="Academic Year" value={getReferenceName(selectedAssessment.academicYear)} />
                      <InfoCard label="Class" value={getReferenceName(selectedAssessment.class)} />
                      <InfoCard label="Section" value={getReferenceName(selectedAssessment.section, "All sections")} />
                      <InfoCard label="Stream" value={getReferenceName(selectedAssessment.stream, "Not applicable")} />
                      <InfoCard label="Subject" value={getReferenceName(selectedAssessment.subject)} />
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      Assessment Configuration
                    </h4>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      <InfoCard label="Assessment Type" value={formatLabel(selectedAssessment.assessmentType || "") || "—"} />
                      <InfoCard label="Total Questions" value={selectedAssessment.totalQuestions ?? "—"} />
                      <InfoCard label="Total Marks" value={selectedAssessment.totalMarks ?? "—"} />
                      <InfoCard
                        label="Duration"
                        value={selectedAssessment.durationMinutes ? `${selectedAssessment.durationMinutes} min` : "—"}
                      />
                      <InfoCard label="Start Date" value={formatDate(selectedAssessment.startDate)} />
                      <InfoCard label="End Date" value={formatDate(selectedAssessment.endDate)} />
                      <InfoCard label="Maximum Attempts" value={selectedAssessment.maxAttempts ?? 1} />
                      <InfoCard label="Question Randomization" value={selectedAssessment.randomizeQuestions ? "Enabled" : "Disabled"} />
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Editable section fields */}
            <section className="mb-4">
              <div className="mb-2 flex items-center gap-2">
                <div className="rounded-md bg-violet-50 p-1.5 text-violet-600">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Section Details</h3>
                  <p className="text-[10px] text-slate-500">
                    Configure section name, question type and marks.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-2.5 gap-y-3 sm:gap-x-3">
                <InputField
                  label="Section Code"
                  name="sectionCode"
                  value={formData.sectionCode}
                  onChange={handleChange}
                  placeholder="e.g. A"
                  required
                />
                <InputField
                  label="Section Order"
                  name="order"
                  type="number"
                  min="1"
                  value={formData.order}
                  onChange={handleChange}
                  placeholder="e.g. 1"
                  required
                />
                <div className="col-span-2">
                  <InputField
                    label="Section Title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Multiple Choice Questions"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <SelectField
                    label="Question Type"
                    name="questionType"
                    value={formData.questionType}
                    onChange={handleChange}
                    options={QUESTION_TYPES}
                    placeholder="Select question type"
                    required
                    valueIsPrimitive
                  />
                </div>
                <InputField
                  label="Marks Per Question"
                  name="marksPerQuestion"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.marksPerQuestion}
                  onChange={handleChange}
                  placeholder="e.g. 1"
                  required
                />
                <InputField
                  label="Number of Questions"
                  name="numberOfQuestions"
                  type="number"
                  min="1"
                  step="1"
                  value={formData.numberOfQuestions}
                  onChange={handleChange}
                  placeholder="e.g. 10"
                  required
                />
                <div className="col-span-2">
                  <InputField
                    label="Total Marks (calculated)"
                    name="totalMarks"
                    type="number"
                    value={formData.totalMarks}
                    onChange={handleChange}
                    placeholder="Calculated automatically"
                    disabled
                  />
                </div>
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Total marks are calculated automatically from marks per question × number of questions.
              </p>
            </section>

            <section className="mb-4">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Instructions <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <textarea
                name="instructions"
                value={formData.instructions}
                onChange={handleChange}
                rows={3}
                placeholder="Enter instructions for students, if required..."
                className="w-full min-w-0 resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </section>

            <div className="sticky bottom-0 z-10 -mx-3 flex gap-2 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur sm:-mx-4 sm:px-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:flex-none sm:px-5"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-5"
              >
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Create Section
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};

const InputField = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
  disabled = false,
  min,
  step,
}) => (
  <div>
    <label className="mb-1 block break-words text-xs font-semibold text-slate-700">
      {label}
      {required && (
        <span className="ml-1 text-red-500">
          *
        </span>
      )}
    </label>

    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      min={min}
      step={step}
      className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100"
    />
  </div>
);

const SelectField = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder,
  disabled = false,
  required = false,
  valueIsPrimitive = false,
}) => (
  <div>
    <label className="mb-1 block break-words text-xs font-semibold text-slate-700">
      {label}
      {required && (
        <span className="ml-1 text-red-500">
          *
        </span>
      )}
    </label>

    <select
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      required={required}
      className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100"
    >
      <option value="">
        {placeholder}
      </option>

      {options.map((option) => {
        const optionValue = valueIsPrimitive
          ? option
          : getId(option);

        const optionLabel = valueIsPrimitive
          ? formatLabel(option)
          : getName(option);

        return (
          <option
            key={optionValue}
            value={optionValue}
          >
            {optionLabel}
          </option>
        );
      })}
    </select>
  </div>
);

const InfoCard = ({ label, value }) => (
  <div className="min-w-0 rounded-lg border border-indigo-100 bg-white px-2 py-1.5">
    <p className="break-words text-[9px] font-medium uppercase tracking-wide text-slate-400">
      {label}
    </p>
    <p className="mt-0.5 break-words text-[11px] font-semibold leading-4 text-slate-800">
      {value}
    </p>
  </div>
);

export default CreateAssessmentSectionScreen;
