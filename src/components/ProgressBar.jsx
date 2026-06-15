import React from 'react';

const ProgressBar = ({ isProgress = false }) => {
  if (!isProgress) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-slate-100/50 overflow-hidden backdrop-blur-xs">
      <div className="h-full bg-blue-600 rounded animate-[pulse_1.5s_infinite] w-2/3 transition-all duration-300"></div>
    </div>
  );
};

export default ProgressBar;
