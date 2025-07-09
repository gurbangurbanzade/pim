import React from 'react';

const PlusIcon = ({ className }: { className?: string }) => {
  return (
    <div className={`${className} flex items-center justify-center`}>
      <svg
        width="11"
        height="10"
        viewBox="0 0 11 10"
        fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <path
          d="M4.7 9.98V0.339999H6.54V9.98H4.7ZM0.8 6.08V4.24H10.44V6.08H0.8Z"
          fill="black"
        />
      </svg>
    </div>
  );
};

export default PlusIcon;
