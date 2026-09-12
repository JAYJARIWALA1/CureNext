import React from 'react';

const Button = ({ as: Component = 'button', variant = 'primary', size = 'md', className = '', children, ...props }) => (
  <Component className={`btn btn-${variant} ${size === 'sm' ? 'btn-sm' : ''} ${className}`.trim()} {...props}>{children}</Component>
);

export default Button;
