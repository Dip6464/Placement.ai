import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { useNavigate } from "react-router-dom";
import { sendReportEmail } from "../services/email";

function Reports() {
const navigate = useNavigate();

const [resumeReports, setResumeReports] = useState([]);
const [interviewReports, setInterviewReports] = useState([]);
const [skillReports, setSkillReports] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
fetchReports();
}, []);

async function fetchReports() {
setLoading(true);

try {
  const { data: resumes } = await supabase
    .from("resume_reports")
    .select("*")
    .order("created_at", { ascending: false });

  const { data: interviews } = await supabase
    .from("interview_reports")
    .select("*")
    .order("created_at", { ascending: false });

  const { data: skills } = await supabase
    .from("skill_reports")
    .select("*")
    .order("created_at", { ascending: false });

  setResumeReports(resumes || []);
  setInterviewReports(interviews || []);
  setSkillReports(skills || []);
} catch (error) {
  console.error(error);
  alert("Failed to fetch reports");
}

setLoading(false);

}

async function deleteReport(table, id) {
const confirmed = window.confirm("Delete this report?");
if (!confirmed) return;

const { error } = await supabase.from(table).delete().eq("id", id);

if (error) {
  alert(error.message);
  return;
}

fetchReports();

}

async function emailReport(title, content) {
try {
const {
data: { user },
} = await supabase.auth.getUser();

  if (!user?.email) {
    alert("No email found");
    return;
  }

  await sendReportEmail(user.email, title, content);
  alert("Report emailed successfully!");
} catch (error) {
  console.error(error);
  alert(error.message);
}

}

if (loading) return <h2>Loading Reports...</h2>;

return (
<div className="reports-page">
<button className="back-btn" onClick={() => navigate("/dashboard")}>
← Back
</button>

  <div className="reports-header">
    <h1>📁 Reports History</h1>
    <p>View, manage and delete all your AI generated reports.</p>
  </div>

  <div className="reports-stats">
    <div className="reports-stat-card">
      <h2>{resumeReports.length}</h2>
      <p>Resume Reports</p>
    </div>

    <div className="reports-stat-card">
      <h2>{interviewReports.length}</h2>
      <p>Interview Reports</p>
    </div>

    <div className="reports-stat-card">
      <h2>{skillReports.length}</h2>
      <p>Skill Reports</p>
    </div>
  </div>

{/* Resume Reports */}
<div className="reports-section">
  <h2>📄 Resume Reports</h2>

  {resumeReports.length === 0 ? (
    <p>No Resume Reports Found</p>
  ) : (
    resumeReports.map((report) => (
      <div key={report.id} className="report-card">
        <div className="report-content">
          <h4>Resume Feedback</h4>
          <div className="report-scroll">
            <pre>{report.feedback}</pre>
          </div>
        </div>

        <div className="report-actions">
          <button
            className="email-btn"
            onClick={() =>
              emailReport("Resume Report", report.feedback)
            }
          >
            Email
          </button>

          <button
            className="delete-btn"
            onClick={() =>
              deleteReport("resume_reports", report.id)
            }
          >
            Delete
          </button>
        </div>
      </div>
    ))
  )}
</div>

{/* Interview Reports */}
<div className="reports-section">
  <h2>🎤 Interview Reports</h2>

  {interviewReports.length === 0 ? (
    <p>No Interview Reports Found</p>
  ) : (
    interviewReports.map((report) => (
      <div key={report.id} className="report-card">
        <div className="report-content">
          <h4>{report.question}</h4>
          <p>Score: {report.score}/10</p>
        </div>

        <div className="report-actions">
          <button
            className="email-btn"
            onClick={() =>
              emailReport(
                "Interview Report",
                `Question: ${report.question}
Score: ${report.score}/10`
              )
            }
          >
            Email
          </button>

          <button
            className="delete-btn"
            onClick={() =>
              deleteReport("interview_reports", report.id)
            }
          >
            Delete
          </button>
        </div>
      </div>
    ))
  )}
</div>

{/* Skill Reports */}
<div className="reports-section">
  <h2>📊 Skill Reports</h2>

  {skillReports.length === 0 ? (
    <p>No Skill Reports Found</p>
  ) : (
    skillReports.map((report) => (
      <div key={report.id} className="report-card">
        <div className="report-content">
          <h4>Your Skills</h4>
          <p>{report.user_skills}</p>

          <div className="report-scroll">
            <pre>{report.missing_skills}</pre>
          </div>
        </div>

        <div className="report-actions">
          <button
            className="email-btn"
            onClick={() =>
              emailReport(
                "Skill Gap Report",
                `Skills:
${report.user_skills}

Report:
${report.missing_skills}`
              )
            }
          >
            Email
          </button>

          <button
            className="delete-btn"
            onClick={() =>
              deleteReport("skill_reports", report.id)
            }
          >
            Delete
          </button>
        </div>
      </div>
    ))
  )}
</div>
</div>

);
}

export default Reports;