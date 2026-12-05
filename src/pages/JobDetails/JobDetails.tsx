import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  FiMapPin,
  FiArrowLeft,
  FiBriefcase,
  FiCheckCircle,
  FiAward,
  FiUsers,
  FiCalendar,
  FiAlertCircle,
  FiShare2,
} from "react-icons/fi";
import { api } from "../../services/api";
import ApplyModal from "../../components/JobDetailsPage/ApplyModal/ApplyModal";
import { formatDate } from "../../utils/formatDate"; // Adjust import path if needed

interface Job {
  _id: string;
  title: string;
  department: string;
  openings: number;
  description: string;
  skills: string[];
  location: string;
  employmentType: string;
  status: string;
  responsibilities: string[];
  qualifications: string[];
  perks: string[];
  applicationDeadline?: string;
  salary: {
    min: number;
    max: number;
    currency: string;
  };
}

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const referrer = searchParams.get("referrer");
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/job/custom/${id}`);
        setJob(response.data.data || response.data);
      } catch (err) {
        console.error("Error fetching job details:", err);
        setError("Failed to load job details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchJobDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-5">
        <div className="w-12 h-12 border-4 border-primary-5 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background-5">
        <h2 className="text-2xl font-bold text-neutral-5 mb-4">
          {error || "Job not found"}
        </h2>
        <button
          onClick={() => navigate("/career")}
          className="text-primary-5 hover:underline flex items-center gap-2"
        >
          <FiArrowLeft /> Back to Careers
        </button>
      </div>
    );
  }

  // ---- Deadline Logic ----
  const isDeadlinePassed = job.applicationDeadline
    ? new Date() > new Date(job.applicationDeadline)
    : false;

  const handleReferOpportunity = () => {
    if (!job) return;

    const subject = encodeURIComponent(
      `Job Opportunity: ${job.title} at AlgoQuad`,
    );
    const body = encodeURIComponent(
      `Hi,\n\nI came across this exciting opportunity at AlgoQuad and thought of you.\n\n` +
        `Role: ${job.title}\n` +
        `Department: ${job.department}\n` +
        `Location: ${job.location}\n` +
        `Employment Type: ${job.employmentType.replace("_", " ")}\n\n` +
        `You can view the full details and apply here:\n` +
        `${window.location.href}\n\n` +
        `Best regards`,
    );

    // Opens default email client
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="bg-background-5 min-h-screen pb-24 pt-32">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate("/career")}
          className="flex items-center gap-2 text-neutral-10 hover:text-primary-5 font-medium mb-8 transition-colors"
        >
          <FiArrowLeft /> Back to all jobs
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Main Job Info */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header Card */}
            <div className="bg-white p-8 rounded-3xl border border-neutral-20 shadow-sm">
              <span className="inline-block px-3 py-1 bg-primary-5/10 text-primary-5 text-sm font-semibold rounded-full mb-4">
                {job.department}
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-neutral-5 mb-4 leading-tight">
                {job.title}
              </h1>

              <div className="flex flex-wrap gap-4 text-sm text-neutral-10 mb-6">
                {job?.salary &&
                  job?.salary?.min !== 0 &&
                  (job?.salary?.min > 0 || job?.salary?.max > 0) && (
                    <div className="flex items-center gap-1.5 bg-background-5 px-3 py-1.5 rounded-lg">
                      Salary: {job?.salary?.currency || "₹"}
                      {job?.salary?.min.toLocaleString()} -{" "}
                      {job?.salary?.currency || "₹"}
                      {job?.salary?.max.toLocaleString()}
                    </div>
                  )}

                <div className="flex items-center gap-1.5 bg-background-5 px-3 py-1.5 rounded-lg">
                  <FiMapPin className="text-primary-5" /> {job.location}
                </div>
                <div className="flex items-center gap-1.5 bg-background-5 px-3 py-1.5 rounded-lg">
                  <FiBriefcase className="text-primary-5" />{" "}
                  {job.employmentType.replace("_", " ")}
                </div>
                <div className="flex items-center gap-1.5 bg-background-5 px-3 py-1.5 rounded-lg">
                  <FiUsers className="text-primary-5" /> {job.openings}{" "}
                  {job.openings === 1 ? "Opening" : "Openings"}
                </div>

                {/* NEW: Deadline Tag */}
                {job.applicationDeadline && (
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium ${
                      isDeadlinePassed
                        ? "bg-red-50 text-red-600 border border-red-100"
                        : "bg-orange-50 text-orange-600 border border-orange-100"
                    }`}
                  >
                    <FiCalendar />
                    {isDeadlinePassed
                      ? "Deadline Passed"
                      : `Application Deadline: ${formatDate(job.applicationDeadline)}`}
                  </div>
                )}
              </div>

              <div className="prose max-w-none text-neutral-10">
                <h3 className="text-xl font-bold text-neutral-5 mb-3">
                  Job Description
                </h3>
                <p className="leading-relaxed whitespace-pre-line">
                  {job.description}
                </p>
              </div>
            </div>

            {/* Skills */}
            {job.skills?.length > 0 && (
              <div className="bg-white p-6 rounded-2xl border border-neutral-20 shadow-sm">
                <h3 className="text-lg font-bold text-neutral-5 mb-4">
                  Required Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="bg-background-5 text-neutral-10 text-sm px-3 py-1.5 rounded-lg border border-neutral-20"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Responsibilities */}
            {job.responsibilities?.length > 0 && (
              <div className="bg-white p-8 rounded-3xl border border-neutral-20 shadow-sm">
                <h3 className="text-xl font-bold text-neutral-5 mb-6">
                  Key Responsibilities
                </h3>
                <ul className="space-y-3">
                  {job.responsibilities.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-neutral-10"
                    >
                      <FiCheckCircle className="w-5 h-5 text-primary-5 shrink-0 mt-1" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Qualifications */}
            {job.qualifications?.length > 0 && (
              <div className="bg-white p-8 rounded-3xl border border-neutral-20 shadow-sm">
                <h3 className="text-xl font-bold text-neutral-5 mb-6">
                  Qualifications
                </h3>
                <ul className="space-y-3">
                  {job.qualifications.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-neutral-10"
                    >
                      <FiAward className="w-5 h-5 text-primary-5 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Sidebar (Skills, Perks, Apply) */}
          <div className="space-y-6">
            {/* Apply Box */}
            <div className="bg-neutral-5 p-8 rounded-3xl shadow-xl text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-5 rounded-full blur-[80px] opacity-30 -translate-y-1/2 translate-x-1/2"></div>

              <h3 className="text-xl font-bold text-white mb-2 relative z-10">
                {isDeadlinePassed
                  ? "Applications Closed"
                  : "Interested in this role?"}
              </h3>

              <p className="text-gray-400 text-sm mb-6 relative z-10">
                {isDeadlinePassed
                  ? "The application deadline for this position has passed."
                  : "Take the next step in your career with AlgoQuad."}
              </p>

              {isDeadlinePassed ? (
                <button
                  disabled
                  className="w-full bg-gray-700 text-gray-400 py-3 rounded-lg font-semibold cursor-not-allowed flex items-center justify-center gap-2 relative z-10"
                >
                  <FiAlertCircle /> Applications Closed
                </button>
              ) : (
                <button
                  onClick={() => setIsApplyModalOpen(true)}
                  className="w-full bg-primary-5 hover:bg-[#2a91bb] text-white py-3 rounded-lg font-semibold transition-all relative z-10"
                >
                  Apply Now
                </button>
              )}

              <button
                onClick={handleReferOpportunity}
                className="w-full mt-3 bg-transparent border border-gray-600 hover:border-primary-5 hover:text-primary-5 text-gray-300 py-3 rounded-lg font-semibold transition-all relative z-10 flex items-center justify-center gap-2"
              >
                <FiShare2 /> Refer to a connection
              </button>
            </div>

            {/* Perks */}
            {/* {job.perks?.length > 0 && (
              <div className="bg-white p-6 rounded-2xl border border-neutral-20 shadow-sm">
                <h3 className="text-lg font-bold text-neutral-5 mb-4">Perks & Benefits</h3>
                <ul className="space-y-3">
                  {job.perks.map((perk, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-neutral-10 text-sm">
                      <FiStar className="w-4 h-4 text-[#f17556] shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )} */}
          </div>
        </div>
      </div>

      {/* Render the Modal (Only renders if not passed) */}
      {!isDeadlinePassed && (
        <ApplyModal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          jobId={job._id}
          jobTitle={job.title}
          referrer={referrer || ""}
        />
      )}
    </div>
  );
};

export default JobDetails;
