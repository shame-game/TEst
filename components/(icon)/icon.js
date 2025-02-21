import React from 'react';
import vam from './index.module.css'

export function IconSuccess() {
  return (
    <div className={vam['icon-success']}>
      <svg className={vam['circle-svg']} viewBox="0 0 64 64">
        <circle
          cx="32"
          cy="32"
          r="25"
          fill="none"
          stroke="#28a745"
          strokeWidth="5"
          strokeLinecap="round"
          className={vam['circle-path']}
        />
      </svg>
      <div className={`${vam["check-mark"]} ${vam['first']}`} />
      <div className={`${vam["check-mark"]} ${vam['second']}`} />
    </div>
  );
};

export function IconFailure() {
  return (
    <div className="icon-failure">
      {/* Hai nét của dấu X */}
      <div className="cross-line first" />
      <div className="cross-line second" />
    </div>
  );
};