import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";
import { askGroq } from "../services/ai";
import { sendReportEmail } from "../services/email";

function SkillGap() {
const navigate = useNavigate();

const [role, setRole] = useState("");
const [skills, setSkills] = useState("");
const [result, setResult] = useState("");
const [loading, setLoading] = useState(false);

function extractReadinessScore(text) {
const match = text.match(/Readiness Score:\s*(\d+)/i);
return match ? Number(match[1]) : 0;
}

async function analyzeSkills() {
if (!role.trim() || !skills.trim()) {
alert("Please enter role and skills");
return;
}

setLoading(true);

try {
  const prompt = `

You are an expert placement mentor.

Target Role:
${role}

Current Skills:
${skills}

Analyze and return EXACTLY in this format:

Readiness Score: X/100

Missing Skills:

skill 1
skill 2
skill 3

Roadmap:

Step one
Step two

Step three
`;

const aiResult = await askGroq(prompt);
setResult(aiResult);

const score = extractReadinessScore(aiResult);

const {
data: { user },
} = await supabase.auth.getUser();

await supabase.from("skill_reports").insert([
{
user_email: user?.email || "unknown",
user_skills: skills,
missing_skills: aiResult,
score,
},
]);

if (user?.email) {
await sendReportEmail(
user.email,
"Skill Gap Report",
`
Target Role:
${role}

Current Skills:
${skills}

AI Report:
${aiResult}
`
);
}
} catch (error) {
console.error(error);
alert(error.message);
}

setLoading(false);

}

return (
<div className="skill-page">
<button onClick={() => navigate("/dashboard")}>← Back</button>

  <div className="skill-header">
    <h1>📊 Skill Gap Analyzer</h1>
    <p>
      Compare your current skills with industry requirements and build a roadmap.
    </p>
  </div>

  <div className="skill-grid">
    <div className="skill-input-card">
      <h3>Input Details</h3>

      <input
        type="text"
        placeholder="Target Role (e.g. Full Stack Developer)"
        value={role}
        onChange={(e) => setRole(e.target.value)}
      />

      <textarea
        rows="12"
        value={skills}
        onChange={(e) => setSkills(e.target.value)}
        placeholder="Enter your current skills..."
      />

      <button onClick={analyzeSkills} disabled={loading}>
        {loading ? "Analyzing..." : "Analyze Skills"}
      </button>
    </div>

    <div className="skill-report-card">
      {!result ? (
        <div className="empty-skill-report">
          <div>
            <h3>AI Report</h3>
            <p>Your skill analysis will appear here...</p>
          </div>
        </div>
      ) : (
        <>
          <h3>AI Report</h3>
          <pre>{result}</pre>
        </>
      )}
    </div>
  </div>
</div>

);
}

export default SkillGap;