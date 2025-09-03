import React from 'react';

const Loader = () => {
  return (
    <>
      {/* Inline CSS injection */}
      <style>
        {`
          .loader-container {
            display: flex;
            justify-content: center;
            align-items: center;
            height: 80vh;
          }

          .spinner {
            width: 50px;
            height: 50px;
            border: 6px solid #ccc;
            border-top: 6px solid #007bff;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>

      {/* Loader JSX */}
      <div className="loader-container">
        <div className="spinner"></div>
      </div>
    </>
  );
};

export default Loader;
