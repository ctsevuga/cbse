
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { useGetMyParentProfileQuery } from "../../slices/parentApiSlice";
import { useGetMyChildrenQuery } from "../../slices/studentParentApiSlice";

const MyParentProfileScreen = () => {
  const navigate = useNavigate();

  const {
    data: parent,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetMyParentProfileQuery();

  const {
    data: children = [],
    isLoading: isChildrenLoading,
    isError: isChildrenError,
    error: childrenError,
    refetch: refetchChildren,
  } = useGetMyChildrenQuery();

  const handleRefresh = async () => {
    try {
      await Promise.all([refetch(), refetchChildren()]);
      toast.success("Profile and children refreshed.");
    } catch (err) {
      toast.error("Unable to refresh profile.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-3">
        <div className="w-full max-w-3xl rounded-2xl bg-white/10 p-5 backdrop-blur-xl animate-pulse">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-xl bg-white/20" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 rounded bg-white/20" />
              <div className="h-3 w-1/2 rounded bg-white/20" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-16 rounded-xl bg-white/10" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !parent) {
    const errorMessage =
      error?.data?.message ||
      error?.error ||
      "Unable to load your parent profile.";

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-4">
        <div className="w-full max-w-md rounded-2xl border border-white/20 bg-white/10 p-5 text-center backdrop-blur-xl">
          <div className="text-4xl mb-3">⚠️</div>
          <h2 className="text-lg font-bold text-white">
            Parent Profile Unavailable
          </h2>
          <p className="text-sm text-white/70 mt-2 break-words">
            {errorMessage}
          </p>

          <div className="grid grid-cols-2 gap-2 mt-5">
            <button
              type="button"
              onClick={() => refetch()}
              className="min-h-11 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => navigate("/home")}
              className="min-h-11 rounded-lg border border-white/20 bg-white/10 px-3 text-sm font-semibold text-white"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const parentName = parent.user?.name || "Parent";

  const initials = parentName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "P";

  const isActive = parent.isActive;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 px-2 py-3 sm:px-4 sm:py-5">

      <div className="mx-auto w-full max-w-4xl">

        <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-xl backdrop-blur-xl">

          {/* Header */}

          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-3 sm:px-5 sm:py-4">

            <div className="flex min-w-0 items-center gap-3">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-300/20 bg-gradient-to-br from-cyan-400/30 to-blue-500/30">
                <span className="text-xl font-bold text-white">
                  {initials}
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-medium text-cyan-200">
                  Parent Profile
                </p>

                <h1 className="truncate text-base font-bold text-white sm:text-xl">
                  {parentName}
                </h1>

                <p className="text-[10px] text-white/60 sm:text-xs">
                  Parent account information
                </p>
              </div>

            </div>

            <StatusBadge active={isActive} />

          </div>

          {/* Main Content */}

          <div className="space-y-3 p-3 sm:p-5">

            {/* Personal Information */}

            <Section
              title="Personal Information"
              subtitle="Registered account details"
              icon="👤"
            >

              <div className="grid grid-cols-2 gap-2">

                <InfoCard
                  label="Full Name"
                  value={parent.user?.name}
                />

                <InfoCard
                  label="Phone Number"
                  value={parent.user?.phone}
                />

                <InfoCard
                  label="Email Address"
                  value={parent.user?.email}
                  fallback="Not provided"
                  fullWidth
                />

              </div>

            </Section>

            {/* Children */}

            <Section
              title="My Children"
              subtitle="Students associated with your account"
              icon="👨‍👩‍👧"
              action={
                !isChildrenLoading && !isChildrenError ? (
                  <span className="shrink-0 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-100">
                    {children.length}{" "}
                    {children.length === 1 ? "Child" : "Children"}
                  </span>
                ) : null
              }
            >

              {isChildrenLoading && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[1, 2].map((item) => (
                    <div
                      key={item}
                      className="h-24 animate-pulse rounded-lg bg-white/10"
                    />
                  ))}
                </div>
              )}

              {isChildrenError && (
                <div className="rounded-lg border border-red-300/20 bg-red-500/10 p-3">
                  <p className="text-sm font-semibold text-red-100">
                    Unable to load children
                  </p>
                  <p className="mt-1 break-words text-xs text-red-100/70">
                    {childrenError?.data?.message ||
                      childrenError?.error ||
                      "The children list could not be loaded."}
                  </p>
                  <button
                    type="button"
                    onClick={() => refetchChildren()}
                    className="mt-2 min-h-9 rounded-lg bg-red-500/20 px-3 text-xs font-semibold text-white"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {!isChildrenLoading &&
                !isChildrenError &&
                children.length === 0 && (
                  <div className="rounded-lg bg-white/5 px-3 py-5 text-center">
                    <div className="text-2xl">👨‍👩‍👧</div>
                    <p className="mt-2 text-sm font-semibold text-white">
                      No children linked
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      No active student relationship is currently associated with your account.
                    </p>
                  </div>
                )}

              {!isChildrenLoading &&
                !isChildrenError &&
                children.length > 0 && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

                    {children.map((relationship) => {
                      const student = relationship.student;

                      if (!student) return null;

                      const studentName =
                        student.user?.name || "Unnamed Student";

                      return (
                        <div
                          key={relationship._id}
                          className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-3 transition hover:bg-white/10"
                        >

                          {/* Student Header */}

                          <div className="flex min-w-0 items-center gap-2">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-300/20 bg-gradient-to-br from-cyan-400/20 to-blue-500/20">
                              <span className="text-base font-bold text-cyan-100">
                                {studentName.charAt(0).toUpperCase()}
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3 className="break-words text-sm font-semibold text-white">
                                {studentName}
                              </h3>

                              <p className="mt-0.5 break-all text-[10px] text-white/50">
                                Admission No:{" "}
                                <span className="text-white/80">
                                  {student.admissionNumber || "Not available"}
                                </span>
                              </p>
                            </div>

                          </div>

                          {/* Relationship Badges */}

                          <div className="mt-2 flex flex-wrap gap-1.5">

                            {relationship.isPrimary && (
                              <span className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-2 py-1 text-[10px] font-semibold text-cyan-100">
                                Primary Contact
                              </span>
                            )}

                            <span className="rounded-full border border-purple-300/20 bg-purple-400/10 px-2 py-1 text-[10px] font-semibold text-purple-100">
                              {formatRelationship(relationship.relationship)}
                            </span>

                          </div>

                          {/* Academic Details */}

                          <div className="mt-3 grid grid-cols-2 gap-2">

                            <ChildInfo
                              label="Class"
                              value={student.class?.name}
                            />

                            <ChildInfo
                              label="Section"
                              value={student.section?.name}
                            />

                            <ChildInfo
                              label="Academic Year"
                              value={student.academicYear?.name}
                              fullWidth
                            />

                          </div>

                        </div>
                      );
                    })}

                  </div>
                )}

            </Section>

            {/* School Information */}

            <Section
              title="School Information"
              subtitle="School associated with your account"
              icon="🏫"
            >

              <div className="grid grid-cols-2 gap-2">

                <InfoCard
                  label="School Name"
                  value={parent.school?.name}
                  fallback="Not available"
                />

                <InfoCard
                  label="School Code"
                  value={parent.school?.code}
                  fallback="Not available"
                />

              </div>

            </Section>

            {/* Account Information */}

            <Section
              title="Account Information"
              subtitle="Current account status"
              icon="✓"
            >

              <div className="grid grid-cols-2 gap-2">

                <StatusCard
                  label="Parent Profile"
                  isActive={isActive}
                />

                <StatusCard
                  label="User Account"
                  isActive={parent.user?.isActive}
                />

              </div>

            </Section>

            {/* Important Notice */}

            <div className="flex items-start gap-2 rounded-lg border border-blue-300/10 bg-blue-500/10 p-3">

              <span className="shrink-0 text-lg">ℹ️</span>

              <div className="min-w-0">
                <p className="text-xs font-semibold text-blue-100">
                  Need to update your information?
                </p>

                <p className="mt-1 break-words text-[11px] leading-relaxed text-blue-100/70">
                  Please contact your school administrator to change your registered name, phone number, email address, or other account information.
                </p>
              </div>

            </div>

            {/* Actions */}

            <div className="grid grid-cols-2 gap-2 pt-1">

              <button
                type="button"
                onClick={handleRefresh}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2 text-xs font-semibold text-white transition hover:bg-white/20 active:scale-[0.98] sm:text-sm"
              >
                <span>↻</span>
                Refresh
              </button>

              <button
                type="button"
                onClick={() => navigate("/home")}
                className="min-h-11 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-700 px-2 text-xs font-semibold text-white shadow-md transition hover:opacity-90 active:scale-[0.98] sm:text-sm"
              >
                Back to Dashboard
              </button>

            </div>

          </div>

        </div>

        <p className="mt-3 text-center text-[10px] text-white/50">
          Your parent profile is managed by your school.
        </p>

      </div>
    </div>
  );
};

// ======================================================
// Reusable Section
// ======================================================

const Section = ({ title, subtitle, icon, action, children }) => (
  <section className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4">

    <div className="mb-3 flex min-w-0 items-center justify-between gap-2">

      <div className="flex min-w-0 items-center gap-2">

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-base">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-white sm:text-base">
            {title}
          </h2>

          <p className="truncate text-[10px] text-white/45 sm:text-xs">
            {subtitle}
          </p>
        </div>

      </div>

      {action}

    </div>

    {children}

  </section>
);

// ======================================================
// Information Card
// ======================================================

const InfoCard = ({
  label,
  value,
  fallback = "Not provided",
  fullWidth = false,
}) => (
  <div
    className={`min-w-0 rounded-lg border border-white/10 bg-white/5 p-2.5 ${
      fullWidth ? "col-span-2" : ""
    }`}
  >

    <p className="text-[9px] font-medium uppercase tracking-wide text-white/45 sm:text-[10px]">
      {label}
    </p>

    <p className="mt-1 break-words text-xs font-semibold leading-snug text-white sm:text-sm">
      {value || fallback}
    </p>

  </div>
);

// ======================================================
// Child Information
// ======================================================

const ChildInfo = ({ label, value, fullWidth = false }) => (
  <div
    className={`min-w-0 rounded-lg border border-white/5 bg-black/10 p-2 ${
      fullWidth ? "col-span-2" : ""
    }`}
  >
    <p className="text-[9px] uppercase tracking-wide text-white/40">
      {label}
    </p>

    <p className="mt-1 break-words text-[11px] font-semibold text-white/90">
      {value || "Not available"}
    </p>
  </div>
);

// ======================================================
// Relationship Label
// ======================================================

const formatRelationship = (relationship) => {
  if (!relationship) return "Guardian";

  return relationship
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

// ======================================================
// Status Badge
// ======================================================

const StatusBadge = ({ active }) => (
  <span
    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold sm:text-xs ${
      active
        ? "border-emerald-300/20 bg-emerald-400/10 text-emerald-100"
        : "border-red-300/20 bg-red-400/10 text-red-100"
    }`}
  >
    <span
      className={`h-2 w-2 rounded-full ${
        active ? "bg-emerald-300" : "bg-red-300"
      }`}
    />
    {active ? "Active" : "Inactive"}
  </span>
);

// ======================================================
// Status Card
// ======================================================

const StatusCard = ({ label, isActive }) => (
  <div
    className={`min-w-0 rounded-lg border p-2.5 ${
      isActive
        ? "border-emerald-300/10 bg-emerald-500/5"
        : "border-red-300/10 bg-red-500/5"
    }`}
  >

    <p className="text-[9px] font-medium uppercase tracking-wide text-white/45 sm:text-[10px]">
      {label}
    </p>

    <div className="mt-1.5 flex items-center gap-1.5">

      <span
        className={`h-2 w-2 shrink-0 rounded-full ${
          isActive ? "bg-emerald-300" : "bg-red-300"
        }`}
      />

      <span className="text-xs font-semibold text-white">
        {isActive ? "Active" : "Inactive"}
      </span>

    </div>

  </div>
);

export default MyParentProfileScreen;
