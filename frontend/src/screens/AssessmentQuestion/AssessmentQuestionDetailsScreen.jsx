import { useNavigate, useParams } from "react-router-dom";
import { useGetAssessmentQuestionDetailsQuery } from "../../slices/assessmentQuestionApiSlice";
import TeacherQuestionPreview from "../../components/questions/TeacherQuestionPreview";

const AssessmentQuestionDetailsScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: assessmentQuestion,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetAssessmentQuestionDetailsQuery(id);

  const getName = (value, fallback = "Not assigned") => {
    if (!value) {
      return fallback;
    }

    if (typeof value === "string") {
      return value;
    }

    return value.name || value.title || value.code || value.text || fallback;
  };

  const assessmentName = getName(assessmentQuestion?.assessment, "Assessment");

  const sectionName = getName(assessmentQuestion?.section, "Section");

  const questionName = getName(assessmentQuestion?.question, "Question");

  const questionGroupName = getName(
    assessmentQuestion?.questionGroup,
    "No question group",
  );

  const choiceGroupName = getName(
    assessmentQuestion?.choiceGroup,
    "No choice group",
  );

  const formatDate = (date) => {
    if (!date) {
      return "—";
    }

    return new Date(date).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/20 bg-white/10 p-8 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-cyan-400" />

          <h2 className="text-xl font-bold text-white">Loading Question</h2>

          <p className="mt-2 text-sm text-white/70">
            Please wait while the assessment question details are being loaded.
          </p>
        </div>
      </div>
    );
  }

  if (isError || !assessmentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 px-4 py-10">
        <div className="w-full max-w-lg rounded-3xl border border-white/20 bg-white/10 p-6 text-center shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/20 text-3xl text-red-200">
            !
          </div>

          <h2 className="text-2xl font-bold text-white">Question Not Found</h2>

          <p className="mt-2 text-sm leading-6 text-white/70">
            {error?.data?.message ||
              error?.error ||
              "The assessment question could not be found or you do not have permission to view it."}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => refetch()}
              className="flex-1 rounded-xl bg-white/10 px-5 py-3 font-semibold text-white transition hover:bg-white/20"
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={() => navigate("/assessment-questions")}
              className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-700 px-5 py-3 font-semibold text-white shadow-lg transition hover:from-indigo-600 hover:to-purple-600"
            >
              Back to Questions
            </button>
          </div>
        </div>
      </div>
    );
  }

 
return (
  <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 px-2 py-2 sm:px-3 sm:py-3">
    <div className="mx-auto w-full max-w-7xl">
      <div className="min-w-0 overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-xl backdrop-blur-xl">

        {/* Compact Header */}
        <div className="flex min-w-0 flex-col items-stretch gap-2 border-b border-white/10 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => navigate("/assessment-questions")}
              className="mb-1 text-xs font-medium text-indigo-100 hover:text-white"
            >
              ← Back to Assessment Questions
            </button>

            <h1 className="text-base font-bold text-white sm:text-lg">
              Assessment Question Details
            </h1>

            <p className="break-words text-xs text-white/60">
              Question #{assessmentQuestion.order} · {assessmentName}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/assessment-questions/${id}/edit`)}
            className="w-full rounded-lg bg-gradient-to-r from-cyan-500 to-blue-700 px-4 py-2 text-sm font-semibold text-white shadow hover:opacity-90 sm:w-auto"
          >
            Edit Question
          </button>
        </div>

        <div className="min-w-0 space-y-2 p-2 sm:p-3">

          {/* Summary Horizontal Bar */}
          <div className="grid min-w-0 grid-cols-2 gap-2 rounded-xl border border-white/10 bg-white/5 p-2 sm:grid-cols-4 sm:p-3">

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-cyan-200">
                Order
              </p>
              <p className="text-lg font-bold text-white">
                {assessmentQuestion.order}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-200">
                Marks
              </p>
              <p className="text-lg font-bold text-white">
                {assessmentQuestion.marks}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-red-200">
                Negative Marks
              </p>
              <p className="text-lg font-bold text-white">
                {assessmentQuestion.negativeMarks || 0}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-purple-200">
                Question Type
              </p>
              <p className="text-sm font-semibold text-white">
                {assessmentQuestion.question?.questionType || "—"}
              </p>
            </div>
          </div>

          {/* Assessment Information - Horizontal */}
          <div className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-2 sm:p-3">
            <h2 className="mb-1.5 text-sm font-bold text-white">
              Assessment Information
            </h2>

            <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">

              <div className="min-w-0">
                <p className="text-[10px] uppercase text-white/50">
                  Assessment
                </p>
                <p className="break-words text-sm font-semibold text-white">
                  {assessmentName}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[10px] uppercase text-white/50">
                  Section
                </p>
                <p className="break-words text-sm font-semibold text-white">
                  {sectionName}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[10px] uppercase text-white/50">
                  Question Group
                </p>
                <p className="break-words text-sm font-semibold text-white">
                  {questionGroupName}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[10px] uppercase text-white/50">
                  Choice Group
                </p>
                <p className="break-words text-sm font-semibold text-white">
                  {choiceGroupName}
                </p>
              </div>
            </div>
          </div>

          {/* Question Preview */}
          <div className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-2 sm:p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white">
                Question Preview
              </h2>

              <div className="flex flex-wrap gap-1">
                <span className="rounded-full bg-cyan-400/10 px-2 py-1 text-[10px] font-semibold text-cyan-200">
                  {assessmentQuestion.question?.questionType}
                </span>

                <span className="rounded-full bg-purple-400/10 px-2 py-1 text-[10px] font-semibold text-purple-200">
                  {assessmentQuestion.question?.answerEditorConfiguration?.answerMode || "Unknown Editor"}
                </span>
              </div>
            </div>

            {assessmentQuestion.question ? (
              <div className="min-w-0 overflow-x-auto rounded-lg bg-white p-2 sm:p-3">
                <TeacherQuestionPreview
                  question={assessmentQuestion.question}
                />
              </div>
            ) : (
              <p className="text-sm text-red-200">
                Question information is not available.
              </p>
            )}

            {/* Correct Answer */}
            {assessmentQuestion.question?.questionType === "MCQ" && (
              <div className="mt-2 rounded-lg border border-emerald-300/20 bg-emerald-400/10 px-3 py-2">
                <span className="text-xs font-semibold text-emerald-200">
                  Correct Answer:{" "}
                </span>

                <span className="break-words text-sm font-medium text-white">
                  {typeof assessmentQuestion.question.correctAnswer === "string"
                    ? assessmentQuestion.question.correctAnswer
                    : JSON.stringify(
                        assessmentQuestion.question.correctAnswer
                      )}
                </span>
              </div>
            )}
          </div>

          {/* Configuration and Marking - Horizontal */}
          <div className="grid min-w-0 grid-cols-1 gap-2 sm:gap-3 lg:grid-cols-2">

            {/* Editor Configuration */}
            <div className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-2 sm:p-3">
              <h2 className="mb-1.5 text-sm font-bold text-white">
                Editor Configuration
              </h2>

              <div className="grid min-w-0 grid-cols-2 gap-2">
                <div>
                  <p className="text-[10px] text-white/50">Configuration</p>
                  <p className="break-words text-sm font-medium text-white">
                    {assessmentQuestion.question?.answerEditorConfiguration?.name || "Not configured"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-white/50">Configuration Code</p>
                  <p className="break-words text-sm font-medium text-white">
                    {assessmentQuestion.question?.answerEditorConfiguration?.code || "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Marking and Record Details */}
            <div className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-2 sm:p-3">
              <h2 className="mb-1.5 text-sm font-bold text-white">
                Marking & Record Details
              </h2>

              <div className="grid min-w-0 grid-cols-2 gap-2">
                <div>
                  <p className="text-[10px] text-white/50">Positive Marks</p>
                  <p className="text-sm font-semibold text-emerald-300">
                    {assessmentQuestion.marks}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-white/50">Negative Marks</p>
                  <p className="text-sm font-semibold text-red-300">
                    {assessmentQuestion.negativeMarks || 0}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-white/50">Created</p>
                  <p className="break-words text-xs text-white/80">
                    {formatDate(assessmentQuestion.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-white/50">Last Updated</p>
                  <p className="break-words text-xs text-white/80">
                    {formatDate(assessmentQuestion.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-2 sm:flex-row sm:justify-end sm:pt-3">
            <button
              type="button"
              onClick={() => navigate("/assessment-questions")}
              className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 sm:w-auto"
            >
              Back
            </button>

            <button
              type="button"
              onClick={() => navigate(`/assessment-questions/${id}/edit`)}
              className="w-full rounded-lg bg-gradient-to-r from-cyan-500 to-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90 sm:w-auto"
            >
              Edit Question
            </button>
          </div>

        </div>
      </div>
    </div>
  </div>
);

};

export default AssessmentQuestionDetailsScreen;
