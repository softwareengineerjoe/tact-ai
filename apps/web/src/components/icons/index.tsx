import type { SVGProps } from 'react';

import { cn } from '@/utils/cn';

/**
 * Lightweight, original line-icon set (24px grid, 1.5px stroke, currentColor)
 * matching the design language (DESIGN_GUIDELINES section 7). Decorative by
 * default (aria-hidden); pass a `title` for standalone meaningful icons.
 */
type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function Icon({ children, className, title, ...props }: IconProps) {
  return (
    <svg
      viewBox='0 0 24 24'
      width='20'
      height='20'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.5'
      strokeLinecap='round'
      strokeLinejoin='round'
      className={cn('shrink-0', className)}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M19 12H5' />
      <path d='m12 19-7-7 7-7' />
    </Icon>
  );
}

export function SparklesIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M12 3.5 13.6 8.4 18.5 10 13.6 11.6 12 16.5 10.4 11.6 5.5 10 10.4 8.4Z' />
      <path d='M18 15.5 18.7 17.3 20.5 18 18.7 18.7 18 20.5 17.3 18.7 15.5 18 17.3 17.3Z' />
    </Icon>
  );
}

export function DashboardIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x='3' y='3' width='7.5' height='9' rx='1.5' />
      <rect x='3' y='15' width='7.5' height='6' rx='1.5' />
      <rect x='13.5' y='3' width='7.5' height='6' rx='1.5' />
      <rect x='13.5' y='12' width='7.5' height='9' rx='1.5' />
    </Icon>
  );
}

export function ProjectsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M3 7a2 2 0 0 1 2-2h4l2 2.5h6a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z' />
      <path d='M3 10.5h18' />
    </Icon>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx='12' cy='8' r='3.5' />
      <path d='M5 20a7 7 0 0 1 14 0' />
    </Icon>
  );
}

export function PeopleIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx='9' cy='8' r='3' />
      <path d='M3.5 19a5.5 5.5 0 0 1 11 0' />
      <path d='M16 5.2a3 3 0 0 1 0 5.6' />
      <path d='M17.5 13.6A5.5 5.5 0 0 1 20.5 18.5' />
    </Icon>
  );
}

export function TicketIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v2a2 2 0 0 0 0 5v2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5v-2a2 2 0 0 0 0-5Z' />
      <path d='M14 6v12' strokeDasharray='2 2' />
    </Icon>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M6 9a6 6 0 0 1 12 0c0 4 1.2 5.5 2 6.5H4c.8-1 2-2.5 2-6.5Z' />
      <path d='M10 19a2 2 0 0 0 4 0' />
    </Icon>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M12 15V4' />
      <path d='m8 8 4-4 4 4' />
      <path d='M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3' />
    </Icon>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M12 3 19 6v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6Z' />
      <path d='m9 12 2 2 4-4' />
    </Icon>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx='12' cy='12' r='9' />
      <path d='m15.5 8.5-2 5-5 2 2-5Z' />
    </Icon>
  );
}

export function SitemapIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x='9' y='3' width='6' height='5' rx='1' />
      <rect x='3' y='16' width='6' height='5' rx='1' />
      <rect x='15' y='16' width='6' height='5' rx='1' />
      <path d='M12 8v4M6 16v-2h12v2' />
    </Icon>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x='3.5' y='5' width='17' height='15' rx='2' />
      <path d='M3.5 10h17M8 3v4M16 3v4' />
    </Icon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x='5' y='10.5' width='14' height='9.5' rx='2' />
      <path d='M8 10.5V8a4 4 0 0 1 8 0v2.5' />
    </Icon>
  );
}

export function AlertTriangleIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M12 4 21 19.5H3Z' />
      <path d='M12 10v4.2M12 16.9v.1' />
    </Icon>
  );
}

export function XIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M6 6l12 12M18 6 6 18' />
    </Icon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='m5 12.5 4.5 4.5L19 7.5' />
    </Icon>
  );
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M12 19V5' />
      <path d='m5 12 7-7 7 7' />
    </Icon>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M5 12h14' />
      <path d='m12 5 7 7-7 7' />
    </Icon>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='m9 6 6 6-6 6' />
    </Icon>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='m6 9 6 6 6-6' />
    </Icon>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx='11' cy='11' r='6.5' />
      <path d='m16 16 4 4' />
    </Icon>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M4 6.5h16M4 12h16M4 17.5h16' />
    </Icon>
  );
}

export function LogoutIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10' />
      <path d='M15 8l4 4-4 4M19 12H9.5' />
    </Icon>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M12 5v14M5 12h14' />
    </Icon>
  );
}

export function RotateCcwIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M3 12a9 9 0 1 0 2.64-6.36L3 8.27' />
      <path d='M3 3v5.27h5.27' />
    </Icon>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx='12' cy='12' r='9' />
      <path d='M12 11v5M12 7.9v.1' />
    </Icon>
  );
}

export function MoreHorizontalIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx='5.5' cy='12' r='1' fill='currentColor' />
      <circle cx='12' cy='12' r='1' fill='currentColor' />
      <circle cx='18.5' cy='12' r='1' fill='currentColor' />
    </Icon>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='m15 6-6 6 6 6' />
    </Icon>
  );
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='m6 15 6-6 6 6' />
    </Icon>
  );
}

export function ChevronsUpDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='m7 9 5-5 5 5M7 15l5 5 5-5' />
    </Icon>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d='M12 4v11m0 0-4-4m4 4 4-4M5 19h14' />
    </Icon>
  );
}
