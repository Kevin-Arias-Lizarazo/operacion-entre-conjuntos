import React from 'react';
import './VennDiagram.css';

interface VennDiagramProps {
  labelA?: string;
  labelB?: string;
  labelIntersection?: string;
  highlightA?: boolean;
  highlightB?: boolean;
  highlightIntersection?: boolean;
}

const VennDiagram: React.FC<VennDiagramProps> = ({
  labelA = '',
  labelB = '',
  labelIntersection = '',
  highlightA = false,
  highlightB = false,
  highlightIntersection = false,
}) => {
  // SVG paths for the three distinct regions of a Venn diagram
  const pathAOnly = "M130,50.4 C110.1,57.8 93.3,76.4 90.7,100 C93.3,123.6 110.1,142.2 130,149.6 A60,60 0 1,1 130,50.4 Z";
  const pathBOnly = "M130,50.4 C149.9,57.8 166.7,76.4 169.3,100 C166.7,123.6 149.9,142.2 130,149.6 A60,60 0 1,0 130,50.4 Z";
  const pathIntersection = "M130,149.6 C110.1,142.2 93.3,123.6 90.7,100 C93.3,76.4 110.1,57.8 130,50.4 C149.9,57.8 166.7,76.4 169.3,100 C166.7,123.6 149.9,142.2 130,149.6 Z";

  return (
    <svg viewBox="0 0 260 200" className="venn-svg">
      <text x="70" y="30" className="venn-set-label">A</text>
      <text x="190" y="30" className="venn-set-label">B</text>

      {/* Region A only */}
      <path
        d={pathAOnly}
        className={`venn-part ${highlightA ? 'highlighted' : ''}`}
      />
      {/* Region B only */}
      <path
        d={pathBOnly}
        className={`venn-part ${highlightB ? 'highlighted' : ''}`}
      />
      {/* Intersection Region */}
      <path
        d={pathIntersection}
        className={`venn-part ${highlightIntersection ? 'highlighted' : ''}`}
      />
      
      {/* Text labels for elements */}
      <text x="80" y="105" className="venn-element-label">{labelA}</text>
      <text x="180" y="105" className="venn-element-label">{labelB}</text>
      <text x="130" y="105" className="venn-element-label intersection">{labelIntersection}</text>
    </svg>
  );
};

export default VennDiagram;
