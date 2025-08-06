import React from 'react';

type Props = {
  className?: string;
};
const XIcon = ({ className }: Props) => {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="black"
      xmlns="http://www.w3.org/2000/svg"
      className={className}>
      <path
        d="M10 8.99286L8.99286 10L5 6.00714L1.00714 10L0 8.99286L3.99286 5L0 1.00714L1.00714 0L5 3.99286L8.99286 0L10 1.00714L6.00714 5L10 8.99286Z"
        fill="inherit"
      />
    </svg>
  );
};

export default XIcon;
