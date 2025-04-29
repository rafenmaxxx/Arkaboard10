import type React from "react";

const GameHeader: React.FC = () => {
  return (
    <header className="mb-8 text-center">
      <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-purple-600">
        Reach The Target
      </h1>
      <p className="text-slate-300 mt-2">Game Master Interface</p>
    </header>
  );
};

export default GameHeader;
