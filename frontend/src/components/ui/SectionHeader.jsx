import React from 'react';

const SectionHeader = ({ eyebrow, title, description, align = 'left' }) => (
  <div className={`ui-section-header ${align === 'center' ? 'center' : ''}`}>
    {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
    <h2>{title}</h2>
    {description && <p>{description}</p>}
  </div>
);

export default SectionHeader;
