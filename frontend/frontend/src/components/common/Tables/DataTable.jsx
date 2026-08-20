import React from 'react';
import styled from 'styled-components';

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Thead = styled.thead`
  background: #f9fafb;
  border-bottom: 2px solid #e5e7eb;
`;

const Th = styled.th`
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #4b5563;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const Tbody = styled.tbody`
  tr {
    border-bottom: 1px solid #f3f4f6;
    transition: background 0.15s;
    
    &:hover {
      background: #f9fafb;
    }
  }
`;

const Td = styled.td`
  padding: 12px 16px;
  color: #1f2937;
  font-size: 14px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px;
  color: #6b7280;
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 40px;
  color: #6b7280;
`;

const DataTable = ({ 
  columns, 
  data, 
  loading = false, 
  emptyMessage = 'Aucune donnée disponible',
  onRowClick 
}) => {
  if (loading) {
    return <LoadingState>Chargement...</LoadingState>;
  }

  if (!data || data.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>;
  }

  return (
    <TableWrapper>
      <StyledTable>
        <Thead>
          <tr>
            {columns.map((col, index) => (
              <Th key={index}>{col.header}</Th>
            ))}
          </tr>
        </Thead>
        <Tbody>
          {data.map((row, rowIndex) => (
            <tr 
              key={rowIndex} 
              onClick={() => onRowClick && onRowClick(row)}
              style={{ cursor: onRowClick ? 'pointer' : 'default' }}
            >
              {columns.map((col, colIndex) => (
                <Td key={colIndex}>
                  {typeof col.accessor === 'function' 
                    ? col.accessor(row) 
                    : row[col.accessor]}
                </Td>
              ))}
            </tr>
          ))}
        </Tbody>
      </StyledTable>
    </TableWrapper>
  );
};

export default DataTable;