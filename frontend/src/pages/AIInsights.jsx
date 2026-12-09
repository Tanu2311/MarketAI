
import React, { useState } from "react";
import {
  Lightbulb,
  TrendingUp,
  Wallet,
  Target,
  AlertCircle,
  CheckCircle,
  Sparkles,
} from "lucide-react";
import "./AIInsights.css";

function AIInsights({ campaigns = [] }) {
  const [goal, setGoal] = useState("Increase engagement");
  const [generated, setGenerated] = useState(false);

  const totalCampaigns = campaigns.length;

  const activeCampaigns = campaigns.filter(
    c => c.status?.toLowerCase() === "active"
  );

  const pausedCampaigns = campaigns.filter(
    c => c.status?.toLowerCase() === "paused"
  );

  const totalBudget = campaigns.reduce(
    (sum, c) => sum + Number(c.budget || 0),
    0
  );

  const platformCounts = campaigns.reduce((result, c) => {
    const platform = c.platform || "Other";
    result[platform] = (result[platform] || 0) + 1;
    return result;
  }, {});

  const bestPlatform = Object.entries(platformCounts).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const recommendations = {
    "Increase engagement": [
      "Publish interactive content such as polls, questions and short videos.",
      "Maintain a consistent posting schedule.",
      "Encourage audience comments and respond to them regularly."
    ],
    "Increase followers": [
      "Create shareable content that attracts new audiences.",
      "Use relevant hashtags and platform-specific trends.",
      "Maintain a consistent content strategy."
    ],
    "Generate leads": [
      "Use clear calls-to-action in your campaigns.",
      "Create landing pages with simple enquiry forms.",
      "Review campaign targeting to reach relevant audiences."
    ],
    "Improve conversions": [
      "Review campaign budgets and focus on relevant audiences.",
      "Test different advertisements and messages.",
      "Monitor actual conversion data before changing your strategy."
    ]
  };

  const insights = [];

  if (totalCampaigns === 0) {
    insights.push({
      title: "No campaign data available",
      description: "Create your first campaign to receive campaign-based insights.",
      type: "info"
    });
  } else {
    if (activeCampaigns.length > 0) {
      insights.push({
        title: "Active campaigns",
        description: `You currently have ${activeCampaigns.length} active campaign(s). Monitor their performance regularly.`,
        type: "success"
      });
    }

    if (pausedCampaigns.length > 0) {
      insights.push({
        title: "Review paused campaigns",
        description: `${pausedCampaigns.length} campaign(s) are paused. Review whether they should be restarted or updated.`,
        type: "warning"
      });
    }

    if (bestPlatform) {
      insights.push({
        title: "Most used platform",
        description: `${bestPlatform[0]} has the highest number of campaigns (${bestPlatform[1]}). Compare actual results across platforms.`,
        type: "success"
      });
    }

    insights.push({
      title: "Budget overview",
      description: `Your total campaign budget is ₹${totalBudget.toLocaleString("en-IN")}. Review spending regularly.`,
      type: "info"
    });
  }

  const iconForType = type => {
    if (type === "success") return <CheckCircle size={20} />;
    if (type === "warning") return <AlertCircle size={20} />;
    return <Lightbulb size={20} />;
  };

  return (
    <div className="ai-insights-page">
      <div className="dashboard-heading">
        <div>
          <h2>AI Insights</h2>
          <p>Campaign-based insights and smart recommendations</p>
        </div>
      </div>

      <div className="insights-stats">
        <div className="insight-stat-card">
          <Target size={24} />
          <h3>{totalCampaigns}</h3>
          <p>Total Campaigns</p>
        </div>

        <div className="insight-stat-card">
          <TrendingUp size={24} />
          <h3>{activeCampaigns.length}</h3>
          <p>Active Campaigns</p>
        </div>

        <div className="insight-stat-card">
          <Wallet size={24} />
          <h3>₹{totalBudget.toLocaleString("en-IN")}</h3>
          <p>Total Budget</p>
        </div>
      </div>

      <div className="insights-panel">
        <h3>
          <Lightbulb size={21} />
          Smart Recommendations
        </h3>

        {insights.map((insight, index) => (
          <div className={`insight-item ${insight.type}`} key={index}>
            <div className="insight-icon">
              {iconForType(insight.type)}
            </div>
            <div>
              <h4>{insight.title}</h4>
              <p>{insight.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="insights-panel goal-panel">
        <h3>
          <Sparkles size={21} />
          Generate Marketing Recommendations
        </h3>

        <p>Select your marketing goal:</p>

        <select
          value={goal}
          onChange={e => {
            setGoal(e.target.value);
            setGenerated(false);
          }}
        >
          <option>Increase engagement</option>
          <option>Increase followers</option>
          <option>Generate leads</option>
          <option>Improve conversions</option>
        </select>

        <button
          className="orange-button"
          onClick={() => setGenerated(true)}
        >
          <Sparkles size={17} />
          Generate Insights
        </button>

        {generated && (
          <div className="goal-results">
            <h4>Recommendations for: {goal}</h4>

            {recommendations[goal].map((item, index) => (
              <div className="insight-item" key={index}>
                <div className="insight-icon">
                  <CheckCircle size={19} />
                </div>
                <p>{item}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="insights-note">
        Note: These recommendations use predefined rules and your saved
        campaign data. They are not generated by an external AI model.
      </p>
    </div>
  );
}

export default AIInsights;
