import React from 'react';
import ChatIcon from './ChatIcon';

interface LipsIconProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
}

export default function LipsIcon({ className = "w-5 h-5", ...props }: LipsIconProps) {
  return (
    <ChatIcon className={className || "w-5 h-5 object-cover rounded-full inline-block shrink-0"} {...props} />
  );
}

