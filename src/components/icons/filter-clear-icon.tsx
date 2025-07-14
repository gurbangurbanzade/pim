import React from 'react';

type Props = {
  className?: string;
};

const FilterClearIcon = ({ className }: Props) => {
  return (
    <svg
      width="20px"
      height="19px"
      viewBox="0 0 20 19"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.5363 10.2179L19.2071 16.8167L17.7929 18.2157L11.2636 11.7567L11 12.0755V19H8.99999V12.0755H8.97899L0 1.19411L0.999984 1.19401L2.20711 0L12.5363 10.2179ZM6.24253 1.19406H20L13.8091 8.67903L12.3883 7.27347L15.78 3.17256L8.24259 3.17251L6.24253 1.19406Z"
        fill="#8799AD"
      />
    </svg>
  );
};

export default FilterClearIcon;
