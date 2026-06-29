import { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { ShieldAlert, ShieldCheck, Search, Clock, AlertTriangle } from "lucide-react";

const BACKEND_URL = "http://localhost:8000";
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [checkType, setCheckType] = useState("text");
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("english");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showSplash) {
      fetchHistory();
    }
  }, [showSplash]);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/history?limit=10`);
      setHistory(response.data);
    } catch (error) {
      console.error("Error fetching history:", error);
    }
  };

  const handleCheck = async () => {
    if (!content.trim()) {
      alert("Please enter content to check");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post(`${API}/check-news`, {
        content: content.trim(),
        check_type: checkType,
        language: language
      });

      setResult(response.data);
      fetchHistory();
    } catch (error) {
      console.error("Error checking news:", error);
      alert(error.response?.data?.detail || "Failed to analyze content");
    } finally {
      setLoading(false);
    }
  };

  const getVerdictColor = (verdict) => {
    switch (verdict) {
      case "FAKE NEWS": return "verdict-fake";
      case "MISLEADING": return "verdict-misleading";
      case "UNVERIFIED": return "verdict-unverified";
      case "AUTHENTIC": return "verdict-authentic";
      default: return "verdict-default";
    }
  };

  if (showSplash) {
    return (
      <div className="splash-screen">
        <div className="splash-content">
          <div className="logo-container">
            <ShieldAlert className="logo-icon" size={80} />
          </div>
          <h1 className="splash-title">TruthScan</h1>
          <p className="splash-subtitle">AI-Powered Fake News Detector</p>
          <div className="loading-bar">
            <div className="loading-progress"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <ShieldCheck size={20} />
            <span>since 2025 by Awdhesh</span>
          </div>
          <h1 className="hero-title">Verify News in Seconds</h1>
          <p className="hero-description">
            Combat misinformation with AI-powered fact-checking.
            <br />
            Support for English, Hindi, and Hinglish.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="content-wrapper">
          {/* Check Card */}
          <div className="check-card">
            <div className="card-header">
              <h2 className="card-title">Check Your News</h2>
              <p className="card-description">Enter article text, URL, or headline to verify</p>
            </div>
            <div className="card-content">
              {/* Language Selector */}
              <div className="form-group">
                <label className="form-label">Language</label>
                <select 
                  value={language} 
                  onChange={(e) => setLanguage(e.target.value)}
                  className="select-field"
                >
                  <option value="english">English</option>
                  <option value="hindi">हिंदी (Hindi)</option>
                  <option value="hinglish">Hinglish</option>
                </select>
              </div>

              {/* Input Tabs */}
              <div className="tabs-container">
                <div className="tabs-list">
                  <button 
                    className={`tab-button ${checkType === "text" ? "active" : ""}`}
                    onClick={() => setCheckType("text")}
                  >
                    Article Text
                  </button>
                  <button 
                    className={`tab-button ${checkType === "url" ? "active" : ""}`}
                    onClick={() => setCheckType("url")}
                  >
                    URL
                  </button>
                  <button 
                    className={`tab-button ${checkType === "headline" ? "active" : ""}`}
                    onClick={() => setCheckType("headline")}
                  >
                    Headline
                  </button>
                </div>

                <div className="tab-content">
                  {checkType === "text" && (
                    <textarea
                      placeholder="Paste the full article text here..."
                      className="input-textarea"
                      rows={8}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                    />
                  )}

                  {checkType === "url" && (
                    <input
                      placeholder="https://example.com/article"
                      className="input-field"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                    />
                  )}

                  {checkType === "headline" && (
                    <input
                      placeholder="Enter news headline..."
                      className="input-field"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                    />
                  )}
                </div>
              </div>

              <button
                onClick={handleCheck}
                disabled={loading || !content.trim()}
                className="check-button"
              >
                {loading ? (
                  <>
                    <div className="spinner" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search size={20} />
                    Check News
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Result Card */}
          {result && (
            <div className={`result-card ${getVerdictColor(result.verdict)}`}>
              <div className="result-header">
                <div className="verdict-icon">
                  {result.verdict === "AUTHENTIC" ? (
                    <ShieldCheck size={40} />
                  ) : (
                    <ShieldAlert size={40} />
                  )}
                </div>
                <div>
                  <h2 className="verdict-title">{result.verdict}</h2>
                  <p className="confidence-score">
                    Confidence: {result.confidence_score.toFixed(1)}%
                  </p>
                </div>
              </div>
              <div className="result-body">
                <div>
                  <h4 className="section-title">Analysis</h4>
                  <p className="result-text">{result.explanation}</p>
                </div>

                {result.sources_checked && result.sources_checked.length > 0 && (
                  <div>
                    <h4 className="section-title">Key Indicators</h4>
                    <ul className="indicators-list">
                      {result.sources_checked.map((source, idx) => (
                        <li key={idx} className="indicator-item">
                          <AlertTriangle size={16} />
                          <span>{source}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* History Section */}
          {history.length > 0 && (
            <div className="history-card">
              <div className="card-header">
                <h2 className="card-title">
                  <Clock size={20} />
                  Recent Checks
                </h2>
              </div>
              <div className="history-list">
                {history.slice(0, 5).map((item, idx) => (
                  <div key={item.id || idx} className="history-item">
                    <p className="history-text">
                      {item.content.substring(0, 100)}
                      {item.content.length > 100 ? "..." : ""}
                    </p>
                    <span className={`history-verdict ${getVerdictColor(item.verdict)}`}>
                      {item.verdict}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;      