import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { ApiService, endpoints } from '../../api';

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
`;

const Card = styled.div`
  background: white;
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
`;

const Logo = styled.div`
  text-align: center;
  margin-bottom: 32px;
  
  h1 {
    font-size: 28px;
    font-weight: 700;
    color: #1f2937;
    margin: 0;
    
    span {
      color: #667eea;
    }
  }
  
  p {
    color: #6b7280;
    margin: 8px 0 0;
    font-size: 14px;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #374151;
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  
  .icon {
    position: absolute;
    left: 12px;
    color: #9ca3af;
  }
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 12px 12px 40px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
  
  &.error {
    border-color: #ef4444;
  }
`;

const ErrorText = styled.span`
  color: #ef4444;
  font-size: 13px;
`;

const SuccessText = styled.div`
  color: #10b981;
  font-size: 14px;
  text-align: center;
  padding: 12px;
  background: #f0fdf4;
  border-radius: 8px;
  border: 1px solid #bbf7d0;
`;

const Button = styled.button`
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Links = styled.div`
  text-align: center;
  margin-top: 16px;
  
  a {
    color: #667eea;
    text-decoration: none;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setError('Veuillez saisir votre email');
      return;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Email invalide');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await ApiService.post(
        endpoints.AUTH_ENDPOINTS.PASSWORD_RESET,
        { email }
      );
      setSuccess(true);
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Card>
        <Logo>
          <h1><span>FOMI</span></h1>
          <p>Réinitialisation du mot de passe</p>
        </Logo>

        {success ? (
          <>
            <SuccessText>
              Un email de réinitialisation a été envoyé à <strong>{email}</strong>.
              <br />
              Veuillez vérifier votre boîte de réception.
            </SuccessText>
            <Links style={{ marginTop: '20px' }}>
              <Link to="/login">Retour à la connexion</Link>
            </Links>
          </>
        ) : (
          <Form onSubmit={handleSubmit}>
            <p style={{ color: '#6b7280', fontSize: '14px', textAlign: 'center' }}>
              Entrez votre email pour recevoir un lien de réinitialisation
            </p>

            <FormGroup>
              <Label>Email</Label>
              <InputWrapper>
                <Mail className="icon" size={18} />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="email@exemple.com"
                  className={error ? 'error' : ''}
                />
              </InputWrapper>
              {error && <ErrorText>{error}</ErrorText>}
            </FormGroup>

            <Button type="submit" disabled={loading}>
              <Send size={18} />
              {loading ? 'Envoi...' : 'Envoyer'}
            </Button>

            <Links>
              <Link to="/login">
                <ArrowLeft size={16} /> Retour à la connexion
              </Link>
            </Links>
          </Form>
        )}
      </Card>
    </Container>
  );
};

export default ForgotPassword;
