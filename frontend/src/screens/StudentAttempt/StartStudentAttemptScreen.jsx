import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useStartStudentAttemptMutation } from "../../slices/studentAttemptApiSlice";
import { useGetStudentEligibleAssessmentsQuery } from "../../slices/assessmentApiSlice";

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatDuration = (minutes) => {
  if (!minutes || minutes <= 0) return "Not specified";
  if (minutes < 60) return `${minutes} minutes`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} hour${hours > 1 ? "s" : ""}`;
  }

  return `${hours}h ${remainingMinutes}m`;
};

const getErrorMessage = (error, fallback) => {
  if (!error) return "";
  return (
    error?.data?.message ||
    error?.data?.error ||
    error?.error ||
    fallback
  );
};

const DetailItem = ({ label, value }) => (
  <div className="min-w-0 rounded-xl bg-white px-3 py-2.5 sm:px-4">
    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
      {label}
    </p>
    <p className="mt-0.5 break-words text-base font-bold leading-5 text-slate-900 sm:text-lg">
      {value}
    </p>
  </div>
);

const StartStudentAttempt = ({ initialAssessmentId = "", onStarted }) => {
  const navigate = useNavigate();

  const [confirmNewAttempt, setConfirmNewAttempt] = useState(false);
  const [existingAttemptId, setExistingAttemptId] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedAssessmentId, setSelectedAssessmentId] = useState(
    initialAssessmentId || ""
  );

  const {
    data: assessmentResponse,
    isLoading: isAssessmentsLoading,
    isFetching: isAssessmentsFetching,
    error: assessmentsError,
    refetch: refetchAssessments,
  } = useGetStudentEligibleAssessmentsQuery();

  const assessments = useMemo(() => {
    if (Array.isArray(assessmentResponse)) return assessmentResponse;
    if (Array.isArray(assessmentResponse?.assessments)) {
      return assessmentResponse.assessments;
    }
    return [];
  }, [assessmentResponse]);

  const availableAssessments = useMemo(
    () => assessments.filter((assessment) => assessment?.status === "ACTIVE"),
    [assessments]
  );

  const selectedAssessment = useMemo(
    () =>
      availableAssessments.find(
        (assessment) =>
          String(assessment._id) === String(selectedAssessmentId)
      ),
    [availableAssessments, selectedAssessmentId]
  );

  const [
    startStudentAttempt,
    { isLoading: isStarting, error: startError },
  ] = useStartStudentAttemptMutation();

  useEffect(() => {
    const initialId = String(initialAssessmentId || "");
    const initialIsAvailable =
      initialId &&
      availableAssessments.some(
        (assessment) => String(assessment._id) === initialId
      );

    setSelectedAssessmentId(initialIsAvailable ? initialId : "");
  }, [initialAssessmentId, availableAssessments]);

  const isLoadingAssessments =
    isAssessmentsLoading || isAssessmentsFetching;

  const handleAssessmentChange = (event) => {
    setSelectedAssessmentId(event.target.value);
    setSuccessMessage("");
  };

  const handleStart = async (startNew = false) => {
    if (!selectedAssessmentId || !selectedAssessment || isStarting) return;

    setSuccessMessage("");

    try {
      const response = await startStudentAttempt({
        assessmentId: selectedAssessmentId,
        ...(startNew ? { confirmNewAttempt: true } : {}),
      }).unwrap();

      const attempt = response?.attempt ?? response;

      if (!attempt?._id) {
        throw new Error("The server did not return a valid attempt ID.");
      }

      setConfirmNewAttempt(false);
      setExistingAttemptId("");

      const message =
        response?.message || "Assessment started successfully.";
      setSuccessMessage(message);

      if (onStarted) onStarted(attempt);

      navigate(`/student/assessments/attempt/${attempt._id}`, {
        state: {
          attempt,
          assessment: selectedAssessment,
          message: response?.message,
        },
      });
    } catch (error) {
      console.error("Failed to start assessment:", error);

      if (
        error?.status === 409 &&
        error?.data?.code === "CONFIRM_NEW_ATTEMPT"
      ) {
        setExistingAttemptId(error?.data?.attemptId || "");
        setConfirmNewAttempt(true);
        return;
      }

      setConfirmNewAttempt(false);
    }
  };

  const hasAssessment = Boolean(selectedAssessment);

  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-50 px-2 py-3 sm:px-4 sm:py-6">
      <div className="mx-auto w-full max-w-3xl">
        <div className="overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-slate-200 sm:rounded-3xl">
          {/* Compact responsive header */}
          <header className="bg-gradient-to-br from-indigo-600 to-violet-700 px-4 py-5 text-white sm:px-7 sm:py-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:h-12 sm:w-12">
                <svg
                  className="h-6 w-6 sm:h-7 sm:w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h6M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 4V2h6v2"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-100 sm:text-xs">
                  Student assessment
                </p>
                <h1 className="mt-0.5 text-xl font-bold leading-tight sm:text-2xl">
                  Start your assessment
                </h1>
                <p className="mt-1 text-xs leading-5 text-indigo-100 sm:text-sm">
                  Select an assessment, review the details, and begin.
                </p>
              </div>
            </div>
          </header>

          <div className="space-y-4 p-3 sm:space-y-5 sm:p-6">
            {isLoadingAssessments && (
              <div
                role="status"
                className="rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2.5 text-sm text-indigo-800"
              >
                Loading your eligible assessments...
              </div>
            )}

            {assessmentsError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-800"
              >
                <p className="text-sm font-semibold">
                  Unable to load assessments
                </p>
                <p className="mt-1 break-words text-xs sm:text-sm">
                  {getErrorMessage(
                    assessmentsError,
                    "Please try loading your assessments again."
                  )}
                </p>
                <button
                  type="button"
                  onClick={refetchAssessments}
                  disabled={isLoadingAssessments}
                  className="mt-2 min-h-9 text-sm font-semibold underline underline-offset-4 disabled:opacity-50"
                >
                  Try again
                </button>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800"
              >
                <p className="text-sm font-semibold">
                  Assessment started successfully
                </p>
                <p className="mt-1 text-xs sm:text-sm">{successMessage}</p>
              </div>
            )}

            {startError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-800"
              >
                <p className="text-sm font-semibold">
                  Unable to start assessment
                </p>
                <p className="mt-1 break-words text-xs sm:text-sm">
                  {getErrorMessage(
                    startError,
                    "Unable to start the assessment. Please try again."
                  )}
                </p>
                {startError?.data?.attemptId && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/student/assessments/attempt/${startError.data.attemptId}`
                      )
                    }
                    className="mt-2 min-h-9 text-sm font-semibold underline underline-offset-4"
                  >
                    Continue existing attempt
                  </button>
                )}
              </div>
            )}

            {/* Assessment selector */}
            <section>
              <label
                htmlFor="assessment"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Choose an assessment
              </label>
              <select
                id="assessment"
                value={selectedAssessmentId}
                onChange={handleAssessmentChange}
                disabled={
                  isLoadingAssessments ||
                  isStarting ||
                  Boolean(assessmentsError) ||
                  availableAssessments.length === 0
                }
                className="min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
              >
                <option value="">Select an assessment</option>
                {availableAssessments.map((assessment) => (
                  <option key={assessment._id} value={assessment._id}>
                    {assessment.title || "Untitled assessment"}
                    {assessment.subject?.name
                      ? ` — ${assessment.subject.name}`
                      : ""}
                  </option>
                ))}
              </select>

              {!isLoadingAssessments &&
                !assessmentsError &&
                availableAssessments.length === 0 && (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <p className="text-sm font-semibold text-amber-900">
                      No eligible assessments available
                    </p>
                    <p className="mt-1 text-xs leading-5 text-amber-800 sm:text-sm">
                      No active assessments were found for your student
                      profile. Please check again later or contact your school
                      administrator.
                    </p>
                    <button
                      type="button"
                      onClick={refetchAssessments}
                      className="mt-2 min-h-9 text-sm font-semibold text-amber-900 underline underline-offset-4"
                    >
                      Refresh assessments
                    </button>
                  </div>
                )}
            </section>

            {/* Selected assessment summary */}
            {hasAssessment && (
              <section className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <div className="flex items-start justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3 sm:px-4">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                      Selected assessment
                    </p>
                    <h2 className="mt-0.5 break-words text-base font-bold leading-5 text-slate-900 sm:text-lg">
                      {selectedAssessment.title || "Untitled assessment"}
                    </h2>
                    {selectedAssessment.subject?.name && (
                      <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                        {selectedAssessment.subject.name}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                    Active
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 p-2 sm:grid-cols-4 sm:gap-3 sm:p-3">
                  <DetailItem
                    label="Questions"
                    value={selectedAssessment.totalQuestions ?? "—"}
                  />
                  <DetailItem
                    label="Total marks"
                    value={selectedAssessment.totalMarks ?? "—"}
                  />
                  <DetailItem
                    label="Duration"
                    value={formatDuration(selectedAssessment.durationMinutes)}
                  />
                  <DetailItem
                    label="Attempts"
                    value={selectedAssessment.maxAttempts ?? "Unlimited"}
                  />
                </div>

                {(selectedAssessment.startDate ||
                  selectedAssessment.endDate) && (
                  <div className="grid grid-cols-1 gap-2 border-t border-slate-200 bg-white px-3 py-3 sm:grid-cols-2 sm:px-4">
                    {selectedAssessment.startDate && (
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                          Available from
                        </p>
                        <p className="mt-0.5 break-words text-xs font-semibold text-slate-800 sm:text-sm">
                          {formatDate(selectedAssessment.startDate)}
                        </p>
                      </div>
                    )}
                    {selectedAssessment.endDate && (
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                          Available until
                        </p>
                        <p className="mt-0.5 break-words text-xs font-semibold text-slate-800 sm:text-sm">
                          {formatDate(selectedAssessment.endDate)}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Short instructions */}
            {hasAssessment && (
              <section className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 sm:p-4">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path
                        strokeLinecap="round"
                        d="M12 8v4l2.5 2.5"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-indigo-950">
                      Before you begin
                    </h3>
                    <ul className="mt-1.5 grid grid-cols-1 gap-x-4 gap-y-1 text-xs leading-5 text-indigo-900/80 sm:grid-cols-2 sm:text-sm">
                      <li>• Ensure you have enough uninterrupted time.</li>
                      <li>• Question order may be randomized.</li>
                      <li>• Your attempt is recorded against your account.</li>
                      <li>• Avoid closing the assessment while answering.</li>
                    </ul>
                  </div>
                </div>
              </section>
            )}

            {/* Action area */}
            <section className="border-t border-slate-100 pt-3 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:pt-4">
              <p className="mb-2 text-[11px] leading-4 text-slate-500 sm:mb-0 sm:max-w-xs sm:text-xs">
                Your student profile is automatically associated with this
                attempt.
              </p>
              <button
                type="button"
                onClick={() => handleStart(false)}
                disabled={
                  !selectedAssessment || isStarting || isLoadingAssessments
                }
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto sm:min-w-44"
              >
                {isStarting ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="3"
                      />
                      <path
                        className="opacity-90"
                        fill="currentColor"
                        d="M21 12a9 9 0 0 1-9 9v-3a6 6 0 0 0 6-6h3Z"
                      />
                    </svg>
                    Starting...
                  </>
                ) : (
                  <>
                    Start Assessment
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 12h14m-6-6 6 6-6 6"
                      />
                    </svg>
                  </>
                )}
              </button>
            </section>
          </div>
        </div>
      </div>

      {/* Confirm replacement of an existing attempt */}
      {confirmNewAttempt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3"
          role="presentation"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-attempt-title"
            aria-describedby="confirm-attempt-description"
            className="my-auto w-full max-w-md rounded-2xl bg-white p-4 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v4m0 4h.01M10.3 3.9 2.8 17.2A2 2 0 0 0 4.5 20h15a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z"
                />
              </svg>
            </div>

            <h2
              id="confirm-attempt-title"
              className="mt-3 text-lg font-bold text-slate-900 sm:text-xl"
            >
              Start a new attempt?
            </h2>
            <p
              id="confirm-attempt-description"
              className="mt-2 text-sm leading-5 text-slate-600"
            >
              An existing attempt was found. Starting a new attempt will
              permanently delete your previous attempt and its saved answers.
              This action cannot be undone.
            </p>

            {existingAttemptId && (
              <p className="mt-2 break-all text-[11px] text-slate-500">
                Existing attempt: {existingAttemptId}
              </p>
            )}

            <div className="mt-5 grid grid-cols-1 gap-2 sm:flex sm:flex-row-reverse sm:justify-start">
              <button
                type="button"
                onClick={() => handleStart(true)}
                disabled={!selectedAssessment || isStarting || isLoadingAssessments}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isStarting ? "Starting..." : "Delete old attempt and start new"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmNewAttempt(false);
                  setExistingAttemptId("");
                }}
                className="min-h-11 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default StartStudentAttempt;
