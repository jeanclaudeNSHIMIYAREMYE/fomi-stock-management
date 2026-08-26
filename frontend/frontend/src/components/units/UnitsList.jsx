import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService } from '../../api';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';

const Container = styled.div`
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
  font-size: 24px;
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 8px 14px;
  gap: 10px;
  min-width: 250px;
  border: 1px solid transparent;
  transition: all 0.2s;
  
  &:focus-within {
    border-color: #3b82f6;
    background: white;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const SearchInput = styled.input`
  border: none;
  background: none;
  outline: none;
  flex: 1;
  font-size: 14px;
  color: #1f2937;
  
  &::placeholder {
    color: #9ca3af;
  }
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => props.$primary && `
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }
  `}
`;

const Table = styled.table`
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
  padding: 60px 20px;
  color: #6b7280;
  
  h3 {
    margin: 0 0 8px;
    color: #1f2937;
  }
  
  p {
    margin: 0;
    font-size: 14px;
  }
`;

const UnitsList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const debouncedSearch = useDebounce(searchTerm, 500);
  const isAdmin = user?.role === 'ADMIN' || user?.is_superuser;

  useEffect(() => {
    fetchUnits();
  }, [debouncedSearch]);

  const fetchUnits = async () => {
    setLoading(true);
    try {
      const params = { search: debouncedSearch };
      const data = await ApiService.get('/api/units/', params);
      
      // Vérifier si les données sont un tableau
      if (Array.isArray(data)) {
        setUnits(data);
      } else if (data && typeof data === 'object' && Array.isArray(data.results)) {
        setUnits(data.results);
      } else {
        setUnits([]);
      }
    } catch (error) {
      console.error('Error fetching units:', error);
      setUnits([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette unité ?')) {
      try {
        await ApiService.delete(`/api/units/${id}/`);
        fetchUnits();
      } catch (error) {
        console.error('Error deleting unit:', error);
      }
    }
  };

  if (loading) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Chargement des unités...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Unités de mesure</Title>
        <Actions>
          <SearchBar>
            <Search size={18} color="#6b7280" />
            <SearchInput 
              placeholder="Rechercher une unité..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchBar>
          {isAdmin && (
            <Button $primary onClick={() => navigate('/units/new')}>
              <Plus size={18} /> Nouvelle unité
            </Button>
          )}
        </Actions>
      </Header>

      {units.length === 0 ? (
        <EmptyState>
          <h3>Aucune unité trouvée</h3>
          <p>{searchTerm ? 'Essayez avec d\'autres mots-clés' : 'Commencez par créer votre première unité'}</p>
        </EmptyState>
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>Symbole</Th>
              <Th>Nom</Th>
              <Th>Description</Th>
              <Th style={{ textAlign: 'right' }}>Actions</Th>
            </tr>
          </Thead>
          <Tbody>
            {units.map((unit) => (
              <tr key={unit.id}>
                <Td><strong>{unit.symbol}</strong></Td>
                <Td>{unit.name}</Td>
                <Td>{unit.description || '-'}</Td>
                <Td style={{ textAlign: 'right' }}>
                  {isAdmin && (
                    <>
                      <button 
                        onClick={() => navigate(`/units/${unit.id}/edit`)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f59e0b', padding: '4px 8px' }}
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(unit.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '4px 8px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </Td>
              </tr>
            ))}
          </Tbody>
        </Table>
      )}
    </Container>
  );
};

export default UnitsList;
