
import React from "react";

import TeacherQuestionPreview from "../../../components/questions/TeacherQuestionPreview";

import QuestionTypeBadge from "../Common/QuestionTypeBadge";
import EvaluationStatusBadge from "../Common/EvaluationStatusBadge";
import MarksDisplay from "../Common/MarksDisplay";

const ResultDetailRow = ({
  resultDetail,
  onView,
  onDelete,
}) => {
  if (!resultDetail) return null;

  const {
    _id,
    question,
    result,
    subject,
    chapter,
    topic,
    questionType,
    maximumMarks,
    obtainedMarks,
    evaluationStatus,
  } = resultDetail;

  return (
    <tr
      className="border-b align-top transition-colors hover:bg-gray-50"
      data-result-detail-id={_id}
    >
      {/* Question Preview */}
      <td className="min-w-[320px] max-w-[480px] px-4 py-4">
        <QuestionInfo question={question} />

        {questionType && (
          <div className="mt-2">
            <QuestionTypeBadge type={questionType} />
          </div>
        )}
      </td>

      {/* Student */}
      <td className="min-w-[150px] px-4 py-4">
        <StudentInfo result={result} />
      </td>

      {/* Subject */}
      <td className="min-w-[120px] px-4 py-4">
        <SubjectInfo subject={subject} />
      </td>

      {/* Chapter */}
      <td className="min-w-[150px] px-4 py-4">
        <AcademicName value={chapter} fallback="—" />
      </td>

      {/* Topic */}
      <td className="min-w-[150px] px-4 py-4">
        <AcademicName value={topic} fallback="—" />
      </td>

      {/* Marks */}
      <td className="whitespace-nowrap px-4 py-4 text-center">
        <MarksDisplay
          maximumMarks={maximumMarks}
          obtainedMarks={obtainedMarks}
        />
      </td>

      {/* Evaluation Status */}
      <td className="whitespace-nowrap px-4 py-4 text-center">
        <EvaluationStatusBadge
          status={evaluationStatus}
        />
      </td>

      {/* Actions */}
      <td className="whitespace-nowrap px-4 py-4 text-right">
        <div className="flex items-center justify-end gap-2">

          {onView && (
            <button
              type="button"
              onClick={() => onView(resultDetail)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100"
            >
              View
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(resultDetail)}
              className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
            >
              Delete
            </button>
          )}

        </div>
      </td>
    </tr>
  );
};

/* --------------------------------------------------
   Question Preview
-------------------------------------------------- */

const QuestionInfo = ({ question }) => {
  if (!question) {
    return (
      <span className="text-sm text-gray-400">
        Question unavailable
      </span>
    );
  }

  if (typeof question === "string") {
    return (
      <span className="break-words text-sm text-gray-700">
        Question details unavailable. ID: {question}
      </span>
    );
  }

  return (
    <div className="min-w-0 space-y-2">

      {question.questionNumber && (
        <p className="text-xs font-semibold text-gray-500">
          Question {question.questionNumber}
        </p>
      )}

      <div className="min-w-0 overflow-x-auto rounded-lg border border-gray-100 bg-white p-3">
        <TeacherQuestionPreview question={question} />
      </div>

    </div>
  );
};

/* --------------------------------------------------
   Student Information
-------------------------------------------------- */

const StudentInfo = ({ result }) => {
  if (!result || typeof result === "string") {
    return (
      <span className="text-gray-400">—</span>
    );
  }

  const student = result.student || result.user;

  if (!student || typeof student === "string") {
    return (
      <span className="text-gray-400">—</span>
    );
  }

  const user =
    student.user && typeof student.user === "object"
      ? student.user
      : student;

  const studentName =
    user.name ||
    user.fullName ||
    [
      user.firstName,
      user.lastName,
    ]
      .filter(Boolean)
      .join(" ");

  const email = user.email || student.email;

  return (
    <div className="min-w-0">
      <p className="break-words text-sm font-medium text-gray-900">
        {studentName || "Unknown student"}
      </p>

      {email && (
        <p className="mt-0.5 break-all text-xs text-gray-500">
          {email}
        </p>
      )}
    </div>
  );
};

/* --------------------------------------------------
   Subject Information
-------------------------------------------------- */

const SubjectInfo = ({ subject }) => {
  if (!subject) {
    return (
      <span className="text-gray-400">—</span>
    );
  }

  if (typeof subject === "string") {
    return (
      <span className="text-sm text-gray-700">
        {subject}
      </span>
    );
  }

  return (
    <span className="break-words text-sm font-medium text-gray-700">
      {subject.name || subject.title || "Unnamed subject"}
    </span>
  );
};

/* --------------------------------------------------
   Chapter / Topic
-------------------------------------------------- */

const AcademicName = ({
  value,
  fallback = "—",
}) => {
  if (!value) {
    return (
      <span className="text-gray-400">
        {fallback}
      </span>
    );
  }

  if (typeof value === "string") {
    return (
      <span className="text-sm text-gray-700">
        {value}
      </span>
    );
  }

  return (
    <span className="break-words text-sm text-gray-700">
      {value.name || value.title || fallback}
    </span>
  );
};

export default ResultDetailRow;
