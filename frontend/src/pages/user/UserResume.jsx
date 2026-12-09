
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FileText,
  UploadCloud,
  Download,
  Eye,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
  X,
  Sparkles,
  FileCheck,
  Info
} from "lucide-react";

import api from "../../services/api";


export default function UserResume() {

  const navigate = useNavigate();

  const fileInput = useRef(null);

  const [resume, setResume] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [previewUrl, setPreviewUrl] = useState("");
  const [extractedText, setExtractedText] = useState(null);

  const [retry, setRetry] = useState(0);


  // Handle API errors

  const handleError = (err, fallback) => {

    if ([401, 403].includes(err.response?.status)) {

      sessionStorage.removeItem("userToken");
      sessionStorage.removeItem("userData");

      navigate("/login/user", { replace: true });

      return;

    }

    if (err.response?.status === 413) {

      setError("The selected file is too large.");

      return;

    }

    const message = err.response?.data?.message;

    setError(
      typeof message === "string"
        ? message
        : fallback
    );

  };


  // Load resume information

  useEffect(() => {

    const controller = new AbortController();

    const fetchResume = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get(
          "/user/resume",
          { signal: controller.signal }
        );

        setResume(response.data.resume);

      } catch (err) {

        if (err.code === "ERR_CANCELED") return;

        handleError(
          err,
          "Unable to load resume information."
        );

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    fetchResume();

    return () => controller.abort();

  }, [navigate, retry]);


  // Release preview URL

  useEffect(() => {

    return () => {

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

    };

  }, [previewUrl]);


  // Format file size

  const formatSize = (bytes) => {

    if (bytes >= 1024 * 1024) {

      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

    }

    return `${(bytes / 1024).toFixed(2)} KB`;

  };


  // Validate selected file

  const handleFileChange = (e) => {

    setError("");
    setSuccess("");
    setSelectedFile(null);

    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {

      setError("Only PDF files are allowed.");

      e.target.value = "";

      return;

    }

    if (file.size > 5 * 1024 * 1024) {

      setError("Resume size must not exceed 5 MB.");

      e.target.value = "";

      return;

    }

    if (file.size === 0) {

      setError("The selected file is empty.");

      e.target.value = "";

      return;

    }

    setSelectedFile(file);

  };


  // Clear selected file

  const clearSelection = () => {

    setSelectedFile(null);

    if (fileInput.current) {
      fileInput.current.value = "";
    }

  };


  // Upload or replace resume

  const handleUpload = async () => {

    if (!selectedFile || busy) return;

    if (
      resume?.uploaded &&
      !window.confirm("Replace your existing resume?")
    ) {
      return;
    }

    setBusy("upload");
    setError("");
    setSuccess("");

    try {

      const formData = new FormData();

      formData.append("resume", selectedFile);

      const response = await api.post(
        "/user/resume",
        formData,
        {
          headers: {
            "Content-Type": undefined
          }
        }
      );

      setResume(response.data.resume);

      setSuccess(response.data.message);

      setPreviewUrl("");
      setExtractedText(null);

      clearSelection();

    } catch (err) {

      handleError(err, "Resume upload failed.");

    } finally {

      setBusy("");

    }

  };


  // Preview resume

  const handlePreview = async () => {

    setBusy("preview");
    setError("");

    try {

      const response = await api.get(
        "/user/resume/view",
        {
          responseType: "blob"
        }
      );

      const url = URL.createObjectURL(response.data);

      setPreviewUrl(url);

    } catch (err) {

      handleError(err, "Unable to preview resume.");

    } finally {

      setBusy("");

    }

  };


  // Download resume

  const handleDownload = async () => {

    setBusy("download");
    setError("");

    try {

      const response = await api.get(
        "/user/resume/download",
        {
          responseType: "blob"
        }
      );

      const url = URL.createObjectURL(response.data);

      const link = document.createElement("a");

      link.href = url;
      link.download = "Resume.pdf";

      document.body.appendChild(link);

      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      setSuccess("Resume download started.");

    } catch (err) {

      handleError(err, "Unable to download resume.");

    } finally {

      setBusy("");

    }

  };


  // Delete resume

  const handleDelete = async () => {

    if (!window.confirm(
      "Are you sure you want to delete your resume?"
    )) {
      return;
    }

    setBusy("delete");
    setError("");
    setSuccess("");

    try {

      const response = await api.delete(
        "/user/resume"
      );

      setResume(response.data.resume);

      setSuccess(response.data.message);

      setPreviewUrl("");
      setExtractedText(null);

      clearSelection();

    } catch (err) {

      handleError(err, "Unable to delete resume.");

    } finally {

      setBusy("");

    }

  };


  // Extract text from PDF

  const handleExtract = async () => {

    setBusy("extract");
    setError("");
    setSuccess("");
    setExtractedText(null);

    try {

      const response = await api.get(
        "/user/resume/extract"
      );

      setExtractedText(response.data);

      setSuccess(response.data.message);

    } catch (err) {

      handleError(err, "Unable to extract resume text.");

    } finally {

      setBusy("");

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
          Loading resume information...
        </p>

      </div>

    );

  }


  if (!resume) {

    return (

      <div className="bg-white rounded-2xl p-10 text-center">

        <AlertCircle
          size={40}
          className="text-red-500 mx-auto mb-4"
        />

        <p role="alert" className="text-red-600">

          {error || "Resume information unavailable."}

        </p>

        <button
          onClick={() => setRetry(value => value + 1)}
          className="mt-5 bg-blue-600 text-white rounded-xl px-6 py-3"
        >
          Try Again
        </button>

      </div>

    );

  }


  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            Resume Management
          </h1>

          <p className="text-slate-500 mt-1">
            Upload, manage and prepare your professional resume
          </p>

        </div>

        <button
          disabled={!!busy}
          onClick={() => setRetry(value => value + 1)}
          className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm disabled:opacity-50"
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>


      {/* Banner */}

      <section className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700 text-white rounded-3xl p-7 md:p-9">

        <div className="flex flex-wrap items-center gap-6">

          <div className="bg-white/15 rounded-2xl p-5">

            <FileText size={45} />

          </div>

          <div className="flex-1 min-w-[180px]">

            <h2 className="text-3xl font-bold">
              Showcase Your Talent
            </h2>

            <p className="text-blue-100 mt-3 leading-relaxed">

              Upload your resume to prepare for AI-powered
              career recommendations and skill analysis.

            </p>

          </div>

        </div>

      </section>


      {/* Messages */}

      {success && (

        <div
          role="status"
          className="bg-green-50 border border-green-200 text-green-800 rounded-xl p-4 flex items-center gap-3"
        >

          <CheckCircle2 size={22} className="shrink-0" />

          {success}

        </div>

      )}

      {error && (

        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-center gap-3"
        >

          <AlertCircle size={22} className="shrink-0" />

          {error}

        </div>

      )}


      {/* Resume Status */}

      <section className="grid md:grid-cols-3 gap-5">

        <div className="bg-white rounded-2xl border border-slate-200 p-6">

          <FileCheck size={28} className="text-green-600 mb-4" />

          <p className="text-sm text-slate-500">
            Resume Status
          </p>

          <h3 className="text-xl font-bold mt-2">

            {resume.uploaded ? "Uploaded" : "Not Uploaded"}

          </h3>

        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">

          <FileText size={28} className="text-blue-600 mb-4" />

          <p className="text-sm text-slate-500">
            File Size
          </p>

          <h3 className="text-xl font-bold mt-2">

            {resume.uploaded
              ? formatSize(resume.file_size)
              : "—"}

          </h3>

        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">

          <FileText size={28} className="text-purple-600 mb-4" />

          <p className="text-sm text-slate-500">
            Total Pages
          </p>

          <h3 className="text-xl font-bold mt-2">

            {resume.uploaded
              ? resume.page_count ?? "Unavailable"
              : "—"}

          </h3>

        </div>

      </section>


      {/* Upload Resume */}

      <section className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8">

        <h3 className="text-xl font-bold text-slate-900">

          {resume.uploaded
            ? "Replace Resume"
            : "Upload Resume"}

        </h3>

        <p className="text-sm text-slate-500 mt-2 mb-6">
          Select a PDF file from your device.
        </p>

        <div className="border-2 border-dashed border-blue-200 bg-blue-50/50 rounded-2xl p-8 text-center">

          <UploadCloud
            size={55}
            className="text-blue-600 mx-auto mb-4"
          />

          <h4 className="text-lg font-semibold text-slate-800">
            Choose Your Resume
          </h4>

          <p className="text-sm text-slate-500 mt-2">
            PDF only · Maximum 5 MB · Up to 20 pages
          </p>

          <input
            ref={fileInput}
            type="file"
            accept=".pdf,application/pdf"
            aria-label="Select PDF resume"
            onChange={handleFileChange}
            disabled={!!busy}
            className="sr-only"
            tabIndex={-1}
          />

          <button
            type="button"
            disabled={!!busy}
            onClick={() => fileInput.current?.click()}
            className="mt-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3 font-medium disabled:opacity-50"
          >

            Browse Files

          </button>

        </div>

        {selectedFile && (

          <div className="mt-5 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-4">

            <FileText size={30} className="text-red-600" />

            <div className="flex-1 min-w-[120px]">

              <p className="font-semibold break-all">

                {selectedFile.name}

              </p>

              <p className="text-sm text-slate-500">

                {formatSize(selectedFile.size)}

              </p>

            </div>

            <button
              disabled={!!busy}
              onClick={clearSelection}
              aria-label="Remove selected file"
              className="p-2 text-slate-500 hover:text-red-600"
            >

              <X size={22} />

            </button>

          </div>

        )}

        <button
          onClick={handleUpload}
          disabled={!selectedFile || !!busy}
          className="mt-6 flex justify-center items-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3.5 font-semibold disabled:opacity-50"
        >

          {busy === "upload"
            ? <LoaderCircle size={20} className="animate-spin" />
            : <UploadCloud size={20} />
          }

          {busy === "upload"
            ? "Uploading..."
            : resume.uploaded
              ? "Replace Resume"
              : "Upload Resume"
          }

        </button>

      </section>


      {/* Existing Resume */}

      {resume.uploaded && (

        <section className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8">

          <h3 className="text-xl font-bold text-slate-900">
            Your Current Resume
          </h3>

          <div className="mt-6 flex flex-wrap items-center gap-5 bg-slate-50 rounded-xl p-5">

            <div className="bg-red-100 text-red-600 p-4 rounded-xl">

              <FileText size={32} />

            </div>

            <div className="flex-1">

              <p className="font-bold text-slate-900">
                {resume.filename}
              </p>

              <p className="text-sm text-slate-500 mt-1">

                PDF Document · {formatSize(resume.file_size)}

              </p>

              <p className="text-green-700 text-sm mt-2 flex items-center gap-2">

                <CheckCircle2 size={16} />

                Resume available

              </p>

            </div>

          </div>

          <div className="grid sm:grid-cols-3 gap-4 mt-6">

            <button
              disabled={!!busy}
              onClick={handlePreview}
              className="flex items-center justify-center gap-2 bg-blue-50 text-blue-700 rounded-xl px-4 py-3 hover:bg-blue-100 disabled:opacity-50"
            >

              <Eye size={20} />

              Preview

            </button>

            <button
              disabled={!!busy}
              onClick={handleDownload}
              className="flex items-center justify-center gap-2 bg-green-50 text-green-700 rounded-xl px-4 py-3 hover:bg-green-100 disabled:opacity-50"
            >

              <Download size={20} />

              Download

            </button>

            <button
              disabled={!!busy}
              onClick={handleDelete}
              className="flex items-center justify-center gap-2 bg-red-50 text-red-700 rounded-xl px-4 py-3 hover:bg-red-100 disabled:opacity-50"
            >

              <Trash2 size={20} />

              Delete

            </button>

          </div>

          {busy && busy !== "upload" && (

            <p role="status" className="text-sm text-slate-500 mt-4">
              Processing your request...
            </p>

          )}

        </section>

      )}


      {/* PDF Preview */}

      {previewUrl && (

        <section className="bg-white rounded-2xl border border-slate-200 p-5">

          <div className="flex justify-between items-center mb-5">

            <h3 className="text-xl font-bold">
              Resume Preview
            </h3>

            <button
              onClick={() => setPreviewUrl("")}
              aria-label="Close resume preview"
              className="p-2 rounded-lg hover:bg-slate-100"
            >

              <X size={24} />

            </button>

          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center">

  <FileText
    size={48}
    className="mx-auto text-blue-600 mb-4"
  />

  <h3 className="text-lg font-semibold mb-3">
    Resume Preview Ready
  </h3>

  <a
    href={previewUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3"
  >
    <Eye size={20} />
    Open PDF Preview
  </a>

</div>

          <p className="text-sm text-slate-500 mt-3">
            If your browser cannot display the PDF preview,
            use the Download button.
          </p>

        </section>

      )}


      {/* Resume Text Extraction */}

      <section className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8">

        <div className="flex items-center gap-4">

          <div className="bg-purple-100 text-purple-700 rounded-xl p-4">

            <Sparkles size={28} />

          </div>

          <div>

            <h3 className="text-xl font-bold">
              Resume Analysis Preparation
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              Extract resume text for upcoming AI analysis
            </p>

          </div>

        </div>

        <div className="bg-purple-50 rounded-xl p-4 mt-6 text-sm text-purple-800">

          This feature checks whether your resume contains
          readable text. AI skill extraction and personalized
          recommendations will be added in the upcoming module.

        </div>

        <button
          disabled={!resume.uploaded || !!busy}
          onClick={handleExtract}
          className="mt-6 flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl px-6 py-3 font-medium disabled:opacity-50"
        >

          {busy === "extract"
            ? <LoaderCircle size={20} className="animate-spin" />
            : <Sparkles size={20} />
          }

          {busy === "extract"
            ? "Extracting Text..."
            : "Extract Resume Text"}

        </button>

        {extractedText && (

          <div className="mt-6 space-y-5">

            <div className="grid grid-cols-2 gap-4">

              <div className="bg-slate-50 rounded-xl p-4">

                <p className="text-sm text-slate-500">
                  Words Detected
                </p>

                <p className="text-2xl font-bold mt-2">
                  {extractedText.word_count}
                </p>

              </div>

              <div className="bg-slate-50 rounded-xl p-4">

                <p className="text-sm text-slate-500">
                  Pages Processed
                </p>

                <p className="text-2xl font-bold mt-2">
                  {extractedText.page_count}
                </p>

              </div>

            </div>

            <div>

              <div className="flex justify-between items-center mb-3">

                <h4 className="font-semibold">
                  Extracted Resume Text
                </h4>

                <button
                  onClick={() => setExtractedText(null)}
                  aria-label="Close extracted text"
                  className="text-slate-500"
                >

                  <X size={20} />

                </button>

              </div>

              <pre
                tabIndex={0}
                className="bg-slate-50 border border-slate-200 rounded-xl p-5 max-h-96 overflow-auto whitespace-pre-wrap break-words text-sm text-slate-700"
              >

                {extractedText.text}

              </pre>

              {extractedText.truncated && (

                <p className="text-sm text-orange-700 mt-2">
                  Text preview has been limited to 50,000 characters.
                </p>

              )}

            </div>

          </div>

        )}

      </section>


      {/* Privacy Information */}

      <section className="bg-blue-50 border border-blue-100 rounded-2xl p-6">

        <div className="flex items-start gap-4">

          <ShieldCheck
            size={30}
            className="text-blue-700 shrink-0"
          />

          <div>

            <h3 className="font-bold text-blue-900">
              Resume Privacy
            </h3>

            <p className="text-sm text-blue-800 mt-2 leading-relaxed">

              Your resume is stored in a private directory
              and can be accessed through your authenticated
              job seeker account. It is not publicly available.

            </p>

          </div>

        </div>

      </section>


      {/* Resume Guidelines */}

      <section className="bg-white rounded-2xl border border-slate-200 p-6">

        <div className="flex items-center gap-3 mb-4">

          <Info size={24} className="text-blue-600" />

          <h3 className="font-bold text-lg">
            Resume Guidelines
          </h3>

        </div>

        <ul className="space-y-3 text-sm text-slate-600 list-disc pl-5">

          <li>Upload a clear, text-based PDF resume.</li>

          <li>Include relevant technical and professional skills.</li>

          <li>Keep your education and experience updated.</li>

          <li>Avoid including unnecessary sensitive personal information.</li>

          <li>Disability disclosure is entirely voluntary.</li>

        </ul>

      </section>

    </div>

  );

}
