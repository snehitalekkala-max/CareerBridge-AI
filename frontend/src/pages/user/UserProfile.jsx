
import { useEffect, useState } from "react";
import {
  useNavigate,
  useOutletContext
} from "react-router-dom";

import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  BriefcaseBusiness,
  Accessibility,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Pencil,
  Save,
  X,
  Plus,
  Code2,
  ShieldCheck,
  FileText
} from "lucide-react";

import api from "../../services/api";


export default function UserProfile() {

  const navigate = useNavigate();

  const { setUser } = useOutletContext();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(null);

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newSkill, setNewSkill] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [retry, setRetry] = useState(0);

  const inputStyle =
    "w-full border border-slate-300 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-600";


  const prepareForm = (user) => ({

    name: user.name || "",
    phone: user.phone || "",
    location: user.location || "",
    education: user.education || "",
    experience: user.experience || "",
    skills: user.skills || "",
    accessibility_preferences:
      user.accessibility_preferences || ""

  });


  const handleAuthError = (err) => {

    if ([401, 403, 404, 422].includes(
      err.response?.status
    )) {

      sessionStorage.removeItem("userToken");
      sessionStorage.removeItem("userData");

      navigate("/login/user", { replace: true });

      return true;

    }

    return false;

  };


  // Load profile information

  useEffect(() => {

    const controller = new AbortController();

    const fetchProfile = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get(
          "/user/personal-profile",
          { signal: controller.signal }
        );

        const user = response.data.user;

        setProfile(user);
        setForm(prepareForm(user));

      } catch (err) {

        if (err.code === "ERR_CANCELED") return;

        if (!handleAuthError(err)) {

          setError("Unable to load your profile.");

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    fetchProfile();

    return () => controller.abort();

  }, [retry, navigate]);


  // Handle input changes

  const handleChange = (e) => {

    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }));

    setError("");
    setSuccess("");

  };


  // Convert skills into an array

  const getSkills = () => {

    return (form?.skills || "")
      .split(",")
      .map(skill => skill.trim())
      .filter(Boolean);

  };


  // Add new skills

  const addSkill = () => {

    const incomingSkills = newSkill
      .split(",")
      .map(skill => skill.trim())
      .filter(Boolean);

    if (!incomingSkills.length) return;

    const skills = getSkills();

    incomingSkills.forEach(skill => {

      const exists = skills.some(
        existing =>
          existing.toLowerCase() === skill.toLowerCase()
      );

      if (!exists) {
        skills.push(skill);
      }

    });

    const updatedSkills = skills.join(", ");

    if (updatedSkills.length > 5000) {

      setError("The skills list is too long.");

      return;

    }

    setForm(previous => ({
      ...previous,
      skills: updatedSkills
    }));

    setNewSkill("");
    setError("");

  };


  // Remove skill

  const removeSkill = (index) => {

    const skills = getSkills().filter(
      (_, skillIndex) => skillIndex !== index
    );

    setForm(previous => ({
      ...previous,
      skills: skills.join(", ")
    }));

  };


  // Enable editing

  const startEditing = () => {

    setEditing(true);
    setSuccess("");
    setError("");

  };


  // Cancel editing

  const cancelEditing = () => {

    setForm(prepareForm(profile));
    setNewSkill("");
    setEditing(false);
    setError("");
    setSuccess("");

  };


  // Save profile changes

  const handleSave = async (e) => {

    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {

      setError("Full name is required.");

      return;

    }

    if (newSkill.trim()) {

      setError(
        "Please add or clear the new skill before saving."
      );

      return;

    }

    try {

      setSaving(true);

      const response = await api.put(
        "/user/personal-profile",
        form
      );

      const updatedUser = response.data.user;

      setProfile(updatedUser);
      setForm(prepareForm(updatedUser));

      // Keep private preferences out of session storage

      const {
        accessibility_preferences,
        resume_uploaded,
        ...publicProfile
      } = updatedUser;

      // Update the header information

      setUser(publicProfile);

      sessionStorage.setItem(
        "userData",
        JSON.stringify(publicProfile)
      );

      setEditing(false);

      setSuccess(
        response.data.message ||
        "Profile updated successfully."
      );

    } catch (err) {

      if (!handleAuthError(err)) {

        setError(
          err.response?.data?.message ||
          "Unable to update your profile."
        );

      }

    } finally {

      setSaving(false);

    }

  };


  if (loading) {

    return (

      <div
        role="status"
        className="min-h-[60vh] flex flex-col items-center justify-center gap-4"
      >

        <LoaderCircle
          size={40}
          className="animate-spin text-blue-600"
        />

        <p className="text-slate-500">
          Loading your profile...
        </p>

      </div>

    );

  }


  if (!profile || !form) {

    return (

      <div className="bg-white rounded-2xl p-10 text-center">

        <AlertCircle
          size={40}
          className="mx-auto text-red-500 mb-4"
        />

        <p role="alert" className="text-red-600">
          {error || "Profile information is unavailable."}
        </p>

        <button
          onClick={() => setRetry(value => value + 1)}
          className="mt-5 bg-blue-600 text-white px-6 py-3 rounded-xl"
        >
          Try Again
        </button>

      </div>

    );

  }


  const profileFields = [
    profile.name,
    profile.email,
    profile.phone,
    profile.location,
    profile.education,
    profile.skills,
    profile.experience,
    profile.resume_uploaded
  ];

  const completedFields = profileFields.filter(
    value => value && String(value).trim()
  ).length;

  const completion = Math.round(
    (completedFields / profileFields.length) * 100
  );


  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            My Profile
          </h1>

          <p className="text-slate-500 mt-1">
            Manage your personal and professional information
          </p>

        </div>

        {!editing && (

          <button
            onClick={startEditing}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-3 font-medium"
          >

            <Pencil size={18} />

            Edit Profile

          </button>

        )}

      </div>


      {/* Success Message */}

      {success && (

        <div
          role="status"
          className="bg-green-50 border border-green-200 text-green-800 rounded-xl p-4 flex items-center gap-3"
        >

          <CheckCircle2 size={22} />

          {success}

        </div>

      )}


      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-center gap-3"
        >

          <AlertCircle size={22} />

          {error}

        </div>

      )}


      {/* Profile Banner */}

      <section className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700 text-white rounded-3xl p-7 md:p-9">

        <div className="flex flex-wrap items-center gap-6">

          <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center border-2 border-white/30">

            <UserRound size={48} />

          </div>

          <div className="flex-1 min-w-[180px]">

            <h2 className="text-3xl font-bold break-words">
              {profile.name}
            </h2>

            <p className="text-blue-100 mt-2 break-all">
              {profile.email}
            </p>

            <div className="flex flex-wrap gap-3 mt-4">

              <span className="bg-white/15 rounded-lg px-3 py-2 text-sm flex items-center gap-2">

                <CheckCircle2 size={16} />

                Active Job Seeker

              </span>

              <span className="bg-white/15 rounded-lg px-3 py-2 text-sm">

                {profile.experience || "Experience not added"}

              </span>

            </div>

          </div>

        </div>

      </section>


      {/* Profile Completion */}

      <section className="bg-white rounded-2xl border border-slate-200 p-6">

        <div className="flex justify-between items-center mb-4">

          <div>

            <h3 className="text-lg font-bold text-slate-900">
              Profile Completion
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              {completedFields} of 8 profile fields completed
            </p>

          </div>

          <span className="text-2xl font-bold text-blue-600">
            {completion}%
          </span>

        </div>

        <div
          role="progressbar"
          aria-label="Profile completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completion}
          className="h-3 bg-slate-100 rounded-full overflow-hidden"
        >

          <div
            className="h-full bg-blue-600 rounded-full transition-all"
            style={{ width: `${completion}%` }}
          />

        </div>

        <p className="text-sm text-slate-500 mt-4">
          Keep your professional information updated.
          Accessibility preferences do not affect this score.
        </p>

      </section>


      <form onSubmit={handleSave} className="space-y-7">

        <fieldset
          disabled={!editing || saving}
          className="space-y-7 min-w-0"
        >

          {/* Personal Information */}

          <section className="bg-white rounded-2xl border border-slate-200 p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-blue-100 text-blue-700 rounded-xl p-3">

                <UserRound size={24} />

              </div>

              <div>

                <h3 className="text-lg font-bold">
                  Personal Information
                </h3>

                <p className="text-sm text-slate-500">
                  Your basic account details
                </p>

              </div>

            </div>

            <div className="grid md:grid-cols-2 gap-6">

              <div>

                <label
                  htmlFor="profile-name"
                  className="flex items-center gap-2 text-sm font-medium mb-2"
                >

                  <UserRound size={16} />

                  Full Name *

                </label>

                <input
                  id="profile-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  className={inputStyle}
                />

              </div>

              <div>

                <label
                  htmlFor="profile-email"
                  className="flex items-center gap-2 text-sm font-medium mb-2"
                >

                  <Mail size={16} />

                  Email Address

                </label>

                <input
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  disabled
                  className={inputStyle}
                />

                <p className="text-xs text-slate-500 mt-2">
                  Your registered email cannot be edited here.
                </p>

              </div>

              <div>

                <label
                  htmlFor="profile-phone"
                  className="flex items-center gap-2 text-sm font-medium mb-2"
                >

                  <Phone size={16} />

                  Phone Number

                </label>

                <input
                  id="profile-phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={20}
                  placeholder="Enter phone number"
                  className={inputStyle}
                />

              </div>

              <div>

                <label
                  htmlFor="profile-location"
                  className="flex items-center gap-2 text-sm font-medium mb-2"
                >

                  <MapPin size={16} />

                  Location

                </label>

                <input
                  id="profile-location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  maxLength={150}
                  placeholder="Enter your location"
                  className={inputStyle}
                />

              </div>

            </div>

          </section>


          {/* Professional Information */}

          <section className="bg-white rounded-2xl border border-slate-200 p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-purple-100 text-purple-700 rounded-xl p-3">

                <GraduationCap size={24} />

              </div>

              <div>

                <h3 className="text-lg font-bold">
                  Professional Information
                </h3>

                <p className="text-sm text-slate-500">
                  Your educational and career background
                </p>

              </div>

            </div>

            <div className="grid md:grid-cols-2 gap-6">

              <div>

                <label
                  htmlFor="profile-education"
                  className="flex items-center gap-2 text-sm font-medium mb-2"
                >

                  <GraduationCap size={16} />

                  Education

                </label>

                <input
                  id="profile-education"
                  name="education"
                  value={form.education}
                  onChange={handleChange}
                  maxLength={200}
                  placeholder="Enter your qualification"
                  className={inputStyle}
                />

              </div>

              <div>

                <label
                  htmlFor="profile-experience"
                  className="flex items-center gap-2 text-sm font-medium mb-2"
                >

                  <BriefcaseBusiness size={16} />

                  Experience

                </label>

                <input
                  id="profile-experience"
                  name="experience"
                  value={form.experience}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="Example: Fresher"
                  className={inputStyle}
                />

              </div>

            </div>

          </section>


          {/* Skills Management */}

          <section className="bg-white rounded-2xl border border-slate-200 p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-green-100 text-green-700 rounded-xl p-3">

                <Code2 size={24} />

              </div>

              <div>

                <h3 className="text-lg font-bold">
                  Skills Management
                </h3>

                <p className="text-sm text-slate-500">
                  Skills used for job matching
                </p>

              </div>

            </div>

            <div className="flex flex-wrap gap-3">

              {getSkills().length > 0 ? (

                getSkills().map((skill, index) => (

                  <span
                    key={`${skill}-${index}`}
                    className="bg-blue-50 text-blue-700 border border-blue-100 rounded-xl px-4 py-2 flex items-center gap-3 text-sm font-medium break-all"
                  >

                    {skill}

                    {editing && (

                      <button
                        type="button"
                        aria-label={`Remove ${skill}`}
                        onClick={() => removeSkill(index)}
                        className="hover:text-red-600"
                      >

                        <X size={16} />

                      </button>

                    )}

                  </span>

                ))

              ) : (

                <p className="text-slate-500 text-sm">
                  No skills added yet.
                </p>

              )}

            </div>

            {editing && (

              <div className="mt-6">

                <label
                  htmlFor="new-skill"
                  className="block text-sm font-medium mb-2"
                >
                  Add New Skills
                </label>

                <div className="flex flex-wrap sm:flex-nowrap gap-3">

                  <input
                    id="new-skill"
                    value={newSkill}
                    onChange={e => setNewSkill(e.target.value)}
                    onKeyDown={e => {

                      if (e.key === "Enter") {

                        e.preventDefault();

                        addSkill();

                      }

                    }}
                    maxLength={5000}
                    placeholder="Example: JavaScript, Git, Docker"
                    className={inputStyle}
                  />

                  <button
                    type="button"
                    onClick={addSkill}
                    className="bg-blue-600 text-white rounded-xl px-5 py-3 flex items-center gap-2"
                  >

                    <Plus size={20} />

                    Add

                  </button>

                </div>

                <p className="text-xs text-slate-500 mt-2">
                  Enter one or multiple comma-separated skills.
                  Duplicate skills are automatically ignored.
                </p>

              </div>

            )}

          </section>


          {/* Accessibility Preferences */}

          <section className="bg-white rounded-2xl border border-slate-200 p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-indigo-100 text-indigo-700 rounded-xl p-3">

                <Accessibility size={24} />

              </div>

              <div>

                <h3 className="text-lg font-bold">
                  Accessibility Preferences
                </h3>

                <p className="text-sm text-slate-500">
                  Optional workplace accessibility requirements
                </p>

              </div>

            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-5 flex items-start gap-3">

              <ShieldCheck
                size={24}
                className="text-blue-700 shrink-0"
              />

              <p className="text-sm text-blue-800 leading-relaxed">

                Providing accessibility preferences is voluntary.
                These preferences are not included in your
                employability score or profile completion score.
                You can remove them at any time.

              </p>

            </div>

            <label
              htmlFor="accessibility-preferences"
              className="block text-sm font-medium mb-2"
            >

              Preferred Workplace Accommodations (Optional)

            </label>

            <textarea
              id="accessibility-preferences"
              name="accessibility_preferences"
              value={form.accessibility_preferences}
              onChange={handleChange}
              rows={5}
              maxLength={2000}
              placeholder="Example: Wheelchair-accessible workplace, flexible working hours, screen reader compatibility or remote working."
              className={inputStyle}
            />

            <p className="text-xs text-slate-500 text-right mt-2">

              {form.accessibility_preferences.length}/2000

            </p>

          </section>

        </fieldset>


        {/* Resume Status */}

        <section className="bg-white rounded-2xl border border-slate-200 p-6">

          <div className="flex items-center gap-3 mb-5">

            <div className="bg-orange-100 text-orange-700 rounded-xl p-3">

              <FileText size={24} />

            </div>

            <div>

              <h3 className="text-lg font-bold">
                Professional Resume
              </h3>

              <p className="text-sm text-slate-500">
                Resume availability
              </p>

            </div>

          </div>

          <div className={`rounded-xl p-4 flex items-center gap-3
            ${profile.resume_uploaded
              ? "bg-green-50 text-green-800"
              : "bg-orange-50 text-orange-800"
            }`}
          >

            {profile.resume_uploaded
              ? <CheckCircle2 size={24} />
              : <AlertCircle size={24} />
            }

            <div>

              <p className="font-semibold">

                {profile.resume_uploaded
                  ? "Resume Recorded"
                  : "Resume Not Uploaded"}

              </p>

              <p className="text-sm mt-1">
                {profile.resume_uploaded
                  ? "Your professional resume is available."
                  : "Upload a resume to complete your profile."}
              </p>

            </div>

          </div>

        <button
            type="button"
            disabled={editing || saving}
            onClick={() => navigate("/user/resume")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-3 disabled:opacity-50"
          >
            {profile.resume_uploaded ? "Manage Resume" : "Upload Resume"}
          </button>

        </section>


        {/* Save and Cancel Buttons */}

        {editing && (

          <div className="flex flex-wrap justify-end gap-4 bg-white rounded-2xl border border-slate-200 p-5">

            <button
              type="button"
              disabled={saving}
              onClick={cancelEditing}
              className="flex items-center gap-2 border border-slate-300 rounded-xl px-6 py-3 text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >

              <X size={18} />

              Cancel

            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3 font-medium disabled:opacity-60"
            >

              {saving
                ? <LoaderCircle size={18} className="animate-spin" />
                : <Save size={18} />
              }

              {saving ? "Saving Changes..." : "Save Changes"}

            </button>



          </div>

        )}

      </form>

    </div>

  );

}
