import React from 'react';

export const LoadingState = ({ label = 'Loading' }) => <div className="ui-state ui-loading"><span className="ui-spinner" /><span>{label}...</span></div>;
export const EmptyState = ({ title, description, action }) => <div className="ui-state ui-empty"><span className="ui-state-icon">＋</span><h3>{title}</h3><p>{description}</p>{action}</div>;
export const ErrorState = ({ message }) => <div className="ui-state ui-error"><strong>Something went wrong</strong><span>{message}</span></div>;
