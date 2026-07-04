import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";
import { askGroq, extractTextFromPDF } from "../services/ai";
import { sendReportEmail } from "../services/email";

function ResumeAnalyzer() {
  const navigate = useNavigate();

  const [resume, setResume] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [pdfFile, setPdfFile] = useState(null);

  function extractATSScore(text) {
    const match = text.match(/ATS Score:\s*(\d+)/i);
    return match ? Number(match[1]) : 0;
  }

  async function analyzeResumeText(resumeText) {
    const prompt = `
Analyze this resume for software placements.

Return EXACTLY in this format:

ATS Score: X/100

Strengths:
- point 1
- point 2

Weaknesses:
- point 1
- point 2

Suggestions:
- point 1
- point 2

Resume:
${resumeText}
    `;

    const aiResult = await askGroq(prompt);
    setResult(aiResult);

    const score = extractATSScore(aiResult);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from("resume_reports").insert([
      {
        user_email: user?.email || "unknown",
        resume_text: resumeText,
        score,
        feedback: aiResult,
      },
    ]);
  }

  async function analyzeResume() {
    if (!resume.trim()) {
      alert("Please paste resume first");
      return;
    }

    setLoading(true);

    try {
      await analyzeResumeText(resume);
    } catch (error) {
      console.error(error);
      alert(error.message);
    }

    setLoading(false);
  }

  async function uploadPdfResume() {
    if (!pdfFile) {
      alert("Please select PDF");
      return;
    }

    setLoading(true);

    try {
      const extractedText = await extractTextFromPDF(pdfFile);

      if (!extractedText.trim()) {
        throw new Error("Could not extract text from PDF");
      }

      setResume(extractedText);
      await analyzeResumeText(extractedText);
    } catch (error) {
      console.error(error);
      alert(error.message);
    }

    setLoading(false);
  }

  async function emailReport() {
    if (!result) {
      alert("Generate report first");
      return;
    }

    setEmailLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      await sendReportEmail(
        user.email,
        "PlacementAI Resume Report",
        result
      );

      alert("Report emailed successfully!");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }

    setEmailLoading(false);
  }

  return (
    <div className="resume-page">
      <button onClick={() => navigate("/dashboard")}>
        ← Back
      </button>

      <div className="resume-header">
        <h1>📄 AI Resume Analyzer</h1>
        <p>
          Upload your resume or paste text to get ATS score and AI suggestions.
        </p>
      </div>

      <div className="resume-grid">
        <div className="resume-input-card">
          <h3>Resume Input</h3>

          <textarea
            rows="16"
            value={resume}
            placeholder="Paste your resume text here..."
            onChange={(e) => setResume(e.target.value)}
          />

          <button onClick={analyzeResume} disabled={loading}>
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="upload-box">
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setPdfFile(e.target.files[0])}
            />

            <button onClick={uploadPdfResume} disabled={loading}>
              {loading ? "Reading PDF..." : "Upload PDF"}
            </button>
          </div>
        </div>

        <div className="resume-report-card">
          {!result ? (
            <div className="empty-report">
              <div>
                <h3>AI Report</h3>
                <p>Your analysis will appear here...</p>
              </div>
            </div>
          ) : (
            <>
              <h3>AI Report</h3>
              <pre>{result}</pre>

              <button
                onClick={emailReport}
                disabled={emailLoading}
                style={{ marginTop: "20px" }}
              >
                {emailLoading ? "Sending..." : "📧 Email Report"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResumeAnalyzer;