
import React from 'react';

const loadingMessages = [
  "Analyzing your image...",
  "Identifying landmarks...",
  "Cross-referencing maps...",
  "Consulting the globetrotters...",
  "Almost there..."
];

export const Loader: React.FC = () => {
  const [messageIndex, setMessageIndex] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center space-y-4 my-8">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-teal-400"></div>
      <p className="text-lg text-slate-300 transition-opacity duration-500">{loadingMessages[messageIndex]}</p>
    </div>
  );
};
