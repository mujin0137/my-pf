import React from "react";
import "./LoadingScreen.css";

interface LoadingScreenProps {
  isLoading: boolean;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ isLoading }) => {
  if (!isLoading) return null;

  return (
    <div className="loading-screen">
      <div className="loading-content">
        <div className="loading-logo">
          <h1>MJ Portfolio</h1>
        </div>
        <div className="loading-spinner">
          <div className="react-spinner">
            <div className="react-logo">
              <div className="electron-orbit orbit-1"></div>
              <div className="electron-orbit orbit-2"></div>
              <div className="electron-orbit orbit-3"></div>
              <div className="nucleus"></div>
            </div>
          </div>
        </div>
        <div className="loading-text">
          <p>Loading...</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
