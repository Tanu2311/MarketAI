
import React from "react";
import {
  LayoutDashboard,
  Megaphone,
  Search,
  Share2,
  Brain,
  FileText,
  Settings,
  LogOut
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Campaigns", icon: Megaphone },
  { name: "SEO Analysis", icon: Search },
  { name: "Social Analytics", icon: Share2 },
  { name: "AI Insights", icon: Brain },
  { name: "Reports", icon: FileText },
  { name: "Settings", icon: Settings }
];

export default function Sidebar({ activePage, setActivePage }) {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user.name || "User";
  const userEmail = user.email || "";

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.dispatchEvent(new Event("auth-change"));
    navigate("/login", { replace: true });
  }

  return (
    <aside className="market-sidebar">
      <div className="market-logo">
        ↗ Market<span>AI</span>
      </div>

      <p className="market-subtitle">Marketing Intelligence</p>
      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-navigation">
        {menuItems.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={`side-link ${activePage === name ? "selected" : ""}`}
            onClick={() => setActivePage(name)}
          >
            <Icon size={19} />
            <span>{name}</span>
          </button>
        ))}
      </nav>

      <div className="side-divider" />


      <button className="side-link" onClick={handleLogout}>
        <LogOut size={19} />
        <span>Logout</span>
      </button>

      <div className="sidebar-user">
        <div className="user-avatar">
          {userName.charAt(0).toUpperCase()}
        </div>

        <div>
          <strong>{userName}</strong>
          <small>{userEmail}</small>
        </div>
      </div>
    </aside>
  );
}
