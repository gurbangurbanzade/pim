import React from 'react';

const ImgIcon = ({ className }: { className?: string }) => {
  return (
    <div className={`${className} flex items-center justify-center`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 34 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <path
          d="M29.4444 1H4.55555C2.59188 1 1 2.59188 1 4.55556V29.4444C1 31.4081 2.59188 33 4.55555 33H29.4444C31.4081 33 33 31.4081 33 29.4444V4.55556C33 2.59188 31.4081 1 29.4444 1Z"
          stroke="#8799AD"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M11.6666 15.2224C13.6303 15.2224 15.2222 13.6306 15.2222 11.6669C15.2222 9.7032 13.6303 8.11133 11.6666 8.11133C9.70296 8.11133 8.11108 9.7032 8.11108 11.6669C8.11108 13.6306 9.70296 15.2224 11.6666 15.2224Z"
          stroke="#8799AD"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M33.0002 22.3334L27.5139 16.8472C26.8472 16.1806 25.943 15.8062 25.0002 15.8062C24.0573 15.8062 23.1531 16.1806 22.4864 16.8472L6.3335 33.0001"
          stroke="#8799AD"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>
  );
};

export default ImgIcon;
