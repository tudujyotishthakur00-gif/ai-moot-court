import React from 'react';

// Assuming LitigationStage is an enum or string type exported from a known path.
// For robustness, we'll handle a string type.

interface LitigationStageDisplayProps {
  stage: string | null;
}

const LitigationStageDisplay: React.FC<LitigationStageDisplayProps> = ({ stage }) => {
  if (!stage) {
    return null;
  }

  // Simple formatting for the stage name (e.g., "ISSUES" -> "Issues")
  const formattedStage = stage.toString().charAt(0).toUpperCase() + stage.toString().slice(1).toLowerCase().replace(/_/g, ' ');

  return (
    <div className="absolute top-4 right-4 bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-lg px-3 py-2 shadow-lg animate-fade-in">
      <div className="flex items-center space-x-3">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
        </span>
        <div>
          <p className="text-xs text-gray-400 font-mono uppercase tracking-wider">Hearing Stage</p>
          <p className="text-sm font-semibold text-white">{formattedStage}</p>
        </div>
      </div>
    </div>
  );
};

export default LitigationStageDisplay;