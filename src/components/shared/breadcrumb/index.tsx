import React from 'react';
import Link from 'next/link';

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  title?: string;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, title }) => {
  return (
    <nav className="flex flex-col ms-1 mb-3" aria-label="Breadcrumb">
      {title && (
        <h2 className="text-base font-bold  text-gray-700 ms-2">{title}</h2>
      )}
      <ol className="inline-flex items-center pl-2">
        <svg
          width="5"
          height="8"
          viewBox="0 0 5 8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mr-[5px]">
          <path
            d="M5.39924e-08 0.715152L0.758355 3.70816e-07L5 4L0.758356 8L5.49991e-07 7.28485L3.48329 4L5.39924e-08 0.715152Z"
            fill="#2B3A4A"
          />
        </svg>

        {items.map((item, index) => (
          <li key={index} className="inline-flex items-center">
            {index > 0 && (
              <svg
                width="5"
                height="8"
                viewBox="0 0 5 8"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="mx-[5px]">
                <path
                  d="M5.39924e-08 0.715152L0.758355 3.70816e-07L5 4L0.758356 8L5.49991e-07 7.28485L3.48329 4L5.39924e-08 0.715152Z"
                  fill="#2B3A4A"
                />
              </svg>
            )}
            <Link
              className="text-xs font-medium text-gray-700 hover:text-gray-900"
              href={item.href}>
              {item.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
