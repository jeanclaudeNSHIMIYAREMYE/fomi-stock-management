import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styled from 'styled-components';

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const Card = styled.div`
  background: white;
  border-radius: 16px;
  padding: 40px;
  text-align: center;
  max-width: 420px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
`;

const Spinner = styled.div`
  width: 40px;
  height: 40px;
  margin: 0 auto 16px;
  border: 4px solid #f3f4f6;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const Logout = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const performLogout = async () => {
      await logout();
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    };
    performLogout();
  }, []);

  return (
    <Container>
      <Card>
        <Spinner />
        <h2 style={{ color: '#1f2937', margin: '0 0 8px' }}>Déconnexion en cours...</h2>
        <p style={{ color: '#6b7280', margin: 0 }}>Vous allez être redirigé vers la page de connexion</p>
      </Card>
    </Container>
  );
};

export default Logout;