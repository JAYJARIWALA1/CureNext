import React from 'react';

const Card = ({ as: Component = 'div', className = '', children, ...props }) => (
  <Component className={`card ${className}`.trim()} {...props}>{children}</Component>
);

export default Card;
