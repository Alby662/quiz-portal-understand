// src/components/common/StatCard.jsx
import React from 'react';
    
const StatCard = ({ title, value, change, icon: Icon, iconBgColor, trendColor }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg flex items-center justify-between transition-transform duration-300 hover:scale-[1.02]">
      <div>
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        {change && (
          <p className={`text-sm font-medium mt-2 ${trendColor}`}>
            {change}
          </p>
        )}
      </div>
      <div className={`p-3 rounded-full ${iconBgColor}`}>
        <Icon className="h-8 w-8 text-white" />
      </div>
    </div>
  );
};

export default StatCard;