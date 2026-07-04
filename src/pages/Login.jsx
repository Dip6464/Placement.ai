import { useState } from "react";
import { supabase } from "../services/supabase";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  async function signUp() {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Signup successful!");
    }
  }

  async function signIn() {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      navigate("/dashboard");
    }
  }

  return (
    <div className="login-page">
      {/* Left Side */}
      <div className="login-left">
        <h1>PlacementAI 🚀</h1>
        <h2>Crack Placements with AI</h2>

        <p>
          Prepare smarter with AI-powered tools designed for students:
          resume analysis, interview practice, analytics and skill gap detection.
        </p>

        <div className="feature-list">
          <div className="feature-item">📄 AI Resume Analyzer</div>
          <div className="feature-item">🤖 Mock Interviews</div>
          <div className="feature-item">📊 Analytics Dashboard</div>
          <div className="feature-item">🎯 Skill Gap Detection</div>
        </div>
      </div>

      {/* Right Side */}
      <div className="login-card">
       <h2>Welcome Back 👋</h2>
        <p>Login or create your account</p>

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="login-buttons">
          <button onClick={signUp}>Sign Up</button>
          <button onClick={signIn}>Login</button>
        </div>
      </div>
    </div>
  );
}

export default Login;