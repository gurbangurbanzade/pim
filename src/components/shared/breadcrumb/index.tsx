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
        <img src="/images/icons/breadcrumb-arrow.svg" className="mr-[5px]" />

        {items.map((item, index) => (
          <li key={index} className="inline-flex items-center">
            {index > 0 && (
              <img
                src="/images/icons/breadcrumb-arrow.svg"
                className="mx-[5px]"
              />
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
