import React from 'react';
import '@/features/cards/components/BusinessCard.css'; // Mantiene el css existente

const BusinessCard = () => {
  return (
    <div className="business-card mx-auto my-5">
      <div className="numbers-row">
        <span>7543</span>
        <span>67897</span>
        <span>56643</span>
        <span>6767</span>
      </div>
      
      <div className="company-name">
        DISTRIBUIDORA COMERCIALIZADORA DEL CENTRO R&S., C.A
      </div>
      
      <div className="dates-container">
        <div className="date-item">
          <span className="date-label">E:</span>
          <span className="date-value">3/25</span>
        </div>
        <div className="date-item">
          <span className="date-label">V:</span>
          <span className="date-value">3/26</span>
        </div>
      </div>
    </div>
  );
};

export default BusinessCard;
