
import React, { useState } from "react";
import { Search, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import api from "../services/api";
export default function SEOAnalysis() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  
async function analyzeSEO() {
  if (!url.trim()) {
    alert("Please enter your website URL");
    return;
  }

  setLoading(true);
  setResult(null);

  try {
    const response = await api.post("/seo/analyze", {
      url: url.trim(),
    });

    const data = response.data;

    if (!data.success) {
      throw new Error(data.message || "SEO analysis failed");
    }

    setResult({
      website: data.website,
      title: data.title,
      description: data.description,
      score: data.score,
      checks: data.checks,
      headings: data.headings,
      images: data.images,
      recommendations: data.recommendations,
      keywordAnalysis: data.keywordAnalysis,
    });

  } catch (error) {
    console.error("SEO analysis error:", error);

    alert(
      error.response?.data?.message ||
      error.message ||
      "Unable to analyze website. Please try again."
    );
  } finally {
    setLoading(false);
  }
}


  return (
    <div className="seo-module">

      <div className="dashboard-heading">
        <div>
          <h1>SEO Analysis</h1>
          <p>Analyze your website's basic SEO health.</p>
        </div>
      </div>

      <div className="dark-panel seo-input-panel">
        <h2>Website SEO Checker</h2>
        <p>Enter your website URL to check basic SEO elements.</p>

        <div className="seo-search-row">
          <input
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://example.com"
          />

          <button
            className="orange-button"
            onClick={analyzeSEO}
            disabled={loading}
          >
            <Search size={18} />
            {loading ? "Analyzing..." : "Analyze Website"}
          </button>
        </div>
      </div>

      {result && (
        <>
          <div className="dark-panel seo-score-panel">
            <div>
              <p>SEO Health Score</p>
              <h2>{result.score}/100</h2>
              <p>{result.website}</p>
            </div>

            <div
              className="seo-score-circle"
              style={{
                background: `conic-gradient(#ff7417 ${result.score * 3.6}deg, #303647 0deg)`
              }}
            >
              <div>{result.score}%</div>
            </div>
          </div>

          <div className="dark-panel seo-results">
            <h2>SEO Checklist</h2>

            {result.checks.map((check, index) => (
              <div className="seo-check" key={index}>
                {check.passed
                  ? <CheckCircle color="#35d98c" />
                  : <AlertTriangle color="#ff7417" />}

                <div>
                  <strong>{check.name}</strong>
                  <p>{check.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="dark-panel seo-results">
            <h2>SEO Recommendations</h2>

            {result.checks.filter(check => !check.passed).length === 0 ? (
              <p>Great! All basic SEO checks passed.</p>
            ) : (
              result.checks.filter(check => !check.passed).map((check, index) => (
                <div className="seo-check" key={index}>
                  <XCircle color="#ff5365" />

                  <div>
                    <strong>Improve {check.name}</strong>
                    <p>{check.detail}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

    </div>
  );
}
