import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [data, setData] = useState({
    findings: [],
    repositories: [],
    scans: [],
    suggestions: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [findingsRes, reposRes, scansRes, suggestionsRes] =
        await Promise.all([
          fetch("http://localhost:3000/api/findings"),
          fetch("http://localhost:3000/api/repositories"),
          fetch("http://localhost:3000/api/scans"),
          fetch("http://localhost:3000/api/suggestions"),
        ]);

      const findings = await findingsRes.json();
      const repositories = await reposRes.json();
      const scans = await scansRes.json();
      const suggestions = await suggestionsRes.json();

      setData({ findings, repositories, scans, suggestions });
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "Critical":
        return "#dc2626";
      case "High":
        return "#ea580c";
      case "Medium":
        return "#d97706";
      case "Low":
        return "#65a30d";
      case "Info":
        return "#0284c7";
      default:
        return "#6b7280";
    }
  };

  const getSeverityCount = (severity) => {
    return data.findings.filter((f) => f.severity === severity).length;
  };

  const renderDashboard = () => (
    <div className="dashboard">
      <h2>Security Dashboard</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Repositories</h3>
          <div className="stat-number">{data.repositories.length}</div>
        </div>
        <div className="stat-card">
          <h3>Total Scans</h3>
          <div className="stat-number">{data.scans.length}</div>
        </div>
        <div className="stat-card">
          <h3>Total Findings</h3>
          <div className="stat-number">{data.findings.length}</div>
        </div>
        <div className="stat-card">
          <h3>Pending Suggestions</h3>
          <div className="stat-number">
            {data.suggestions.filter((s) => s.status === "Pending").length}
          </div>
        </div>
      </div>

      <div className="severity-breakdown">
        <h3>Findings by Severity</h3>
        <div className="severity-grid">
          {["Critical", "High", "Medium", "Low", "Info"].map((severity) => (
            <div key={severity} className="severity-item">
              <div
                className="severity-dot"
                style={{ backgroundColor: getSeverityColor(severity) }}
              ></div>
              <span>
                {severity}: {getSeverityCount(severity)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderFindings = () => (
    <div className="findings">
      <h2>Security Findings</h2>
      <div className="findings-list">
        {data.findings.map((finding) => (
          <div key={finding.id} className="finding-card">
            <div className="finding-header">
              <span
                className="severity-badge"
                style={{ backgroundColor: getSeverityColor(finding.severity) }}
              >
                {finding.severity}
              </span>
              <span className="rule-id">{finding.ruleId}</span>
            </div>
            <div className="finding-content">
              <h4>{finding.message}</h4>
              <p>
                <strong>File:</strong> {finding.filePath}
              </p>
              <p>
                <strong>Lines:</strong> {finding.lineStart}-{finding.lineEnd}
              </p>
              {finding.cwe && (
                <p>
                  <strong>CWE:</strong> {finding.cwe}
                </p>
              )}
              <p>
                <strong>Repository:</strong> {finding.scan.repo.name}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderRepositories = () => (
    <div className="repositories">
      <h2>Repositories</h2>
      <div className="repo-list">
        {data.repositories.map((repo) => (
          <div key={repo.id} className="repo-card">
            <h3>{repo.name}</h3>
            <p>
              <strong>Default Branch:</strong> {repo.defaultBranch}
            </p>
            <p>
              <strong>Visibility:</strong> {repo.visibility}
            </p>
            <p>
              <strong>Organization:</strong> {repo.installation.org}
            </p>
            <p>
              <strong>Scans:</strong> {repo.scans.length}
            </p>
            <p>
              <strong>Total Findings:</strong>{" "}
              {repo.scans.reduce(
                (total, scan) => total + scan.findings.length,
                0
              )}
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSuggestions = () => (
    <div className="suggestions">
      <h2>Fix Suggestions</h2>
      <div className="suggestions-list">
        {data.suggestions.map((suggestion) => (
          <div key={suggestion.id} className="suggestion-card">
            <div className="suggestion-header">
              <span
                className={`status-badge ${suggestion.status.toLowerCase()}`}
              >
                {suggestion.status}
              </span>
              <span className="autofix-badge">
                {suggestion.autofixAvailable ? "🤖 Auto-fix" : "🔧 Manual"}
              </span>
            </div>
            <div className="suggestion-content">
              <h4>Fix for: {suggestion.finding.message}</h4>
              <p>
                <strong>File:</strong> {suggestion.finding.filePath}
              </p>
              <p>
                <strong>Repository:</strong> {suggestion.finding.scan.repo.name}
              </p>
              <details>
                <summary>View patch diff</summary>
                <pre className="patch-diff">{suggestion.patchDiff}</pre>
              </details>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading SecureCode...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🛡️ SecureCode</h1>
        <p>Security Vulnerability Management Platform</p>
      </header>

      <nav className="app-nav">
        <button
          className={activeTab === "dashboard" ? "active" : ""}
          onClick={() => setActiveTab("dashboard")}
        >
          Dashboard
        </button>
        <button
          className={activeTab === "findings" ? "active" : ""}
          onClick={() => setActiveTab("findings")}
        >
          Findings ({data.findings.length})
        </button>
        <button
          className={activeTab === "repositories" ? "active" : ""}
          onClick={() => setActiveTab("repositories")}
        >
          Repositories ({data.repositories.length})
        </button>
        <button
          className={activeTab === "suggestions" ? "active" : ""}
          onClick={() => setActiveTab("suggestions")}
        >
          Suggestions (
          {data.suggestions.filter((s) => s.status === "Pending").length})
        </button>
      </nav>

      <main className="app-main">
        {activeTab === "dashboard" && renderDashboard()}
        {activeTab === "findings" && renderFindings()}
        {activeTab === "repositories" && renderRepositories()}
        {activeTab === "suggestions" && renderSuggestions()}
      </main>
    </div>
  );
}

export default App;
