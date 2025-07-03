import React from 'react';
import Image from 'next/image';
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
    <nav className="flex flex-col mb-[20px]" aria-label="Breadcrumb">
      {title && (
        <h2 className="text-[16px] font-[700]  text-[#2B3A4A] mb-[6px]">
          {title}
        </h2>
      )}
      <ol className="inline-flex items-center">
        <Image
          src="/images/icons/breadcrumb-arrow.svg"
          alt="arrow"
          width={5}
          height={8}
          className="me-[5px]"
        />
        {items.map((item, index) => (
          <li key={index} className="inline-flex items-center">
            {index > 0 && (
              <Image
                src="/images/icons/breadcrumb-arrow.svg"
                alt="arrow"
                width={5}
                height={8}
                className="mx-[5px]"
              />
            )}
            <Link
              className="text-[12px] font-[500] text-[#2B3A4A]  hover:text-gray-900"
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
