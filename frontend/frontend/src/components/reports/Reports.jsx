import React, { useState } from 'react';
import styled from 'styled-components';
import { Download, FileBarChart } from 'lucide-react';
import { axiosInstance, REPORT_ENDPOINTS } from '../../api';

const Container = styled.main`
  padding: 24px;
  max-width: 960px;
`;

const Card = styled.section`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 24px;
  margin-top: 20px;
`;

const Button = styled.button`
  margin: 8px 8px 0 0;
  border: 0;
  border-radius: 8px;
  padding: 10px 14px;
  background: #4f46e5;
  color: #fff;
  cursor: pointer;
  &:disabled { opacity: .6; cursor: wait; }
`;

const Field = styled.input`
  margin: 8px 8px 0 0;
  padding: 9px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
`;

const Reports = () => {
  const [loading, setLoading] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const download = async (endpoint, format, name) => {
    setLoading(`${name}-${format}`);
    try {
      const response = await axiosInstance.get(endpoint, {
        params: { format, start_date: startDate || undefined, end_date: endDate || undefined },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${name}.${format}`;
      link.click();
      URL.revokeObjectURL(url);
    } finally {
      setLoading('');
    }
  };

  const buttons = (endpoint, name) => (
    <>
      <Button disabled={!!loading} onClick={() => download(endpoint, 'pdf', name)}>
        <Download size={16} /> Exporter PDF
      </Button>
      <Button disabled={!!loading} onClick={() => download(endpoint, 'xlsx', name)}>
        <Download size={16} /> Exporter Excel
      </Button>
    </>
  );

  return (
    <Container>
      <h1><FileBarChart size={26} /> Rapports</h1>
      <p>Générez des documents PDF ou Excel pour la gestion du stock FOMI.</p>
      <Card>
        <h2>État du stock</h2>
        <p>Quantités disponibles, valeur et statut de chaque produit.</p>
        {buttons(REPORT_ENDPOINTS.STOCK, 'rapport-stock')}
      </Card>
      <Card>
        <h2>Mouvements de stock</h2>
        <p>Filtrez les entrées et sorties par période.</p>
        <Field type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
        <Field type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
        <div>{buttons(REPORT_ENDPOINTS.MOVEMENTS, 'rapport-mouvements')}</div>
      </Card>
    </Container>
  );
};

export default Reports;
