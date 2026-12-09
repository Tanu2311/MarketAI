
import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import api from "./services/api";
import {
  Megaphone,
  Search,
  Share2,
  Brain,
  FileText,
  Settings,
  Bell,
  Plus,
  TrendingUp,
  PauseCircle,
  Wallet,
  RefreshCw,
  Trash2,
  Users,
  Eye,
  MousePointerClick,
  Sparkles,
  Download,
  Save,
  Shield,
  LogOut
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import SEOAnalysis from "./components/SEOAnalysis";
import AIInsights from "./pages/AIInsights";
import "./App.css";


function Dashboard() {
  const [page, setPage] = useState("Dashboard");
  const [campaigns, setCampaigns] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
});

const [loadingCampaigns, setLoadingCampaigns] = useState(true);
const [campaignError, setCampaignError] = useState("");

useEffect(() => {
  const fetchCampaigns = async () => {
    try {
      setLoadingCampaigns(true);
      setCampaignError("");

      const response = await api.get("/campaigns");

      setCampaigns(response.data);
    } catch (error) {
      console.error("Campaign fetch error:", error);

      setCampaignError(
        error.response?.data?.message ||
        "Unable to load campaigns. Please try again."
      );
    } finally {
      setLoadingCampaigns(false);
    }
  };

  fetchCampaigns();
}, []);

useEffect(() => {
  const updateUser = () => {
    try {
      setCurrentUser(
        JSON.parse(localStorage.getItem("user")) || {}
      );
    } catch {
      setCurrentUser({});
    }
  };

  window.addEventListener("auth-change", updateUser);

  return () => {
    window.removeEventListener("auth-change", updateUser);
  };
}, []);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [status, setStatus] = useState("Active");

  const totalBudget = campaigns.reduce(
    (sum, campaign) => sum + Number(campaign.budget || 0),
    0
  );

  const active = campaigns.filter(
    campaign => campaign.status === "Active"
  ).length;

  const paused = campaigns.filter(
    campaign => campaign.status === "Paused"
  ).length;

  
async function addCampaign() {
  if (!name.trim() || !budget || Number(budget) <= 0) {
    alert("Please enter campaign name and valid budget.");
    return;
  }

  try {
    const response = await api.post("/campaigns", {
      name: name.trim(),
      platform,
      budget: Number(budget),
      status
    });

    setCampaigns(prev => [
      ...prev,
      response.data.campaign
    ]);

    setName("");
    setBudget("");
    setPlatform("Instagram");
    setStatus("Active");
    setShowForm(false);

    alert("Campaign created successfully!");
  } catch (error) {
    console.error("Create campaign error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to create campaign. Please try again."
    );
  }
}


  
async function deleteCampaign(id) {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this campaign?"
  );

  if (!confirmDelete) return;

  try {
    await api.delete(`/campaigns/${id}`);

    setCampaigns(prev =>
      prev.filter(campaign => campaign._id !== id)
    );

    alert("Campaign deleted successfully!");
  } catch (error) {
    console.error("Delete campaign error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to delete campaign. Please try again."
    );
  }
}


  
async function toggleStatus(id) {
  const campaign = campaigns.find(c => c._id === id);

  if (!campaign) return;

  const newStatus =
    campaign.status === "Active" ? "Paused" : "Active";

  try {
    const response = await api.patch(`/campaigns/${id}`, {
      status: newStatus
    });

    setCampaigns(prev =>
      prev.map(c =>
        c._id === id ? response.data.campaign : c
      )
    );
  } catch (error) {
    console.error("Update campaign error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to update campaign status."
    );
  }
}


  return (
    <div className="market-dashboard">

      <Sidebar
        activePage={page}
        setActivePage={setPage}
      />

      <main className="market-main">

        <header className="market-topbar">

          <div className="market-search">
            <Search size={18} />
            <input placeholder="Search dashboard..." />
          </div>

          <div className="topbar-user">

            <button
              className="notification-button"
              onClick={() => alert("No new notifications")}
            >
              <Bell size={20} />
            </button>

            <div className="user-avatar">
  {(currentUser.name || "U").charAt(0).toUpperCase()}
</div>

<div>
  <strong>{currentUser.name || "User"}</strong>
  <small>{currentUser.email || "No email available"}</small>
</div>

          </div>

        </header>

        {/* DASHBOARD */}

        {page === "Dashboard" && (
          <>
            <div className="dashboard-heading">

              <div>
                <h1>Dashboard Overview</h1>
                <p>
                  Welcome back! Here's what's happening with your marketing.
                </p>
              </div>

              <button
                className="orange-button"
                onClick={() => setShowForm(true)}
              >
                <Plus size={18} />
                Create Campaign
              </button>

            </div>

            <div className="dashboard-stats">

              <StatCard
                title="Total Campaigns"
                value={campaigns.length}
                icon={<Megaphone />}
                color="orange"
              />

              <StatCard
                title="Active Campaigns"
                value={active}
                icon={<TrendingUp />}
                color="green"
              />

              <StatCard
                title="Paused Campaigns"
                value={paused}
                icon={<PauseCircle />}
                color="purple"
              />

              <StatCard
                title="Total Campaign Budget"
                value={`₹${totalBudget.toLocaleString("en-IN")}`}
                icon={<Wallet />}
                color="blue"
              />

            </div>

            <div className="dashboard-charts">

              <div className="dark-panel performance-panel">

                <div className="panel-title">
                  <div>
                    <h2>Campaign Performance</h2>
                    <p>Campaign budget comparison</p>
                  </div>
                </div>

                {campaigns.length === 0 ? (
                  <div className="empty-chart">
                    Create a campaign to see performance.
                  </div>
                ) : (
                  <div className="budget-chart">

                    <div className="chart-y-labels">
                      <span>₹{totalBudget.toLocaleString("en-IN")}</span>
                      <span>₹{Math.round(totalBudget * .75).toLocaleString("en-IN")}</span>
                      <span>₹{Math.round(totalBudget * .5).toLocaleString("en-IN")}</span>
                      <span>₹{Math.round(totalBudget * .25).toLocaleString("en-IN")}</span>
                      <span>₹0</span>
                    </div>

                    <div className="chart-bars">

                      {campaigns.map((campaign, index) => (
                        <div className="chart-bar-column" key={index}>

                          <div
                            className="chart-bar"
                            style={{
                              height: `${Math.max(
                                8,
                                totalBudget
                                  ? (campaign.budget / totalBudget) * 100
                                  : 8
                              )}%`
                            }}
                          />

                          <span>{campaign.name}</span>

                        </div>
                      ))}

                    </div>

                  </div>
                )}

              </div>

              <div className="dark-panel audience-panel">

                <div className="panel-title">
                  <div>
                    <h2>Audience Overview</h2>
                    <p>Sample audience distribution</p>
                  </div>
                </div>

                <div className="audience-content">

                  <div className="donut-chart">
                    <div className="donut-center">
                      <strong>24.8K</strong>
                      <span>Audience</span>
                    </div>
                  </div>

                  <div className="audience-legend">
                    <p><i className="dot orange-dot" /> Instagram <b>45%</b></p>
                    <p><i className="dot purple-dot" /> Facebook <b>30%</b></p>
                    <p><i className="dot blue-dot" /> YouTube <b>25%</b></p>
                  </div>

                </div>

              </div>

            </div>

            <CampaignPanel
              campaigns={campaigns}
              onCreate={() => setShowForm(true)}
              onDelete={deleteCampaign}
              onToggle={toggleStatus}
              loadingCampaigns={loadingCampaigns}
              campaignError={campaignError}
            />

          </>
        )}

        {/* CAMPAIGNS */}

        {page === "Campaigns" && (
          <>
            <div className="dashboard-heading">
              <div>
                <h1>Campaign Management</h1>
                <p>Create, manage and track your campaigns.</p>
              </div>
            </div>

            <CampaignPanel
            campaigns={campaigns}
            onCreate={() => setShowForm(true)}
            onDelete={deleteCampaign}
            onToggle={toggleStatus}
            loadingCampaigns={loadingCampaigns}
            campaignError={campaignError}
            />
          </>
        )}

        {/* SEO */}

        {page === "SEO Analysis" && <SEOAnalysis />}

        {/* SOCIAL ANALYTICS */}

        {page === "Social Analytics" && (
  <SocialAnalytics campaigns={campaigns} />
)}

        {/* AI INSIGHTS */}

        {page === "AI Insights" && (
  <AIInsights campaigns={campaigns} />
)}

        {/* REPORTS */}

        {page === "Reports" && (
          <Reports campaigns={campaigns} />
        )}

        {/* SETTINGS */}

        {page === "Settings" && <SettingsPage />}

      </main>

      {/* CREATE CAMPAIGN MODAL */}

      {showForm && (
        <div className="modal-overlay">

          <div className="campaign-modal">

            <div className="panel-title">
              <h2>Create Campaign</h2>

              <button
                className="dots-button"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <label>Campaign Name</label>

            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter campaign name"
            />

            <label>Platform</label>

            <select
              value={platform}
              onChange={e => setPlatform(e.target.value)}
            >
              <option>Instagram</option>
              <option>Facebook</option>
              <option>YouTube</option>
              <option>Google</option>
              <option>LinkedIn</option>
            </select>

            <label>Campaign Status</label>

            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
            </select>

            <label>Campaign Budget (₹)</label>

            <input
              type="number"
              value={budget}
              onChange={e => setBudget(e.target.value)}
              placeholder="Enter budget"
            />

            <button
              className="orange-button full-button"
              onClick={addCampaign}
            >
              Save Campaign
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

/* STAT CARD */

function StatCard({ title, value, icon, color }) {
  return (
    <div className="dark-stat-card">

      <div className="stat-card-top">
        <div className={`stat-icon ${color}`}>
          {icon}
        </div>

        <span className="live-badge">Currently active</span>
      </div>

      <p>{title}</p>
      <h2>{value}</h2>

    </div>
  );
}

/* CAMPAIGN TABLE */

function CampaignPanel({
  campaigns,
  onCreate,
  onDelete,
  onToggle,
  loadingCampaigns,
  campaignError
}) {
  return (
    <div className="dark-panel recent-campaigns">

      <div className="panel-title">

        <div>
          <h2>Recent Campaigns</h2>
          <p>Manage your marketing campaigns</p>
        </div>

        <button
          className="refresh-button"
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

      <div className="campaign-table-wrap">

        <table className="campaign-table">

          <thead>
            <tr>
              <th>CAMPAIGN</th>
              <th>PLATFORM</th>
              <th>BUDGET</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
                 {campaigns.map((campaign, index) => (
                 <tr key={campaign._id}>

                <td><strong>{campaign.name}</strong></td>
                <td>{campaign.platform}</td>
                <td>₹{Number(campaign.budget).toLocaleString("en-IN")}</td>

                <td>
                  <span className={`campaign-status ${campaign.status.toLowerCase()}`}>
                    {campaign.status}
                  </span>
                </td>

                <td>

                  <button
                    className="table-action"
                    onClick={() => onToggle(campaign._id)}
                  >
                    {campaign.status === "Active" ? "Pause" : "Activate"}
                  </button>

                  <button
                    className="table-delete"
                    onClick={() => onDelete(campaign._id)}
                  >
                    <Trash2 size={15} />
                  </button>

                </td>

              </tr>
            ))}

{loadingCampaigns && (
  <tr><td colSpan="5">Loading campaigns...</td></tr>
)}

{!loadingCampaigns && campaignError && (
  <tr><td colSpan="5">{campaignError}</td></tr>
)}

{!loadingCampaigns && !campaignError && campaigns.length === 0 && (
  <tr>
    <td colSpan="5">
      No campaigns yet. Create your first campaign!
    </td>
  </tr>
)}
          </tbody>

        </table>

      </div>

      <button className="orange-button" onClick={onCreate}>
        <Plus size={17} />
        Create Campaign
      </button>

    </div>
  );
}

/* SOCIAL ANALYTICS */


function SocialAnalytics({ campaigns = [] }) {
  const [platform, setPlatform] = useState("All Platforms");

  const filteredCampaigns =
    platform === "All Platforms"
      ? campaigns
      : campaigns.filter(c => c.platform === platform);

  const totalCampaigns = filteredCampaigns.length;

  const activeCampaigns = filteredCampaigns.filter(
    c => c.status === "Active"
  ).length;

  const pausedCampaigns = filteredCampaigns.filter(
    c => c.status === "Paused"
  ).length;

  const totalBudget = filteredCampaigns.reduce(
    (sum, c) => sum + Number(c.budget || 0),
    0
  );

  const platforms = [
    "Instagram",
    "Facebook",
    "YouTube",
    "Google",
    "LinkedIn"
  ];

  const platformData = platforms.map(name => {
    const platformCampaigns = filteredCampaigns.filter(
      c => c.platform === name
    );

    return {
      name,
      count: platformCampaigns.length,
      budget: platformCampaigns.reduce(
        (sum, c) => sum + Number(c.budget || 0),
        0
      )
    };
  });

  const maxBudget = Math.max(
    ...platformData.map(p => p.budget),
    1
  );

  const stats = [
    ["Total Campaigns", totalCampaigns, Megaphone],
    ["Active Campaigns", activeCampaigns, TrendingUp],
    ["Paused Campaigns", pausedCampaigns, PauseCircle],
    [
      "Total Campaign Budget",
      `₹${totalBudget.toLocaleString("en-IN")}`,
      Wallet
    ]
  ];

  return (
    <>
      <div className="dashboard-heading">
        <div>
          <h1>Social Analytics</h1>
          <p>Track your campaign performance across platforms.</p>
        </div>

        <select
          value={platform}
          onChange={e => setPlatform(e.target.value)}
        >
          <option>All Platforms</option>
          {platforms.map(name => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>

      <div className="dashboard-stats">
        {stats.map(([title, value, Icon]) => (
          <div className="dark-stat-card" key={title}>
            <div className="stat-icon orange">
              <Icon />
            </div>
            <p>{title}</p>
            <h2>{value}</h2>
            <span className="growth-label">
              Based on saved campaigns
            </span>
          </div>
        ))}
      </div>

      <div className="dark-panel module-panel">
        <h2>{platform} Campaign Distribution</h2>
        <p>Campaign count and budget by platform</p>

        {totalCampaigns === 0 ? (
          <div className="empty-chart">
            No campaign data available. Create a campaign to see analytics.
          </div>
        ) : (
          <div className="analytics-bars">
            {platformData
              .filter(item => item.count > 0)
              .map(item => (
                <div className="analytics-bar-item" key={item.name}>
                  <div
                    style={{
                      height: `${Math.max(
                        8,
                        (item.budget / maxBudget) * 100
                      )}%`
                    }}
                    title={`₹${item.budget.toLocaleString("en-IN")}`}
                  />
                  <span>{item.name}</span>
                  <small>
                    {item.count} campaign{item.count !== 1 ? "s" : ""}
                  </small>
                </div>
              ))}
          </div>
        )}
      </div>
    </>
  );
}


/* AI INSIGHTS */



/* REPORTS */


function Reports({ campaigns }) {
  const [period, setPeriod] = useState("This Month");
  const [selectedPlatform, setSelectedPlatform] =
    useState("All Platforms");

  function downloadReport() {
    const filteredCampaigns =
      selectedPlatform === "All Platforms"
        ? campaigns
        : campaigns.filter(
            c => c.platform === selectedPlatform
          );

    const totalBudget = filteredCampaigns.reduce(
      (sum, c) => sum + Number(c.budget || 0),
      0
    );

    const active = filteredCampaigns.filter(
      c => c.status === "Active"
    ).length;

    const paused = filteredCampaigns.filter(
      c => c.status === "Paused"
    ).length;

    const platformSummary =
  selectedPlatform === "All Platforms"
    ? [
        "Instagram",
        "Facebook",
        "YouTube",
        "Google",
        "LinkedIn"
      ]
    : [selectedPlatform];

const summaryLines = platformSummary.map(platform => {
  const items = filteredCampaigns.filter(
    c => c.platform === platform
  );

  const budget = items.reduce(
    (sum, c) => sum + Number(c.budget || 0),
    0
  );

  return `${platform}: ${items.length} campaigns | Budget: ₹${budget.toLocaleString("en-IN")}`;
});
    const content = [
      "========================================",
      "          MARKETAI MARKETING REPORT",
      "========================================",
      "",
      `Report Period: ${period}`,
      `Platform: ${selectedPlatform}`,
      `Generated On: ${new Date().toLocaleString("en-IN")}`,
      "",
      "--------------- OVERVIEW ---------------",
      `Total Campaigns: ${filteredCampaigns.length}`,
      `Active Campaigns: ${active}`,
      `Paused Campaigns: ${paused}`,
      `Total Campaign Budget: ₹${totalBudget.toLocaleString("en-IN")}`,
      "",
      "---------- PLATFORM SUMMARY ------------",
      ...summaryLines,
      "",
      "---------- CAMPAIGN DETAILS ------------",
      ...filteredCampaigns.map((c, i) =>
        `${i + 1}. ${c.name}\n   Platform: ${c.platform}\n   Budget: ₹${Number(c.budget).toLocaleString("en-IN")}\n   Status: ${c.status}`
      ),
      "",
      "========================================",
      "       END OF MARKETAI REPORT",
      "========================================"
    ].join("\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `MarketAI_${selectedPlatform.replace(/\s+/g, "_")}_Report.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }
  function downloadCSV() {
  const filteredCampaigns =
    selectedPlatform === "All Platforms"
      ? campaigns
      : campaigns.filter(
          c => c.platform === selectedPlatform
        );

  const headers = [
    "Campaign Name",
    "Platform",
    "Budget",
    "Status"
  ];

  const rows = filteredCampaigns.map(c => [
    c.name,
    c.platform,
    c.budget,
    c.status
  ]);

  const escapeCSV = value =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map(row => row.map(escapeCSV).join(","))
  ].join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `MarketAI_${selectedPlatform.replace(/\s+/g, "_")}_Report.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

  return (
    <>
      <div className="dashboard-heading">
        <div>
          <h1>Reports</h1>
          <p>Generate and download marketing reports.</p>
        </div>

        <div className="report-filters">
          <select
            value={period}
            onChange={e => setPeriod(e.target.value)}
          >
            <option>This Month</option>
            <option>This Week</option>
            <option>Last Month</option>
            <option>This Year</option>
          </select>

          <select
            value={selectedPlatform}
            onChange={e => setSelectedPlatform(e.target.value)}
          >
            <option>All Platforms</option>
            <option>Instagram</option>
            <option>Facebook</option>
            <option>YouTube</option>
            <option>Google</option>
            <option>LinkedIn</option>
          </select>
        </div>
      </div>

      <div className="dark-panel module-panel">
        <FileText size={35} color="#ff7417" />

        <h2>Campaign Performance Report</h2>

        <p>
          Download your {selectedPlatform} campaign report.
        </p>

        <button
          className="orange-button"
          onClick={downloadReport}
        >
          <Download size={17} />
          Download Report
        </button>
        <button
  className="orange-button"
  onClick={downloadCSV}
>
  <Download size={17} />
  Download CSV
</button>
      </div>
    </>
  );
}




/* SETTINGS */

function SettingsPage() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  });

  const [name, setName] = useState(user.name || "");
  const [email, setEmail] = useState(user.email || "");

  const [notifications, setNotifications] = useState(true);
  const [saved, setSaved] = useState(false);

  function saveSettings() {
    const updatedUser = {
      ...user,
      name: name.trim(),
      email: email.trim()
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));

    setUser(updatedUser);
    window.dispatchEvent(new Event("auth-change"));

    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <>
      <div className="dashboard-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your profile and preferences.</p>
        </div>
      </div>

      <div className="dark-panel module-panel">
        <h2>Profile Settings</h2>

        <label className="settings-label">Full Name</label>

        <input
          value={name}
          onChange={e => setName(e.target.value)}
        />

        <label className="settings-label">Email Address</label>

        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </div>

      <div className="dark-panel module-panel">
        <h2>Preferences</h2>

        <label className="settings-option">
          <span><Bell size={18} /> Notifications</span>

          <input
            type="checkbox"
            checked={notifications}
            onChange={e => setNotifications(e.target.checked)}
          />
        </label>

        <label className="settings-option">
          <span><Shield size={18} /> Marketing Dashboard</span>
          <span>Enabled</span>
        </label>
      </div>

      <button className="orange-button" onClick={saveSettings}>
        <Save size={17} />
        Save Settings
      </button>

      {saved && (
        <p className="settings-saved">
          Settings saved successfully!
        </p>
      )}
    </>
  );
}



function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const token = localStorage.getItem("token");

  return (
    <Routes>
      <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} replace />} />
      <Route path="/login" element={token ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
