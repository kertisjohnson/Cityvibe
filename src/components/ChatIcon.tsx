import React from 'react';
import chatPeopleImg from '../assets/images/chat_people_icon_1784673346172.jpg';

interface ChatIconProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  className?: string;
}

export default function ChatIcon({ className = '', ...props }: ChatIconProps) {
  const hasSize = /\b(w-\d+|h-\d+|size-\d+|w-\[|h-\[)/.test(className);
  const sizeClasses = hasSize ? '' : 'w-5 h-5';

  return (
    <img 
      src={chatPeopleImg} 
      alt="Chat" 
      referrerPolicy="no-referrer"
      className={`object-cover rounded-md shrink-0 inline-block align-middle aspect-square ${sizeClasses} ${className}`.trim()} 
      {...props}
    />
  );
}


