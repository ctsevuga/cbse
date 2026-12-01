import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  Layers3,
  ListChecks,
  Loader2,
  Save,
  Sparkles,
  Target,
} from "lucide-react";
import { toast } from "react-toastify";

import { useCreateAssessmentMutation } from "../../slices/assessmentApiSlice";
import { useGetStreamsQuery } from "../../slices/streamApiSlice";
import { useGetSubjectsQuery } from "../../slices/subjectApiSlice";
import { useGetAcademicYearsQuery } from "../../slices/academicYearApiSlice";
import { useGetClassesQuery } from "../../slices/classApiSlice";
import { useGetSectionsQuery } from "../../slices/sectionApiSlice";

const ASSESSMENT_TYPES = [
  { value: "CHAPTER_TEST", label: "Chapter Test" },
  { value: "UNIT_TEST", label: "Unit Test" },
  { value: "MONTHLY_TEST", label: "Monthly Test" },
  { value: "REVISION_TEST", label: "Revision Test" },
  { value: "MOCK_EXAM", label: "Mock Exam" },
  { value: "PRE_BOARD", label: "Pre Board" },
  { value: "BOARD_PRACTICE", label: "Board Practice" },
];

const initialForm = {
  academicYear: "",
  class: "",
  section: "",
  stream: "",
  subject: "",
  title: "",
  description: "",
  assessmentType: "",
  durationMinutes: 60,
  totalQuestions: 30,
  totalMarks: 50,
  randomizeQuestions: false,
  randomizeOptions: false,
  maxAttempts: 1,
  startDate: "",
  endDate: "",
};

const getArrayData = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

const getId = (item) => item?._id || item?.id || "";
const getName = (item) => item?.name || item?.title || item?.label || "";

const CreateAssessmentScreen = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);

  const [createAssessment, { isLoading: isCreating }] =
    useCreateAssessmentMutation();

  const { data: streamsData, isLoading: isStreamsLoading } =
    useGetStreamsQuery();
  const { data: subjectsData, isLoading: isSubjectsLoading } =
    useGetSubjectsQuery();
  const { data: academicYearsData, isLoading: isAcademicYearsLoading } =
    useGetAcademicYearsQuery();

  const { data: classesData, isLoading: isClassesLoading } =
    useGetClassesQuery(
      form.academicYear ? { academicYear: form.academicYear } : undefined
    );

  const { data: sectionsData, isLoading: isSectionsLoading } =
    useGetSectionsQuery(
      form.academicYear && form.class
        ? { academicYear: form.academicYear, class: form.class }
        : undefined,
      { skip: !form.academicYear || !form.class }
    );

  const streams = getArrayData(streamsData);
  const subjects = getArrayData(subjectsData);
  const academicYears = getArrayData(academicYearsData);
  const classes = getArrayData(classesData);
  const sections = getArrayData(sectionsData);

  const isLoadingReferenceData =
    isStreamsLoading ||
    isSubjectsLoading ||
    isAcademicYearsLoading ||
    isClassesLoading;

  const selectedClass = useMemo(
    () => classes.find((item) => getId(item) === form.class),
    [classes, form.class]
  );

  const selectedAcademicYear = useMemo(
    () => academicYears.find((item) => getId(item) === form.academicYear),
    [academicYears, form.academicYear]
  );

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAcademicYearChange = (event) => {
    const value = event.target.value;
    setForm((previous) => ({
      ...previous,
      academicYear: value,
      class: "",
      section: "",
    }));
  };

  const handleClassChange = (event) => {
    const value = event.target.value;
    setForm((previous) => ({
      ...previous,
      class: value,
      section: "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.academicYear) {
      toast.error("Please select an academic year.");
      return;
    }
    if (!form.class) {
      toast.error("Please select a class.");
      return;
    }
    if (!form.stream) {
      toast.error("Please select a stream.");
      return;
    }
    if (!form.subject) {
      toast.error("Please select a subject.");
      return;
    }
    if (!form.title.trim()) {
      toast.error("Assessment title is required.");
      return;
    }
    if (!form.assessmentType) {
      toast.error("Please select an assessment type.");
      return;
    }
    if (Number(form.durationMinutes) < 1) {
      toast.error("Duration must be at least 1 minute.");
      return;
    }
    if (Number(form.totalQuestions) < 1) {
      toast.error("Total questions must be at least 1.");
      return;
    }
    if (Number(form.totalMarks) < 1) {
      toast.error("Total marks must be greater than 0.");
      return;
    }
    if (Number(form.maxAttempts) < 1) {
      toast.error("Maximum attempts must be at least 1.");
      return;
    }
    if (!form.startDate || !form.endDate) {
      toast.error("Please provide start and end dates.");
      return;
    }
    if (new Date(form.startDate) >= new Date(form.endDate)) {
      toast.error("End date must be after start date.");
      return;
    }

    const payload = {
      academicYear: form.academicYear,
      class: form.class,
      section: form.section || undefined,
      stream: form.stream,
      subject: form.subject,
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      assessmentType: form.assessmentType,
      durationMinutes: Number(form.durationMinutes),
      totalQuestions: Number(form.totalQuestions),
      totalMarks: Number(form.totalMarks),
      randomizeQuestions: form.randomizeQuestions,
      randomizeOptions: form.randomizeOptions,
      maxAttempts: Number(form.maxAttempts),
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
    };

    try {
      await createAssessment(payload).unwrap();
      toast.success("Assessment created successfully.");
      navigate("/assessments");
    } catch (error) {
      toast.error(
        error?.data?.message || error?.error || "Unable to create assessment."
      );
    }
  };

  const handleReset = () => setForm(initialForm);

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      {/* Short, compact header */}
      <header className="bg-gradient-to-r from-indigo-700 via-violet-700 to-purple-800">
        <div className="mx-auto max-w-7xl px-3 py-3 sm:px-5 sm:py-4 lg:px-8">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:h-11 sm:w-11">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-white sm:text-2xl">
                  Create Assessment
                </h1>
                <p className="hidden text-xs text-indigo-100 sm:block sm:text-sm">
                  Configure academic details, assessment settings and schedule.
                </p>
              </div>
            </div>
            <Link
              to="/assessments"
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-2 text-xs font-semibold text-white hover:bg-white/25 sm:px-3 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Assessments</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-3 py-3 sm:px-5 sm:py-5 lg:px-8">
        {isLoadingReferenceData && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2.5 text-xs text-indigo-700">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading academic information...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
          {/* Academic structure */}
          <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <SectionHeading
              icon={<GraduationCap className="h-4 w-4" />}
              title="Academic Structure"
              description="Choose the academic year, class, section, stream and subject."
              color="indigo"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <SelectField
                label="Academic Year"
                name="academicYear"
                value={form.academicYear}
                onChange={handleAcademicYearChange}
                options={academicYears}
                placeholder="Select academic year"
                required
                getOptionLabel={(item) =>
                  item?.name || item?.label || getName(item)
                }
                getOptionValue={getId}
              />
              <SelectField
                label="Class"
                name="class"
                value={form.class}
                onChange={handleClassChange}
                options={classes}
                placeholder={
                  form.academicYear
                    ? "Select class"
                    : "Select academic year first"
                }
                required
                disabled={!form.academicYear}
                getOptionLabel={(item) =>
                  item?.name || item?.className || getName(item)
                }
                getOptionValue={getId}
              />
              <SelectField
                label="Section"
                name="section"
                value={form.section}
                onChange={handleChange}
                options={sections}
                placeholder={
                  !form.class
                    ? "Select class first"
                    : isSectionsLoading
                      ? "Loading sections..."
                      : "Select section (optional)"
                }
                disabled={!form.class || isSectionsLoading}
                getOptionLabel={(item) =>
                  item?.name || item?.sectionName || getName(item)
                }
                getOptionValue={getId}
              />
              <SelectField
                label="Stream"
                name="stream"
                value={form.stream}
                onChange={handleChange}
                options={streams}
                placeholder="Select stream"
                required
                getOptionLabel={getName}
                getOptionValue={getId}
              />
              <SelectField
                label="Subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                options={subjects}
                placeholder="Select subject"
                required
                getOptionLabel={(item) =>
                  item?.name || item?.shortName || getName(item)
                }
                getOptionValue={getId}
              />
            </div>

            {(selectedAcademicYear || selectedClass) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedAcademicYear && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-700">
                    {getName(selectedAcademicYear)}
                  </span>
                )}
                {selectedClass && (
                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700">
                    {getName(selectedClass)}
                  </span>
                )}
              </div>
            )}
          </section>

          {/* Assessment details */}
          <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <SectionHeading
              icon={<FileText className="h-4 w-4" />}
              title="Assessment Details"
              description="Enter a title, assessment type and instructions."
              color="cyan"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InputField
                label="Assessment Title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Mathematics Unit Test 1"
                required
                className="sm:col-span-2"
              />
              <SelectField
                label="Assessment Type"
                name="assessmentType"
                value={form.assessmentType}
                onChange={handleChange}
                options={ASSESSMENT_TYPES}
                placeholder="Select assessment type"
                required
                getOptionLabel={(item) => item.label}
                getOptionValue={(item) => item.value}
              />
              <div className="sm:col-span-2">
                <label
                  htmlFor="assessment-description"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="assessment-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Add instructions or a short description..."
                  className="min-h-16 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                />
              </div>
            </div>
          </section>

          {/* Configuration */}
          <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <SectionHeading
              icon={<Target className="h-4 w-4" />}
              title="Assessment Configuration"
              description="Set the question count, marks, duration and attempt settings."
              color="amber"
            />

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              <InputField
                label="Duration"
                name="durationMinutes"
                type="number"
                min="1"
                value={form.durationMinutes}
                onChange={handleChange}
                suffix="min"
                icon={<Clock3 className="h-3.5 w-3.5" />}
                required
              />
              <InputField
                label="Total Questions"
                name="totalQuestions"
                type="number"
                min="1"
                value={form.totalQuestions}
                onChange={handleChange}
                icon={<ListChecks className="h-3.5 w-3.5" />}
                required
              />
              <InputField
                label="Total Marks"
                name="totalMarks"
                type="number"
                min="1"
                value={form.totalMarks}
                onChange={handleChange}
                icon={<Target className="h-3.5 w-3.5" />}
                required
              />
              <InputField
                label="Maximum Attempts"
                name="maxAttempts"
                type="number"
                min="1"
                value={form.maxAttempts}
                onChange={handleChange}
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                required
              />
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <ToggleField
                name="randomizeQuestions"
                checked={form.randomizeQuestions}
                onChange={handleChange}
                title="Randomize Questions"
                description="Show questions in a different order for each attempt."
              />
              <ToggleField
                name="randomizeOptions"
                checked={form.randomizeOptions}
                onChange={handleChange}
                title="Randomize Options"
                description="Shuffle answer options for supported question types."
              />
            </div>
          </section>

          {/* Schedule */}
          <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <SectionHeading
              icon={<CalendarDays className="h-4 w-4" />}
              title="Assessment Schedule"
              description="Set when students can access this assessment."
              color="emerald"
            />

            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <DateTimeField
                label="Start Date & Time"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                required
              />
              <DateTimeField
                label="End Date & Time"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800">
                  New assessments are created as Draft
                </p>
                <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                  You can schedule the assessment after reviewing all the details.
                </p>
              </div>
            </div>
          </section>

          {/* Compact sticky action bar */}
          <div className="sticky bottom-2 z-20 rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-lg backdrop-blur sm:bottom-3 sm:p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="hidden min-w-0 text-xs font-medium text-slate-600 sm:block">
                Review the details before saving.
              </p>
              <div className="ml-auto flex w-full gap-2 sm:w-auto">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isCreating}
                  className="min-h-10 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:flex-none sm:px-4 sm:text-sm"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="inline-flex min-h-10 flex-[2] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:text-sm"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Create Assessment
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

const SectionHeading = ({ icon, title, description, color }) => {
  const colorClasses = {
    indigo: "bg-indigo-50 text-indigo-600",
    cyan: "bg-cyan-50 text-cyan-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="mb-3 flex min-w-0 items-center gap-2.5">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${colorClasses[color]}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <h2 className="text-sm font-bold text-slate-900 sm:text-base">
          {title}
        </h2>
        <p className="text-[11px] leading-4 text-slate-500 sm:text-xs">
          {description}
        </p>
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
  min,
  suffix,
  icon,
  className = "",
}) => (
  <div className={`min-w-0 ${className}`}>
    <label
      htmlFor={`assessment-${name}`}
      className="mb-1 block text-xs font-semibold text-slate-700"
    >
      {label}
      {required && <span className="ml-1 text-rose-500">*</span>}
    </label>
    <div className="relative min-w-0">
      {icon && (
        <div className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </div>
      )}
      <input
        id={`assessment-${name}`}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        required={required}
        className={`min-h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 ${
          icon ? "pl-8" : "pl-3"
        } ${suffix ? "pr-12" : "pr-3"}`}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-slate-400">
          {suffix}
        </span>
      )}
    </div>
  </div>
);

const SelectField = ({
  label,
  name,
  value,
  onChange,
  options,
  placeholder,
  required = false,
  disabled = false,
  getOptionLabel,
  getOptionValue,
}) => (
  <div className="min-w-0">
    <label
      htmlFor={`assessment-${name}`}
      className="mb-1 block text-xs font-semibold text-slate-700"
    >
      {label}
      {required && <span className="ml-1 text-rose-500">*</span>}
    </label>
    <select
      id={`assessment-${name}`}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      disabled={disabled}
      className="min-h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
    >
      <option value="">{placeholder}</option>
      {options.map((item) => (
        <option key={getOptionValue(item)} value={getOptionValue(item)}>
          {getOptionLabel(item)}
        </option>
      ))}
    </select>
  </div>
);

const DateTimeField = ({ label, name, value, onChange, required = false }) => (
  <div className="min-w-0">
    <label
      htmlFor={`assessment-${name}`}
      className="mb-1 block text-xs font-semibold text-slate-700"
    >
      {label}
      {required && <span className="ml-1 text-rose-500">*</span>}
    </label>
    <input
      id={`assessment-${name}`}
      type="datetime-local"
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      className="block min-h-10 w-full min-w-0 max-w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 sm:text-sm"
    />
  </div>
);

const ToggleField = ({ name, checked, onChange, title, description }) => (
  <label className="flex min-w-0 cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-3 transition hover:border-indigo-200 hover:bg-indigo-50/30">
    <span className="relative mt-0.5 shrink-0">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span className="block h-5 w-9 rounded-full bg-slate-200 transition peer-checked:bg-indigo-600 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-400 peer-focus-visible:ring-offset-2" />
      <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition peer-checked:translate-x-4" />
    </span>
    <span className="min-w-0">
      <span className="block text-xs font-semibold text-slate-800">{title}</span>
      <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
        {description}
      </span>
    </span>
  </label>
);

export default CreateAssessmentScreen;
