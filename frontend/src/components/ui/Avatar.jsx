import React from 'react';

const Avatar = ({ name = 'CareCompass', size = 'md', className = '' }) => {
  const initials = name.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  return <span className={`ui-avatar ui-avatar-${size} ${className}`.trim()} aria-label={`${name} avatar`}>{initials}</span>;
};

export default Avatar;
