import React from 'react';
import chatPeopleImg from '../assets/images/chat_people_icon_1784673346172.jpg';

interface ChatIconProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  className?: string;
}

export default function ChatIcon({ className, ...props }: ChatIconProps) {
  return (
    <img 
      src={chatPeopleImg} 
      alt="Chat" 
      referrerPolicy="no-referrer"
      className={className || "w-5 h-5 object-cover rounded-full inline-block shrink-0"} 
      {...props}
    />
  );
}

