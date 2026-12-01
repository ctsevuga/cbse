import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  Layers3,
  RefreshCw,
  Search,
  Users,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";

import { useGetMyTeacherAssignmentsQuery } from "../../slices/teacherAssignmentApiSlice";

const MyTeacherAssignmentsScreen = () => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const [searchTerm, setSearchTerm] = useState("");

  const schoolSlug =
    userInfo?.school?.slug || userInfo?.schoolSlug || userInfo?.slug || "";

  const {
    data: assignments = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetMyTeacherAssignmentsQuery(schoolSlug, {
    skip: !schoolSlug,
  });

  const filteredAssignments = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    if (!search) return assignments;

    return assignments.filter((assignment) =>
      [
        assignment.academicYear?.name,
        assignment.class?.name,
        assignment.class?.code,
        assignment.section?.name,
        assignment.subject?.name,
        assignment.subject?.code,
        assignment.assignmentType,
      ].some((value) => String(value || "").toLowerCase().includes(search))
    );
  }, [assignments, searchTerm]);

  const classTeacherCount = useMemo(
    () =>
      assignments.filter((item) => item.assignmentType === "CLASS_TEACHER")
        .length,
    [assignments]
  );

  const subjectTeacherCount = useMemo(
    () =>
      assignments.filter((item) => item.assignmentType === "SUBJECT_TEACHER")
        .length,
    [assignments]
  );

  const uniqueSubjects = useMemo(() => {
    const ids = new Set();
    assignments.forEach((item) => {
      if (item.subject?._id) ids.add(String(item.subject._id));
    });
    return ids.size;
  }, [assignments]);

  const getAssignmentTypeLabel = (type) => {
    if (type === "CLASS_TEACHER") return "Class Teacher";
    if (type === "SUBJECT_TEACHER") return "Subject Teacher";
    return type || "-";
  };

  const summaryItems = [
    {
      label: "Total Assignments",
      value: assignments.length,
      icon: ClipboardList,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Class Teacher",
      value: classTeacherCount,
      icon: GraduationCap,
      iconClass: "bg-purple-50 text-purple-600",
    },
    {
      label: "Subject Teaching",
      value: subjectTeacherCount,
      icon: BookOpen,
      iconClass: "bg-cyan-50 text-cyan-600",
    },
    {
      label: "Subjects",
      value: uniqueSubjects,
      icon: Layers3,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      <div className="mx-auto w-full max-w-7xl px-3 py-3 sm:px-5 sm:py-5 lg:px-8">
        {/* Compact page heading */}
        <header className="mb-3 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-4 py-4 shadow-sm sm:mb-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 sm:flex">
                <ClipboardList className="h-6 w-6 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-blue-100">
                  Teacher Portal
                </p>
                <h1 className="truncate text-lg font-bold text-white sm:text-2xl">
                  My Teacher Assignments
                </h1>
                <p className="mt-0.5 hidden text-sm text-blue-100 sm:block">
                  View your current classes, sections and subject assignments.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              aria-label="Refresh assignments"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
              <span className="hidden xs:inline sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0">
              <p>
                {error?.data?.message ||
                  "Failed to load your teacher assignments."}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-1 font-semibold underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Compact 2-column summary on phones */}
        <section
          aria-label="Assignment summary"
          className="mb-3 grid grid-cols-2 gap-2 sm:mb-4 sm:grid-cols-4 sm:gap-3"
        >
          {summaryItems.map(({ label, value, icon: Icon, iconClass }) => (
            <div
              key={label}
              className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm sm:gap-3 sm:px-4 sm:py-3"
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium leading-4 text-slate-500 sm:text-xs">
                  {label}
                </p>
                <p className="text-lg font-bold leading-6 text-slate-800 sm:text-xl">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* Search stays full width and compact */}
        <section className="mb-3 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm sm:mb-4 sm:p-3">
          <label className="relative block">
            <span className="sr-only">Search assignments</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search year, class, section or subject..."
              className="min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </label>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-100 px-3 py-3 sm:px-4">
            <h2 className="text-sm font-bold text-slate-800 sm:text-base">
              Assignment Details
            </h2>
            <p className="text-xs text-slate-500">
              {filteredAssignments.length}{" "}
              {filteredAssignments.length === 1 ? "assignment" : "assignments"}
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 sm:gap-3 sm:p-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-xl border border-slate-100 p-3"
                >
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                  <div className="mt-3 h-3 w-1/2 rounded bg-slate-100" />
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="h-12 rounded-lg bg-slate-100" />
                    <div className="h-12 rounded-lg bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredAssignments.length === 0 ? (
            <div className="px-4 py-10 text-center sm:py-12">
              <ClipboardList className="mx-auto mb-3 h-9 w-9 text-slate-300" />
              <h3 className="text-sm font-semibold text-slate-700">
                {searchTerm
                  ? "No matching assignments"
                  : "No assignments found"}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {searchTerm
                  ? "Try a different search term."
                  : "You currently have no active teacher assignments."}
              </p>
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 p-2.5 sm:grid-cols-2 sm:gap-3 sm:p-3">
              {filteredAssignments.map((assignment) => {
                const isClassTeacher =
                  assignment.assignmentType === "CLASS_TEACHER";

                const details = [
                  {
                    label: "Academic Year",
                    value: assignment.academicYear?.name || "-",
                    icon: CalendarDays,
                  },
                  {
                    label: "Class",
                    value: assignment.class?.name || "-",
                    icon: GraduationCap,
                  },
                  {
                    label: "Section",
                    value: assignment.section?.name || "-",
                    icon: Users,
                  },
                  {
                    label: "Subject",
                    value: isClassTeacher
                      ? "Class Teacher"
                      : assignment.subject?.name || "-",
                    subValue:
                      !isClassTeacher && assignment.subject?.code
                        ? assignment.subject.code
                        : null,
                    icon: BookOpen,
                  },
                ];

                return (
                  <article
                    key={assignment._id}
                    className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-indigo-200 sm:p-3.5"
                  >
                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            isClassTeacher
                              ? "bg-purple-50 text-purple-600"
                              : "bg-indigo-50 text-indigo-600"
                          }`}
                        >
                          {isClassTeacher ? (
                            <GraduationCap className="h-5 w-5" />
                          ) : (
                            <BookOpen className="h-5 w-5" />
                          )}
                        </div>
                        <span
                          className={`truncate rounded-full px-2 py-1 text-[11px] font-semibold ${
                            isClassTeacher
                              ? "bg-purple-50 text-purple-700"
                              : "bg-cyan-50 text-cyan-700"
                          }`}
                        >
                          {getAssignmentTypeLabel(assignment.assignmentType)}
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active
                      </span>
                    </div>

                    <div className="mt-2.5 min-w-0">
                      <h3 className="truncate text-base font-bold text-slate-800">
                        {assignment.class?.name || "Class"}{" "}
                        <span className="font-medium text-slate-400">/</span>{" "}
                        {assignment.section?.name || "Section"}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {assignment.academicYear?.name || "Academic Year"}
                      </p>
                    </div>

                    {/* Two-column detail grid prevents tall cards on phones */}
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {details.map(({ label, value, subValue, icon: Icon }) => (
                        <div
                          key={label}
                          className="min-w-0 rounded-lg bg-slate-50 px-2.5 py-2"
                        >
                          <div className="flex min-w-0 items-center gap-1.5 text-slate-400">
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate text-[10px] font-semibold uppercase tracking-wide">
                              {label}
                            </span>
                          </div>
                          <p className="mt-1 break-words text-xs font-semibold leading-4 text-slate-700">
                            {value}
                          </p>
                          {subValue && (
                            <p className="mt-0.5 break-words text-[10px] text-slate-400">
                              {subValue}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <span className="flex min-w-0 items-center gap-1.5 text-[10px] text-slate-400">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        <span className="truncate">Active assignment</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/teacher/teacher-assignments/${assignment._id}`
                          )
                        }
                        className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      >
                        View Details
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default MyTeacherAssignmentsScreen;
