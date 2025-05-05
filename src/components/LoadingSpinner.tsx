// components/LoadingSpinner.tsx
import React from 'react';

interface LoadingSpinnerProps {
  fullPage?: boolean;
  progress?: number;
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  fullPage = false,
  progress,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center ${fullPage ? 'min-h-screen' : ''} ${className}`}>
      <div className="relative h-2 w-32 bg-gray-200 rounded-full overflow-hidden mb-4">
        <div 
          className="absolute top-0 left-0 h-full bg-primary transition-all duration-300"
          style={{ width: progress ? `${Math.min(100, Math.max(0, progress))}%` : '30%' }}
        />
      </div>
      <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
    </div>
  );
};

export default LoadingSpinner;