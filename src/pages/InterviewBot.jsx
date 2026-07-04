import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";
import { askGroq } from "../services/ai";
import { sendReportEmail } from "../services/email";

function InterviewBot() {
const navigate = useNavigate();

const questions = [
"What is React?",
"Explain JavaScript closures.",
"Difference between var, let and const?",
"What is DBMS?",
"Difference between SQL and NoSQL?",
];

const [currentQuestion, setCurrentQuestion] = useState(0);
const [answer, setAnswer] = useState("");
const [result, setResult] = useState("");
const [loading, setLoading] = useState(false);

useEffect(() => {
speakQuestion(questions[currentQuestion]);
}, [currentQuestion]);

function extractInterviewScore(text) {
const match = text.match(/Score:\s*(\d+)/i);
return match ? Number(match[1]) : 0;
}

async function submitAnswer() {
if (!answer.trim()) {
alert("Please enter answer");
return;
}

setLoading(true);

try {
  const prompt = `

You are a technical interviewer.

Question:
${questions[currentQuestion]}

Candidate Answer:
${answer}

Evaluate in EXACT format:

Score: X/10
Feedback: <short feedback>
Improvement: <how to improve>
`;

  const aiResult = await askGroq(prompt);
  setResult(aiResult);

  const score = extractInterviewScore(aiResult);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  await supabase.from("interview_reports").insert([
    {
      user_email: user?.email || "unknown",
      question: questions[currentQuestion],
      answer,
      score,
    },
  ]);

  if (user?.email) {
    await sendReportEmail(
      user.email,
      "Interview Report",
      `

Question:
${questions[currentQuestion]}

Your Answer:
${answer}

AI Feedback:
${aiResult}
`
);
}
} catch (error) {
console.error(error);
alert(error.message);
} finally {
setLoading(false);
}
}

function nextQuestion() {
setAnswer("");
setResult("");

if (currentQuestion < questions.length - 1) {
  setCurrentQuestion(currentQuestion + 1);
} else {
  alert("Interview Completed!");
  navigate("/dashboard");
}

}

function speakQuestion(text) {
if (!window.speechSynthesis) return;
window.speechSynthesis.cancel();
const utterance = new SpeechSynthesisUtterance(text);
utterance.lang = "en-US";
window.speechSynthesis.speak(utterance);
}

return (
<div className="interview-page">
<button onClick={() => navigate("/dashboard")}>← Back</button>

  <div className="interview-header">
    <h1>🤖 AI Interview Bot</h1>
    <p>Practice mock interviews with AI feedback</p>
  </div>

  <div className="progress-card">
    Question {currentQuestion + 1} / {questions.length}
  </div>

  <div className="question-main-card">
    <h2>{questions[currentQuestion]}</h2>

    <button
      className="speak-btn"
      onClick={() => speakQuestion(questions[currentQuestion])}
    >
      🔊 Speak Question
    </button>
  </div>

  <div className="answer-card">
    <h3>Your Answer</h3>

    <textarea
      rows="10"
      value={answer}
      onChange={(e) => setAnswer(e.target.value)}
      placeholder="Type your answer here..."
    />

    <button onClick={submitAnswer} disabled={loading}>
      {loading ? "Evaluating..." : "Submit Answer"}
    </button>
  </div>

  {result && (
    <div className="interview-report-card">
      <h3>AI Feedback</h3>
      <pre>{result}</pre>

      <button onClick={nextQuestion}>Next Question</button>
    </div>
  )}
</div>

);
}

export default InterviewBot;