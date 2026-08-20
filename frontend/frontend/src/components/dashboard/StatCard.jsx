import React from 'react';
import styled from 'styled-components';

// ============================================================
// STYLES
// ============================================================

const Card = styled.div`
  background: #ffffff;

  padding: 18px 20px;

  border-radius: 12px;

  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);

  display: flex;
  align-items: center;

  gap: 15px;

  min-width: 0;

  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-3px);

    box-shadow:
      0 6px 18px rgba(0, 0, 0, 0.1);
  }
`;

const IconWrapper = styled.div`
  width: 48px;
  height: 48px;

  min-width: 48px;

  border-radius: 12px;

  background: ${({ $color }) =>
    `${$color || '#3b82f6'}20`};

  color: ${({ $color }) =>
    $color || '#3b82f6'};

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;
`;

const Content = styled.div`
  flex: 1;

  min-width: 0;
`;

const Title = styled.div`
  font-size: 13px;

  color: #6b7280;

  margin-bottom: 4px;

  line-height: 1.4;
`;

const Value = styled.div`
  font-size: 22px;

  font-weight: 700;

  color: #1f2937;

  line-height: 1.3;

  white-space: nowrap;

  overflow: hidden;

  text-overflow: ellipsis;
`;

// ============================================================
// COMPONENT
// ============================================================

const StatCard = ({
  title = '',
  value = 0,
  icon: Icon,
  color = '#3b82f6',
}) => {
  return (
    <Card>

      {/* Icône */}
      <IconWrapper $color={color}>
        {Icon && <Icon size={24} />}
      </IconWrapper>

      {/* Contenu */}
      <Content>

        <Title>
          {title}
        </Title>

        <Value title={String(value)}>
          {value}
        </Value>

      </Content>

    </Card>
  );
};

export default StatCard;