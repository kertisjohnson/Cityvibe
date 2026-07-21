import React from 'react';

interface ChatIconProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  className?: string;
}

export default function ChatIcon({ className, ...props }: ChatIconProps) {
  return (
    <img 
      src="https://storage.googleapis.com/aistudio-assets/chat_icon_v2.png" 
      alt="Chat" 
      className={className || "w-5 h-5"} 
      {...props}
    />
  );
}
