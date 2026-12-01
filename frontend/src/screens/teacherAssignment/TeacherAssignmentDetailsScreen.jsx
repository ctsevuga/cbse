import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Pencil,
  UserRound,
  GraduationCap,
  BookOpen,
  Layers3,
  CalendarDays,
  Building2,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Users,
} from "lucide-react";

import {
  useGetTeacherAssignmentDetailsQuery,
  useUpdateTeacherAssignmentStatusMutation,
} from "../../slices/teacherAssignmentApiSlice";

const TeacherAssignmentDetailsScreen = () => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const isTeacher = userInfo?.role === "TEACHER";
  const schoolSlug = userInfo?.school?.slug;
  const { id } = useParams();

  const {
    data: assignment,
    isLoading,
    error,
    refetch,
  } = useGetTeacherAssignmentDetailsQuery(
    { schoolSlug, assignmentId: id },
    { skip: !schoolSlug || !id }
  );

  const [
    updateTeacherAssignmentStatus,
    { isLoading: isUpdatingStatus },
  ] = useUpdateTeacherAssignmentStatusMutation();

  const handleStatusUpdate = async () => {
    if (!assignment) return;

    const newStatus = !assignment.isActive;
    const actionText = newStatus ? "activate" : "deactivate";
    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} this teacher assignment?`
    );

    if (!confirmed) return;

    try {
      await updateTeacherAssignmentStatus({
        schoolSlug,
        assignmentId: assignment._id,
        isActive: newStatus,
      }).unwrap();
    } catch (err) {
      window.alert(
        err?.data?.message ||
          `Failed to ${actionText} teacher assignment`
      );
    }
  };

  const handleEdit = () => navigate(`/admin/teacher-assignments/${id}/edit`);
  const handleBack = () => navigate("/admin/teacher-assignments");

  const getAssignmentTypeLabel = (type) => {
    if (type === "CLASS_TEACHER") return "Class Teacher";
    if (type === "SUBJECT_TEACHER") return "Subject Teacher";
    return type || "-";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 px-3 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto max-w-5xl animate-pulse space-y-3">
          <div className="h-24 rounded-xl bg-slate-200 sm:h-32" />
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <div className="h-5 w-40 rounded bg-slate-200" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="h-16 rounded-lg bg-slate-100" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 px-3 py-5 sm:px-6">
        <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-white p-5 text-center shadow-sm sm:p-8">
          <XCircle className="mx-auto mb-3 h-9 w-9 text-red-500" />
          <h2 className="text-lg font-bold text-slate-800">
            Unable to load assignment
          </h2>
          <p className="mt-2 break-words text-sm text-slate-500">
            {error?.data?.message ||
              "Teacher assignment could not be loaded."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!assignment) return null;

  const isClassTeacher = assignment.assignmentType === "CLASS_TEACHER";
  const teacherInitials = (assignment.teacher?.name || "T")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const detailItems = [
    {
      label: "Academic Year",
      value: assignment.academicYear?.name || "-",
      icon: CalendarDays,
    },
    {
      label: "Class",
      value: assignment.class?.name || "-",
      subValue: assignment.class?.code,
      icon: GraduationCap,
    },
    {
      label: "Section",
      value: assignment.section?.name || "-",
      icon: Layers3,
    },
    {
      label: "Subject",
      value: isClassTeacher
        ? "Not applicable"
        : assignment.subject?.name || "-",
      subValue: !isClassTeacher ? assignment.subject?.code : null,
      icon: BookOpen,
    },
    {
      label: "Assignment Type",
      value: getAssignmentTypeLabel(assignment.assignmentType),
      icon: Users,
    },
    {
      label: "School",
      value: assignment.school?.name || "-",
      subValue: assignment.school?.code,
      icon: Building2,
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      <main className="mx-auto w-full max-w-5xl px-3 py-3 sm:px-5 sm:py-5 lg:px-8">
        {/* Compact navigation and page heading */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex min-h-9 min-w-0 items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-slate-600 hover:bg-white hover:text-slate-800 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="truncate">Teacher Assignments</span>
          </button>
          <span className="shrink-0 text-[11px] text-slate-400">
            Assignment details
          </span>
        </div>

        {/* Compact hero with actions always available to administrators */}
        <header className="mb-3 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-3 py-3.5 shadow-sm sm:mb-4 sm:px-5 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20 sm:h-12 sm:w-12">
                {isClassTeacher ? (
                  <GraduationCap className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                ) : (
                  <BookOpen className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-blue-100 sm:text-xs">
                  Teacher Assignment
                </p>
                <h1 className="truncate text-base font-bold text-white sm:text-xl">
                  {getAssignmentTypeLabel(assignment.assignmentType)}
                </h1>
                <p className="mt-0.5 break-words text-[11px] leading-4 text-blue-100 sm:text-xs">
                  {assignment.academicYear?.name || "Academic Year"} ·{" "}
                  {assignment.class?.name || "Class"} ·{" "}
                  {assignment.section?.name || "Section"}
                </p>
              </div>
            </div>

            {!isTeacher && (
              <div className="flex w-full shrink-0 gap-2 sm:w-auto">
                <button
                  type="button"
                  onClick={handleEdit}
                  className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-indigo-700 shadow-sm hover:bg-blue-50 sm:flex-none sm:px-4 sm:text-sm"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={isUpdatingStatus}
                  className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold shadow-sm disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-4 sm:text-sm ${
                    assignment.isActive
                      ? "bg-red-500 text-white hover:bg-red-600"
                      : "bg-emerald-500 text-white hover:bg-emerald-600"
                  }`}
                >
                  {isUpdatingStatus ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : assignment.isActive ? (
                    <XCircle className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {isUpdatingStatus
                    ? "Updating..."
                    : assignment.isActive
                      ? "Deactivate"
                      : "Activate"}
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Teacher and status side-by-side on larger screens, compact on mobile */}
        <section className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,2fr)_minmax(180px,1fr)] sm:gap-3">
          <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
                <UserRound className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-800">
                  Teacher Information
                </h2>
                <p className="text-[11px] text-slate-500">
                  Assigned teacher details
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-base font-bold text-white sm:h-14 sm:w-14">
                {teacherInitials}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-bold text-slate-800 sm:text-base">
                  {assignment.teacher?.name || "Teacher"}
                </h3>
                <div className="mt-1 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
                  {assignment.teacher?.email && (
                    <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="break-all">{assignment.teacher.email}</span>
                    </div>
                  )}
                  {assignment.teacher?.phone && (
                    <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="break-words">{assignment.teacher.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-sm sm:flex-col sm:items-start sm:justify-center sm:px-4">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Status</h2>
              <p className="text-[11px] text-slate-500">Assignment status</p>
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                assignment.isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {assignment.isActive ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              {assignment.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </section>

        {/* All assignment fields remain visible; two columns even on mobile */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5 sm:px-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50">
              <Layers3 className="h-4 w-4 text-blue-600" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-800">
                Assignment Details
              </h2>
              <p className="text-[11px] text-slate-500">
                Academic and teaching assignment information
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-2.5 sm:grid-cols-3 sm:gap-3 sm:p-3.5">
            {detailItems.map(({ label, value, subValue, icon: Icon }) => (
              <div
                key={label}
                className="min-w-0 rounded-lg bg-slate-50 px-2.5 py-2.5 sm:px-3 sm:py-3"
              >
                <div className="mb-1.5 flex min-w-0 items-center gap-1.5 text-slate-400">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate text-[10px] font-semibold uppercase tracking-wide sm:text-[11px]">
                    {label}
                  </span>
                </div>
                <p className="break-words text-xs font-semibold leading-4 text-slate-800 sm:text-sm">
                  {value}
                </p>
                {subValue && (
                  <p className="mt-0.5 break-words text-[10px] text-slate-500 sm:text-xs">
                    {subValue}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Single compact footer navigation; edit/status actions are in the header */}
        <div className="mt-3 flex justify-start">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Assignments
          </button>
        </div>
      </main>
    </div>
  );
};

export default TeacherAssignmentDetailsScreen;
