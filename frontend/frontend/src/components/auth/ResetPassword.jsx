import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import styled from 'styled-components';
import { Eye, EyeOff, Lock, CheckCircle, ArrowLeft } from 'lucide-react';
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

const PasswordToggle = styled.button`
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  padding: 4px;
  
  &:hover {
    color: #6b7280;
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

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    password: '',
    confirm_password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Récupérer le token depuis l'URL
  const searchParams = new URLSearchParams(location.search);
  const token = searchParams.get('token');
  const uid = searchParams.get('uid');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const validate = () => {
    if (!formData.password) return 'Le mot de passe est requis';
    if (formData.password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
    if (formData.password !== formData.confirm_password) return 'Les mots de passe ne correspondent pas';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!token || !uid) {
      setError('Lien de réinitialisation invalide');
      return;
    }

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      await ApiService.post(
        endpoints.AUTH_ENDPOINTS.PASSWORD_RESET_CONFIRM,
        { uid, token, password: formData.password }
      );
      setSuccess(true);
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Container>
        <Card>
          <Logo>
            <h1>Kasaco <span>Fomi</span></h1>
            <p>Mot de passe réinitialisé</p>
          </Logo>
          <SuccessText>
            <CheckCircle size={24} style={{ marginBottom: '8px' }} />
            <br />
            Votre mot de passe a été réinitialisé avec succès.
          </SuccessText>
          <Links style={{ marginTop: '20px' }}>
            <Link to="/login">Se connecter</Link>
          </Links>
        </Card>
      </Container>
    );
  }

  return (
    <Container>
      <Card>
        <Logo>
          <h1>Kasaco <span>Fomi</span></h1>
          <p>Nouveau mot de passe</p>
        </Logo>

        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>Nouveau mot de passe</Label>
            <InputWrapper>
              <Lock className="icon" size={18} />
              <Input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={error ? 'error' : ''}
              />
              <PasswordToggle
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </PasswordToggle>
            </InputWrapper>
          </FormGroup>

          <FormGroup>
            <Label>Confirmer le mot de passe</Label>
            <InputWrapper>
              <Lock className="icon" size={18} />
              <Input
                type={showPassword ? 'text' : 'password'}
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="••••••••"
                className={error ? 'error' : ''}
              />
            </InputWrapper>
          </FormGroup>

          {error && <ErrorText>{error}</ErrorText>}

          <Button type="submit" disabled={loading}>
            <Lock size={18} />
            {loading ? 'En cours...' : 'Réinitialiser'}
          </Button>

          <Links>
            <Link to="/login">
              <ArrowLeft size={16} /> Retour à la connexion
            </Link>
          </Links>
        </Form>
      </Card>
    </Container>
  );
};

export default ResetPassword;
