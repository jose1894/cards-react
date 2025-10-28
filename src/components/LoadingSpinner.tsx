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
      <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
    </div>
  );
};

export default LoadingSpinner;