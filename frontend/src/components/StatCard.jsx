import React from "react";

function StatCard({ title, value, icon, color, trend }) {
  const Icon = icon;

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className={`stat-icon ${color || "orange"}`}>
          {Icon && <Icon size={22} />}
        </div>

        <span className="stat-trend">
          {trend}
        </span>
      </div>

      <div className="stat-card-info">
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

export default StatCard;