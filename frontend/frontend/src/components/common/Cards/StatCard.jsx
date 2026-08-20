import React from 'react';
import styled from 'styled-components';

const Card = styled.div`
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
`;

const IconWrapper = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${props => props.color || '#3b82f6'}20;
  color: ${props => props.color || '#3b82f6'};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const Content = styled.div`
  flex: 1;
`;

const Title = styled.div`
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 4px;
`;

const Value = styled.div`
  font-size: 24px;
  font-weight: bold;
  color: #1f2937;
`;

const Trend = styled.div`
  font-size: 12px;
  color: ${props => props.positive ? '#10b981' : '#ef4444'};
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
`;

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  color = '#3b82f6',
  trend,
  trendValue 
}) => {
  return (
    <Card>
      <IconWrapper color={color}>
        <Icon size={24} />
      </IconWrapper>
      <Content>
        <Title>{title}</Title>
        <Value>{value}</Value>
        {trend && (
          <Trend positive={trend === 'up'}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}
          </Trend>
        )}
      </Content>
    </Card>
  );
};

export default StatCard;