import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { useNavigate } from "react-router-dom";
import { FileText, Brain, TrendingUp, Trophy } from "lucide-react";
import { sendReportEmail } from "../services/email";
import {
ResponsiveContainer,
AreaChart,
Area,
CartesianGrid,
XAxis,
YAxis,
Tooltip,
} from "recharts";

function Analytics() {
const navigate = useNavigate();

const [resumeData, setResumeData] = useState([]);
const [interviewData, setInterviewData] = useState([]);
const [loading, setLoading] = useState(true);

const [stats, setStats] = useState({
totalResume: 0,
totalInterview: 0,
avgResume: 0,
bestResume: 0,
});

useEffect(() => {
fetchAnalytics();
}, []);

function extractResumeScore(feedback) {
if (!feedback) return 0;
const match = feedback.match(/ATS Score:\s*(\d+)/i);
return match ? Number(match[1]) : 0;
}

async function fetchAnalytics() {
const { data: resumes } = await supabase
.from("resume_reports")
.select("*")
.order("created_at");

const { data: interviews } = await supabase
  .from("interview_reports")
  .select("*")
  .order("created_at");

const resumeFormatted = (resumes || []).map((item, index) => ({
  name: `R${index + 1}`,
  score: item.score ?? extractResumeScore(item.feedback),
}));

const interviewFormatted = (interviews || []).map((item, index) => ({
  name: `Q${index + 1}`,
  score: item.score || 0,
}));

setResumeData(resumeFormatted);
setInterviewData(interviewFormatted);

const avgResume =
  resumeFormatted.length > 0
    ? (
        resumeFormatted.reduce((a, b) => a + b.score, 0) /
        resumeFormatted.length
      ).toFixed(1)
    : 0;

const bestResume =
  resumeFormatted.length > 0
    ? Math.max(...resumeFormatted.map((x) => x.score))
    : 0;

setStats({
  totalResume: resumeFormatted.length,
  totalInterview: interviewFormatted.length,
  avgResume,
  bestResume,
});

setLoading(false);

}

async function emailAnalytics() {
const {
data: { user },
} = await supabase.auth.getUser();

if (!user?.email) {
  alert("No email found");
  return;
}

await sendReportEmail(
  user.email,
  "Analytics Report",
  `

Analytics Summary

Total Resume Reports: ${stats.totalResume}
Total Interviews: ${stats.totalInterview}
Average Resume Score: ${stats.avgResume}
Best Resume Score: ${stats.bestResume}
`
);

alert("Analytics report emailed!");

}

if (loading) {
return <h2 style={{ color: "white" }}>Loading Analytics...</h2>;
}

return (
<div className="analytics-page">
<button className="back-btn" onClick={() => navigate("/dashboard")}>
← Back
</button>

  <div className="analytics-header">
    <h1>📊 Analytics Dashboard</h1>
    <p>Track your performance with AI-powered insights.</p>
  </div>

  <button className="analytics-email-btn" onClick={emailAnalytics}>
    Email Analytics Report
  </button>

  <div className="analytics-grid">
    <div className="analytics-card">
      <div className="card-icon">
        <FileText size={28} />
      </div>
      <h3>{stats.totalResume}</h3>
      <p>Total Resume Reports</p>
    </div>

    <div className="analytics-card">
      <div className="card-icon">
        <Brain size={28} />
      </div>
      <h3>{stats.totalInterview}</h3>
      <p>Total Interviews</p>
    </div>

    <div className="analytics-card">
      <div className="card-icon">
        <TrendingUp size={28} />
      </div>
      <h3>{stats.avgResume}</h3>
      <p>Average ATS Score</p>
    </div>

    <div className="analytics-card">
      <div className="card-icon">
        <Trophy size={28} />
      </div>
      <h3>{stats.bestResume}</h3>
      <p>Best Resume Score</p>
    </div>
  </div>

  <div className="chart-box">
    <h3>Resume Growth</h3>

    <ResponsiveContainer width="100%" height={380}>
      <AreaChart data={resumeData}>
        <defs>
          <linearGradient id="gradientResume" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
          </linearGradient>
        </defs>

        <CartesianGrid stroke="rgba(255,255,255,0.08)" />
        <XAxis dataKey="name" stroke="#94a3b8" />
        <YAxis domain={[0, 100]} stroke="#94a3b8" />
        <Tooltip
          contentStyle={{
            background: "#0f172a",
            border: "1px solid #334155",
            borderRadius: "12px",
            color: "white",
          }}
        />
        <Area
          type="monotone"
          dataKey="score"
          stroke="#22d3ee"
          strokeWidth={4}
          fill="url(#gradientResume)"
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>

  <div className="chart-box">
    <h3>Interview Performance</h3>

    <ResponsiveContainer width="100%" height={380}>
      <AreaChart data={interviewData}>
        <defs>
          <linearGradient id="gradientInterview" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
        </defs>

        <CartesianGrid stroke="rgba(255,255,255,0.08)" />
        <XAxis dataKey="name" stroke="#94a3b8" />
        <YAxis domain={[0, 10]} stroke="#94a3b8" />
        <Tooltip
          contentStyle={{
            background: "#0f172a",
            border: "1px solid #334155",
            borderRadius: "12px",
            color: "white",
          }}
        />
        <Area
          type="monotone"
          dataKey="score"
          stroke="#3b82f6"
          strokeWidth={4}
          fill="url(#gradientInterview)"
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
</div>

);
}

export default Analytics;