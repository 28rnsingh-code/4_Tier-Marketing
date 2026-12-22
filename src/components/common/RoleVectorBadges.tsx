import React from 'react';
import { UserRole } from '../../types';

interface IconProps {
  size?: number;
  className?: string;
}

export const CFSuperAdminVectorIcon: React.FC<IconProps> = ({ size = 40, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
  >
    <rect width="64" height="64" rx="16" fill="#6D28D9" />
    <path
      d="M32 14L48 21V33.5C48 43.2 41.2 50.8 32 53.5C22.8 50.8 16 43.2 16 33.5V21L32 14Z"
      fill="#F5F3FF"
      fillOpacity="0.18"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path d="M23 36L25.5 25.5L32 30.5L38.5 25.5L41 36H23Z" fill="#FAF6F0" />
    <rect x="23" y="38.5" width="18" height="3" rx="1.5" fill="#DDD6FE" />
  </svg>
);

export const AdminOpsVectorIcon: React.FC<IconProps> = ({ size = 40, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
  >
    <rect width="64" height="64" rx="16" fill="#7C3AED" />
    <rect x="17" y="18" width="13" height="13" rx="3.5" fill="#FFFFFF" />
    <rect x="34" y="18" width="13" height="13" rx="3.5" fill="#EDE9FE" />
    <rect x="17" y="35" width="13" height="13" rx="3.5" fill="#EDE9FE" />
    <rect x="34" y="35" width="13" height="13" rx="3.5" fill="#FAF6F0" />
  </svg>
);

export const DistributorHubVectorIcon: React.FC<IconProps> = ({ size = 40, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
  >
    <rect width="64" height="64" rx="16" fill="#F5F3FF" stroke="#DDD6FE" strokeWidth="2.5" />
    <path
      d="M16 27L32 18L48 27V44L32 51L16 44V27Z"
      fill="#FFFFFF"
      stroke="#6D28D9"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path d="M16 27L32 35L48 27" stroke="#6D28D9" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M32 35V51" stroke="#6D28D9" strokeWidth="2.2" />
  </svg>
);

export const SalesExecutiveVectorIcon: React.FC<IconProps> = ({ size = 40, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
  >
    <rect width="64" height="64" rx="16" fill="#FAF6F0" stroke="#DDD6FE" strokeWidth="2.5" />
    <path
      d="M32 16C25.4 16 20 21.4 20 28C20 37 32 49 32 49C32 49 44 37 44 28C44 21.4 38.6 16 32 16Z"
      fill="#6D28D9"
    />
    <circle cx="32" cy="28" r="4.5" fill="#FFFFFF" />
  </svg>
);

export const RoleVectorBadge: React.FC<{ role: UserRole; size?: number; className?: string }> = ({
  role,
  size = 24,
  className = ''
}) => {
  switch (role) {
    case 'super_admin':
      return <CFSuperAdminVectorIcon size={size} className={className} />;
    case 'admin':
      return <AdminOpsVectorIcon size={size} className={className} />;
    case 'distributor':
      return <DistributorHubVectorIcon size={size} className={className} />;
    case 'sales_executive':
    default:
      return <SalesExecutiveVectorIcon size={size} className={className} />;
  }
};
