import { supabase } from "../services/supabase";
import { useNavigate } from "react-router-dom";


function Dashboard() {
  const navigate = useNavigate();

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
    } else {
      navigate("/");
    }
  }

  return (
    <div className="dashboard-page">
      {/* Hero Section */}
      <div className="hero-banner">
        <h2>Welcome to PlacementAI 🚀</h2>
        <p>
          Your AI-powered placement preparation assistant to crack interviews,
          improve resumes and track progress.
        </p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>5</h3>
          <p>AI Features</p>
        </div>

        <div className="stat-card">
          <h3>100+</h3>
          <p>Interview Questions</p>
        </div>

        <div className="stat-card">
          <h3>24/7</h3>
          <p>Availability</p>
        </div>

        <div className="stat-card">
          <h3>∞</h3>
          <p>Growth Potential</p>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="dashboard-grid">
        <div
          className="feature-card"
          onClick={() => navigate("/resume")}
        >
          <h3>📄 Resume Analyzer</h3>
          <p>Analyze resume and get ATS score using AI</p>
        </div>

        <div
          className="feature-card"
          onClick={() => navigate("/interview")}
        >
          <h3>🤖 Interview Bot</h3>
          <p>Practice AI-powered mock interviews</p>
        </div>

        <div
          className="feature-card"
          onClick={() => navigate("/skills")}
        >
          <h3>📊 Skill Gap Analyzer</h3>
          <p>Discover missing skills and roadmap</p>
        </div>

        <div
          className="feature-card"
          onClick={() => navigate("/analytics")}
        >
          <h3>📈 Analytics</h3>
          <p>Track your performance with charts</p>
        </div>

        <div
          className="feature-card"
          onClick={() => navigate("/reports")}
        >
          <h3>📑 Reports</h3>
          <p>View and manage saved reports</p>
        </div>
      </div>

      <button className="logout-btn" onClick={logout}>
        Logout
      </button>
    </div>
  );
}

export default Dashboard;