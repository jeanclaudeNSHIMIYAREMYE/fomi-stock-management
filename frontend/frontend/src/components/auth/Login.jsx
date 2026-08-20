import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { useAuth } from '../../context/AuthContext';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  LogIn,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Package,
  ArrowRight,
} from 'lucide-react';

/* =========================================================
   ANIMATIONS
========================================================= */

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(18px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const shake = keyframes`
  0%,
  100% {
    transform: translateX(0);
  }

  20% {
    transform: translateX(-8px);
  }

  40% {
    transform: translateX(8px);
  }

  60% {
    transform: translateX(-6px);
  }

  80% {
    transform: translateX(6px);
  }
`;

/* =========================================================
   PAGE
========================================================= */

const Page = styled.main`
  min-height: 100vh;
  width: 100%;
  display: flex;
  background: #f8fafc;
  color: #0f172a;

  @media (max-width: 900px) {
    justify-content: center;
    padding: 24px;
  }
`;

/* =========================================================
   LEFT SIDE
========================================================= */

const BrandSection = styled.section`
  width: 52%;
  min-height: 100vh;
  position: relative;
  overflow: hidden;

  display: flex;
  align-items: center;
  justify-content: center;

  background:
    radial-gradient(
      circle at 20% 20%,
      rgba(59, 130, 246, 0.35),
      transparent 35%
    ),
    radial-gradient(
      circle at 80% 80%,
      rgba(37, 99, 235, 0.25),
      transparent 35%
    ),
    linear-gradient(145deg, #0f172a 0%, #172554 50%, #1d4ed8 100%);

  @media (max-width: 900px) {
    display: none;
  }
`;

const BrandContent = styled.div`
  width: min(520px, 80%);
  position: relative;
  z-index: 2;
  color: white;
  animation: ${fadeUp} 0.7s ease forwards;
`;

const BrandHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 55px;
`;

const BrandIcon = styled.div`
  width: 52px;
  height: 52px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 14px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);

  backdrop-filter: blur(10px);

  svg {
    color: white;
  }
`;

const BrandName = styled.div`
  display: flex;
  flex-direction: column;

  strong {
    font-size: 25px;
    font-weight: 800;
    letter-spacing: -0.5px;
  }

  span {
    margin-top: 2px;
    color: rgba(255, 255, 255, 0.65);
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.5px;
  }
`;

const BrandTitle = styled.h2`
  margin: 0 0 20px;

  font-size: clamp(38px, 4vw, 58px);
  line-height: 1.05;
  letter-spacing: -2px;
  font-weight: 800;
`;

const BrandDescription = styled.p`
  margin: 0;
  max-width: 480px;

  color: rgba(255, 255, 255, 0.72);
  font-size: 17px;
  line-height: 1.7;
`;

const Features = styled.div`
  display: grid;
  gap: 18px;
  margin-top: 45px;
`;

const Feature = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;

  color: rgba(255, 255, 255, 0.88);
  font-size: 14px;
  font-weight: 500;

  svg {
    flex-shrink: 0;
    color: #93c5fd;
  }
`;

const DecorativeCircle = styled.div`
  position: absolute;
  border-radius: 50%;
  pointer-events: none;

  &:nth-child(1) {
    width: 420px;
    height: 420px;
    top: -180px;
    right: -180px;

    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  &:nth-child(2) {
    width: 600px;
    height: 600px;
    bottom: -350px;
    left: -300px;

    border: 1px solid rgba(255, 255, 255, 0.06);
  }
`;

/* =========================================================
   RIGHT SIDE
========================================================= */

const LoginSection = styled.section`
  flex: 1;
  min-height: 100vh;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 40px 30px;

  background: #ffffff;

  @media (max-width: 900px) {
    min-height: calc(100vh - 48px);
    padding: 30px 10px;
    background: #f8fafc;
  }
`;

const LoginContainer = styled.div`
  width: 100%;
  max-width: 430px;

  animation: ${fadeUp} 0.6s ease forwards;
`;

const MobileBrand = styled.div`
  display: none;

  @media (max-width: 900px) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-bottom: 35px;

    strong {
      font-size: 24px;
      font-weight: 800;
      color: #0f172a;
    }

    .icon {
      width: 42px;
      height: 42px;

      display: flex;
      align-items: center;
      justify-content: center;

      border-radius: 11px;
      background: linear-gradient(135deg, #2563eb, #1d4ed8);

      svg {
        color: white;
      }
    }
  }
`;

const Header = styled.header`
  margin-bottom: 32px;
`;

const HeaderTitle = styled.h1`
  margin: 0;

  color: #0f172a;
  font-size: 32px;
  line-height: 1.2;
  font-weight: 800;
  letter-spacing: -0.8px;
`;

const HeaderSubtitle = styled.p`
  margin: 10px 0 0;

  color: #64748b;
  font-size: 14px;
  line-height: 1.6;
`;

/* =========================================================
   FORM
========================================================= */

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 22px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  display: flex;
  align-items: center;
  gap: 7px;

  color: #334155;
  font-size: 13px;
  font-weight: 700;

  svg {
    color: #64748b;
  }
`;

const InputWrapper = styled.div`
  position: relative;

  .input-icon {
    position: absolute;
    left: 15px;
    top: 50%;
    transform: translateY(-50%);

    color: #94a3b8;
    pointer-events: none;

    transition: color 0.2s ease;
  }

  &:focus-within .input-icon {
    color: #2563eb;
  }
`;

const Input = styled.input`
  width: 100%;
  box-sizing: border-box;

  height: 50px;

  padding: 0 48px 0 45px;

  border: 1px solid
    ${({ $error }) => ($error ? '#ef4444' : '#cbd5e1')};

  border-radius: 10px;

  background: ${({ $error }) =>
    $error ? '#fff7f7' : '#ffffff'};

  color: #0f172a;

  font-size: 14px;
  font-family: inherit;

  outline: none;

  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;

  &:hover:not(:disabled) {
    border-color: ${({ $error }) =>
      $error ? '#ef4444' : '#94a3b8'};
  }

  &:focus {
    border-color: #2563eb;
    background: #ffffff;

    box-shadow:
      0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  &::placeholder {
    color: #94a3b8;
  }

  &:disabled {
    background: #f1f5f9;
    cursor: not-allowed;
  }
`;

const PasswordButton = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;

  transform: translateY(-50%);

  width: 34px;
  height: 34px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: none;
  border-radius: 7px;

  background: transparent;
  color: #94a3b8;

  cursor: pointer;

  transition: all 0.2s ease;

  &:hover {
    color: #334155;
    background: #f1f5f9;
  }

  &:focus-visible {
    outline: 2px solid #2563eb;
    outline-offset: 2px;
  }
`;

/* =========================================================
   MESSAGES
========================================================= */

const Message = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;

  padding: 12px 14px;

  border-radius: 9px;

  font-size: 13px;
  line-height: 1.5;

  animation: ${fadeIn} 0.25s ease;

  svg {
    flex-shrink: 0;
    margin-top: 1px;
  }
`;

const ErrorMessage = styled(Message)`
  color: #b91c1c;
  background: #fef2f2;
  border: 1px solid #fecaca;

  svg {
    color: #dc2626;
  }
`;

const SuccessMessage = styled(Message)`
  color: #166534;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;

  svg {
    color: #16a34a;
  }
`;

/* =========================================================
   BUTTON
========================================================= */

const SubmitButton = styled.button`
  width: 100%;
  height: 50px;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;

  margin-top: 3px;

  border: none;
  border-radius: 10px;

  background: linear-gradient(
    135deg,
    #2563eb 0%,
    #1d4ed8 100%
  );

  color: white;

  font-family: inherit;
  font-size: 14px;
  font-weight: 700;

  cursor: pointer;

  box-shadow:
    0 5px 15px rgba(37, 99, 235, 0.2);

  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);

    box-shadow:
      0 8px 20px rgba(37, 99, 235, 0.28);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid rgba(37, 99, 235, 0.25);
    outline-offset: 2px;
  }

  .spinner {
    width: 17px;
    height: 17px;

    border: 2px solid rgba(255, 255, 255, 0.35);
    border-top-color: white;

    border-radius: 50%;

    animation: ${spin} 0.7s linear infinite;
  }
`;

/* =========================================================
   LINKS
========================================================= */

const BottomLinks = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-top: 18px;

  @media (max-width: 430px) {
    flex-direction: column;
    gap: 12px;
  }

  a {
    color: #64748b;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;

    transition: color 0.2s ease;

    &:hover {
      color: #2563eb;
    }
  }

  .register {
    color: #2563eb;

    &:hover {
      color: #1d4ed8;
    }
  }
`;

/* =========================================================
   DIVIDER
========================================================= */

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;

  margin: 30px 0 20px;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: #e2e8f0;
  }

  span {
    color: #94a3b8;
    font-size: 12px;
    font-weight: 600;
  }
`;

/* =========================================================
   DEMO
========================================================= */

const DemoBox = styled.div`
  padding: 14px;

  border: 1px dashed #cbd5e1;
  border-radius: 10px;

  background: #f8fafc;

  text-align: center;

  animation: ${fadeIn} 0.5s ease;
`;

const DemoText = styled.p`
  margin: 0;

  color: #64748b;
  font-size: 12px;
  line-height: 1.5;
`;

const DemoButton = styled.button`
  margin-top: 7px;

  display: inline-flex;
  align-items: center;
  gap: 5px;

  padding: 0;

  border: none;
  background: transparent;

  color: #2563eb;

  font-family: inherit;
  font-size: 12px;
  font-weight: 700;

  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

/* =========================================================
   FOOTER
========================================================= */

const Footer = styled.footer`
  margin-top: 30px;

  text-align: center;

  color: #94a3b8;
  font-size: 11px;
`;

/* =========================================================
   COMPONENT
========================================================= */

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  /* =======================================================
     ERROR AUTO CLEAR
  ======================================================= */

  useEffect(() => {
    if (!error) return;

    const timer = setTimeout(() => {
      setError('');
    }, 5000);

    return () => clearTimeout(timer);
  }, [error]);

  /* =======================================================
     INPUT CHANGE
  ======================================================= */

  const handleChange = useCallback(
    (e) => {
      const { name, value } = e.target;

      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      if (error) {
        setError('');
      }

      if (success) {
        setSuccess(false);
      }
    },
    [error, success]
  );

  /* =======================================================
     SUBMIT
  ======================================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email.trim())) {
      setError(
        'Veuillez entrer une adresse email valide.'
      );
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const result = await login(
        formData.email.trim(),
        formData.password
      );

      if (result?.success) {
        setSuccess(true);

        setTimeout(() => {
          navigate('/dashboard');
        }, 700);
      } else {
        setError(
          result?.error ||
            'Email ou mot de passe incorrect.'
        );

        const card =
          document.querySelector('.login-container');

        if (card) {
          card.style.animation = `${shake} 0.45s ease`;

          setTimeout(() => {
            card.style.animation = '';
          }, 450);
        }
      }
    } catch (err) {
      console.error('Login error:', err);

      setError(
        'Une erreur est survenue. Veuillez réessayer.'
      );
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     DEMO CREDENTIALS
  ======================================================= */

  const fillDemoCredentials = useCallback(() => {
    setFormData({
      email: 'admin@example.com',
      password: 'admin123',
    });

    setError('');
    setSuccess(false);
  }, []);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <Page>
      {/* ===================================================
          LEFT BRAND SECTION
      =================================================== */}

      <BrandSection>
        <DecorativeCircle />
        <DecorativeCircle />

        <BrandContent>
          <BrandHeader>
            <BrandIcon>
              <Package size={27} />
            </BrandIcon>

            <BrandName>
              <strong>FOMI</strong>
              <span>STOCK MANAGEMENT</span>
            </BrandName>
          </BrandHeader>

          <BrandTitle>
            Gérez votre stock
            <br />
            avec simplicité.
          </BrandTitle>

          <BrandDescription>
            Une solution moderne et centralisée pour
            gérer vos produits, fournisseurs, mouvements
            de stock et opérations quotidiennes.
          </BrandDescription>

          <Features>
            <Feature>
              <CheckCircle2 size={19} />
              Gestion des produits et catégories
            </Feature>

            <Feature>
              <CheckCircle2 size={19} />
              Suivi des entrées et sorties
            </Feature>

            <Feature>
              <CheckCircle2 size={19} />
              Gestion des fournisseurs
            </Feature>

            <Feature>
              <ShieldCheck size={19} />
              Accès sécurisé selon les rôles
            </Feature>
          </Features>
        </BrandContent>
      </BrandSection>

      {/* ===================================================
          LOGIN SECTION
      =================================================== */}

      <LoginSection>
        <LoginContainer className="login-container">
          <MobileBrand>
            <div className="icon">
              <Package size={22} />
            </div>

            <strong>FOMI</strong>
          </MobileBrand>

          <Header>
            <HeaderTitle>
              Bienvenue 👋
            </HeaderTitle>

            <HeaderSubtitle>
              Connectez-vous à votre espace de gestion.
            </HeaderSubtitle>
          </Header>

          <Form onSubmit={handleSubmit}>
            {/* EMAIL */}

            <FormGroup>
              <Label htmlFor="email">
                <Mail size={15} />
                Adresse email
              </Label>

              <InputWrapper>
                <Mail
                  className="input-icon"
                  size={18}
                />

                <Input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="exemple@entreprise.com"
                  $error={!!error}
                  disabled={loading}
                  autoComplete="email"
                />
              </InputWrapper>
            </FormGroup>

            {/* PASSWORD */}

            <FormGroup>
              <Label htmlFor="password">
                <Lock size={15} />
                Mot de passe
              </Label>

              <InputWrapper>
                <Lock
                  className="input-icon"
                  size={18}
                />

                <Input
                  id="password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Votre mot de passe"
                  $error={!!error}
                  disabled={loading}
                  autoComplete="current-password"
                />

                <PasswordButton
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (prev) => !prev
                    )
                  }
                  aria-label={
                    showPassword
                      ? 'Masquer le mot de passe'
                      : 'Afficher le mot de passe'
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </PasswordButton>
              </InputWrapper>
            </FormGroup>

            {/* ERROR */}

            {error && (
              <ErrorMessage role="alert">
                <AlertCircle size={18} />

                <span>{error}</span>
              </ErrorMessage>
            )}

            {/* SUCCESS */}

            {success && (
              <SuccessMessage role="status">
                <CheckCircle2 size={18} />

                <span>
                  Connexion réussie. Redirection...
                </span>
              </SuccessMessage>
            )}

            {/* BUTTON */}

            <SubmitButton
              type="submit"
              disabled={loading || success}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Connexion...
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Se connecter
                  <ArrowRight size={16} />
                </>
              )}
            </SubmitButton>
          </Form>

          {/* LINKS */}

          <BottomLinks>
            <Link to="/forgot-password">
              Mot de passe oublié ?
            </Link>

            <Link
              to="/register"
              className="register"
            >
              Créer un compte
            </Link>
          </BottomLinks>

          {/* DEMO */}

          <Divider>
            <span>ACCÈS RAPIDE</span>
          </Divider>

          <DemoBox>
            <DemoText>
              Vous utilisez l'environnement de démonstration ?
            </DemoText>

            <DemoButton
              type="button"
              onClick={fillDemoCredentials}
            >
              Remplir les identifiants
              <ArrowRight size={13} />
            </DemoButton>
          </DemoBox>

          <Footer>
            © {new Date().getFullYear()} FOMI —
            Gestion de stock
          </Footer>
        </LoginContainer>
      </LoginSection>
    </Page>
  );
};

export default Login;