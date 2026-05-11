import React from 'react';

interface SevenSegmentDisplayProps {
  value: number;
}

const SevenSegmentDisplay: React.FC<SevenSegmentDisplayProps> = ({ value }) => {
  let formattedValue: string;
  if (value < 0) {
    formattedValue = '-' + Math.abs(Math.max(value, -99)).toString().padStart(2, '0');
  } else {
    formattedValue = Math.min(value, 999).toString().padStart(3, '0');
  }

  return (
    <div className="digital-display">
      {formattedValue}
    </div>
  );
};

export default SevenSegmentDisplay;
