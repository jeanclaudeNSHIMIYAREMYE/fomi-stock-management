import React from 'react';
import styled from 'styled-components';
import {
  TrendingUp,
  TrendingDown,
  ArrowDownToLine,
  ArrowUpFromLine,
} from 'lucide-react';

// ============================================================
// STYLES
// ============================================================

const Container = styled.div`
  background: #ffffff;
  padding: 20px;
  border-radius: 12px;

  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);

  width: 100%;
  box-sizing: border-box;
`;

const Title = styled.h3`
  margin: 0 0 20px;

  color: #1f2937;
  font-size: 16px;
  font-weight: 600;

  display: flex;
  align-items: center;
  gap: 8px;
`;

const ChartContainer = styled.div`
  height: 230px;

  display: flex;
  align-items: stretch;

  gap: 8px;

  padding: 10px 4px 0;

  overflow-x: auto;

  border-bottom: 1px solid #e5e7eb;
`;

const DayWrapper = styled.div`
  flex: 1;

  min-width: 55px;

  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;

  gap: 6px;
`;

const Bars = styled.div`
  width: 100%;
  height: 180px;

  display: flex;
  align-items: flex-end;
  justify-content: center;

  gap: 4px;
`;

const Bar = styled.div`
  width: 45%;

  height: ${({ $height }) => `${$height}%`};

  min-height: ${({ $value }) =>
    $value > 0 ? '4px' : '0px'};

  max-width: 24px;

  background: ${({ $type }) =>
    $type === 'entry'
      ? '#10b981'
      : '#f59e0b'};

  border-radius: 5px 5px 0 0;

  cursor: pointer;

  position: relative;

  transition:
    height 0.3s ease,
    opacity 0.2s ease,
    transform 0.2s ease;

  &:hover {
    opacity: 0.8;
    transform: translateY(-2px);
  }

  &::after {
    content: '${({ $value }) => $value}';

    position: absolute;

    bottom: calc(100% + 5px);
    left: 50%;

    transform: translateX(-50%);

    background: #1f2937;
    color: white;

    font-size: 10px;
    padding: 4px 6px;

    border-radius: 4px;

    white-space: nowrap;

    opacity: 0;

    pointer-events: none;

    transition: opacity 0.2s ease;

    z-index: 10;
  }

  &:hover::after {
    opacity: 1;
  }
`;

const BarLabel = styled.div`
  font-size: 10px;

  color: #6b7280;

  text-align: center;

  white-space: nowrap;
`;

const Legend = styled.div`
  display: flex;

  justify-content: center;

  gap: 24px;

  margin-top: 16px;

  flex-wrap: wrap;
`;

const LegendItem = styled.div`
  display: flex;

  align-items: center;

  gap: 6px;

  font-size: 12px;

  color: #6b7280;
`;

const LegendDot = styled.span`
  width: 10px;
  height: 10px;

  border-radius: 3px;

  background: ${({ $color }) => $color};
`;

const EmptyState = styled.div`
  text-align: center;

  padding: 40px 20px;

  color: #6b7280;

  p {
    margin: 8px 0 0;

    font-size: 14px;
  }
`;

const Summary = styled.div`
  display: flex;

  justify-content: space-around;

  gap: 16px;

  margin-top: 20px;

  padding-top: 16px;

  border-top: 1px solid #f3f4f6;

  @media (max-width: 600px) {
    flex-direction: column;
  }
`;

const SummaryItem = styled.div`
  display: flex;

  align-items: center;

  justify-content: center;

  gap: 8px;

  font-size: 13px;

  color: #6b7280;
`;

const SummaryValue = styled.span`
  font-weight: 700;

  color: #1f2937;
`;

// ============================================================
// HELPERS
// ============================================================

const toNumber = (value) => {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
};

const formatNumber = (value) => {
  return toNumber(value).toLocaleString('fr-FR');
};

const formatDate = (date) => {
  if (!date) return '';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '';
  }

  return parsedDate.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
  });
};

// ============================================================
// COMPONENT
// ============================================================

const MovementChart = ({ data = [], days = 7 }) => {

  // ----------------------------------------------------------
  // Vérification des données
  // ----------------------------------------------------------

  if (!Array.isArray(data) || data.length === 0) {
    return (
      <Container>
        <Title>
          <TrendingUp size={18} />
          Mouvements
        </Title>

        <EmptyState>
          <TrendingUp size={40} />

          <p>
            Aucune donnée de mouvement disponible
          </p>
        </EmptyState>
      </Container>
    );
  }

  // ----------------------------------------------------------
  // Derniers jours
  // ----------------------------------------------------------

  const displayData = data.slice(-days);

  // ----------------------------------------------------------
  // Valeur maximale
  // ----------------------------------------------------------

  const maxValue = Math.max(
    ...displayData.map((item) =>
      Math.max(
        toNumber(item.entries_quantity),
        toNumber(item.outputs_quantity)
      )
    ),
    1
  );

  // ----------------------------------------------------------
  // Totaux
  // ----------------------------------------------------------

  const totalEntries = displayData.reduce(
    (total, item) =>
      total + toNumber(item.entries_quantity),
    0
  );

  const totalOutputs = displayData.reduce(
    (total, item) =>
      total + toNumber(item.outputs_quantity),
    0
  );

  // ----------------------------------------------------------
  // Render
  // ----------------------------------------------------------

  return (
    <Container>

      {/* ================================================== */}
      {/* TITRE */}
      {/* ================================================== */}

      <Title>
        <TrendingUp size={18} />

        Mouvements des {displayData.length} derniers jours
      </Title>

      {/* ================================================== */}
      {/* GRAPHIQUE */}
      {/* ================================================== */}

      <ChartContainer>

        {displayData.map((item, index) => {

          const entries = toNumber(
            item.entries_quantity
          );

          const outputs = toNumber(
            item.outputs_quantity
          );

          const entryHeight =
            (entries / maxValue) * 100;

          const outputHeight =
            (outputs / maxValue) * 100;

          return (
            <DayWrapper key={`${item.date}-${index}`}>

              {/* Barres */}
              <Bars>

                {/* Entrées */}
                <Bar
                  $height={entryHeight}
                  $value={entries}
                  $type="entry"
                  title={`Entrées : ${formatNumber(entries)}`}
                />

                {/* Sorties */}
                <Bar
                  $height={outputHeight}
                  $value={outputs}
                  $type="output"
                  title={`Sorties : ${formatNumber(outputs)}`}
                />

              </Bars>

              {/* Date */}
              <BarLabel>
                {formatDate(item.date)}
              </BarLabel>

            </DayWrapper>
          );
        })}

      </ChartContainer>

      {/* ================================================== */}
      {/* LÉGENDE */}
      {/* ================================================== */}

      <Legend>

        <LegendItem>
          <LegendDot $color="#10b981" />

          <ArrowDownToLine size={14} />

          Entrées
        </LegendItem>

        <LegendItem>
          <LegendDot $color="#f59e0b" />

          <ArrowUpFromLine size={14} />

          Sorties
        </LegendItem>

      </Legend>

      {/* ================================================== */}
      {/* RÉSUMÉ */}
      {/* ================================================== */}

      <Summary>

        <SummaryItem>

          <ArrowDownToLine
            size={16}
            color="#10b981"
          />

          Entrées :

          <SummaryValue>
            {formatNumber(totalEntries)}
          </SummaryValue>

        </SummaryItem>

        <SummaryItem>

          <ArrowUpFromLine
            size={16}
            color="#f59e0b"
          />

          Sorties :

          <SummaryValue>
            {formatNumber(totalOutputs)}
          </SummaryValue>

        </SummaryItem>

      </Summary>

    </Container>
  );
};

export default MovementChart;