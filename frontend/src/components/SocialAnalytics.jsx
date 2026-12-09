
import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const platforms = [
  "Google Ads",
  "Instagram",
  "Facebook",
  "YouTube",
  "LinkedIn",
];

function SocialAnalytics({ campaigns = [] }) {
  const platformData = platforms.map((platform) => {
    const platformCampaigns = campaigns.filter(
      (campaign) => campaign.platform === platform
    );

    const totalBudget = platformCampaigns.reduce(
      (total, campaign) => total + Number(campaign.budget || 0),
      0
    );

    return {
      platform,
      campaigns: platformCampaigns.length,
      budget: totalBudget,
      active: platformCampaigns.filter(
        (campaign) => campaign.status === "Active"
      ).length,
    };
  });

  const totalPlatforms = platformData.filter(
    (item) => item.campaigns > 0
  ).length;

  const totalBudget = platformData.reduce(
    (total, item) => total + item.budget,
    0
  );

  const totalActive = platformData.reduce(
    (total, item) => total + item.active,
    0
  );

  return (
    <div className="social-analytics-page">
      <div className="page-heading">
        <div>
          <h1>Social Analytics</h1>
          <p>Platform-wise marketing campaign analysis</p>
        </div>
      </div>

      <div className="social-stats-grid">
        <div className="dashboard-card social-stat">
          <span>Platforms Used</span>
          <h2>{totalPlatforms}</h2>
        </div>

        <div className="dashboard-card social-stat">
          <span>Total Campaigns</span>
          <h2>{campaigns.length}</h2>
        </div>

        <div className="dashboard-card social-stat">
          <span>Active Campaigns</span>
          <h2>{totalActive}</h2>
        </div>

        <div className="dashboard-card social-stat">
          <span>Total Budget</span>
          <h2>₹{totalBudget.toLocaleString("en-IN")}</h2>
        </div>
      </div>

      <div className="dashboard-card social-chart-card">
        <div className="card-heading">
          <div>
            <h2>Platform Budget Comparison</h2>
            <p>Campaign budget across marketing platforms</p>
          </div>
        </div>

        <div className="social-chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={platformData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

              <XAxis
                dataKey="platform"
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
              />

              <YAxis stroke="#94a3b8" />

              <Tooltip
                formatter={(value) => [
                  `₹${Number(value).toLocaleString("en-IN")}`,
                  "Budget",
                ]}
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  color: "#ffffff",
                }}
              />

              <Bar
                dataKey="budget"
                fill="#f97316"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dashboard-card platform-table-card">
        <h2>Platform Performance</h2>

        <div className="table-wrapper">
          <table className="campaign-table">
            <thead>
              <tr>
                <th>Platform</th>
                <th>Campaigns</th>
                <th>Active</th>
                <th>Total Budget</th>
              </tr>
            </thead>

            <tbody>
              {platformData.map((item) => (
                <tr key={item.platform}>
                  <td>{item.platform}</td>
                  <td>{item.campaigns}</td>
                  <td>{item.active}</td>
                  <td>
                    ₹{item.budget.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default SocialAnalytics;
