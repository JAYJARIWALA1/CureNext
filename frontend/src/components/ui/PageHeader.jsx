import React from 'react';

const PageHeader = ({ eyebrow, title, description, action }) => (
  <div className="ui-page-header"><div><span className="section-eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
);

export default PageHeader;
