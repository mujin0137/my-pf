import React from "react";

interface CubeModalProps {
  isOpen: boolean;
  onClose: () => void;
  content?: React.ReactNode;
}

const CubeModal: React.FC<CubeModalProps> = ({ isOpen, onClose, content }) => {
  if (!isOpen) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: 32,
          minWidth: 320,
          minHeight: 180,
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          style={{
            position: "absolute",
            top: 12,
            right: 16,
            background: "none",
            border: "none",
            fontSize: 24,
            cursor: "pointer",
          }}
          onClick={onClose}
        >
          ×
        </button>
        {content || <div></div>}
      </div>
    </div>
  );
};

export default CubeModal;
