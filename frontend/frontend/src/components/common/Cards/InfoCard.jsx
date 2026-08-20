import React from 'react';
import styled from 'styled-components';

const Card = styled.div`
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border-left: 4px solid ${props => props.color || '#3b82f6'};
`;

const Title = styled.div`
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  color: #6b7280;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
`;

const Value = styled.div`
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
`;

const Description = styled.div`
  font-size: 14px;
  color: #6b7280;
  margin-top: 8px;
`;

const InfoCard = ({ title, value, description, color = '#3b82f6' }) => {
  return (
    <Card color={color}>
      <Title>{title}</Title>
      <Value>{value}</Value>
      {description && <Description>{description}</Description>}
    </Card>
  );
};

export default InfoCard;