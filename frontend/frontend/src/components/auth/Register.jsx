import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { useAuth } from '../../context/AuthContext';
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  UserPlus,
  Phone,
  Package,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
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
    transform: translateX(-7px);
  }

  40% {
    transform: translateX(7px);
  }

  60% {
    transform: translateX(-5px);
  }

  80% {
    transform: translateX(5px);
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
    padding: 24px;
    justify-content: center;
  }
`;

/* =========================================================
   LEFT BRAND SECTION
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
    linear-gradient(
      145deg,
      #0f172a 0%,
      #172554 50%,
      #1d4ed8 100%
    );

  @media (max-width: 900px) {
    display: none;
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

  margin-bottom: 50px;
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
  max-width: 480px;

  margin: 0;

  color: rgba(255, 255, 255, 0.72);

  font-size: 17px;
  line-height: 1.7;
`;

const Features = styled.div`
  display: grid;
  gap: 18px;

  margin-top: 42px;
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

/* =========================================================
   RIGHT SECTION
========================================================= */

const RegisterSection = styled.section`
  flex: 1;
  min-height: 100vh;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 35px 30px;

  background: white;

  @media (max-width: 900px) {
    min-height: calc(100vh - 48px);
    padding: 25px 10px;

    background: #f8fafc;
  }
`;

const RegisterContainer = styled.div`
  width: 100%;
  max-width: 470px;

  animation: ${fadeUp} 0.6s ease forwards;
`;

const MobileBrand = styled.div`
  display: none;

  @media (max-width: 900px) {
    display: flex;

    align-items: center;
    justify-content: center;

    gap: 10px;

    margin-bottom: 30px;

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

      background: linear-gradient(
        135deg,
        #2563eb,
        #1d4ed8
      );

      svg {
        color: white;
      }
    }
  }
`;

/* =========================================================
   HEADER
========================================================= */

const Header = styled.header`
  margin-bottom: 28px;
`;

const HeaderTitle = styled.h1`
  margin: 0;

  color: #0f172a;

  font-size: 30px;
  line-height: 1.2;

  font-weight: 800;

  letter-spacing: -0.8px;
`;

const HeaderSubtitle = styled.p`
  margin: 9px 0 0;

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

  gap: 17px;
`;

const NameRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;

  gap: 14px;

  @media (max-width: 500px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;

  gap: 7px;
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

    left: 14px;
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
  height: 48px;

  box-sizing: border-box;

  padding: 0 46px 0 43px;

  border: 1px solid
    ${({ $error }) =>
      $error ? '#ef4444' : '#cbd5e1'};

  border-radius: 9px;

  background: ${({ $error }) =>
    $error ? '#fff7f7' : '#ffffff'};

  color: #0f172a;

  font-family: inherit;

  font-size: 14px;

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

const PasswordToggle = styled.button`
  position: absolute;

  right: 10px;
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
   PASSWORD STATUS
========================================================= */

const PasswordHint = styled.div`
  display: flex;
  align-items: center;

  gap: 6px;

  margin-top: 2px;

  color: ${({ $valid }) =>
    $valid ? '#16a34a' : '#94a3b8'};

  font-size: 11px;

  svg {
    flex-shrink: 0;
  }
`;

/* =========================================================
   ERROR
========================================================= */

const ErrorMessage = styled.div`
  display: flex;
  align-items: flex-start;

  gap: 9px;

  padding: 11px 13px;

  border: 1px solid #fecaca;

  border-radius: 9px;

  background: #fef2f2;

  color: #b91c1c;

  font-size: 13px;
  line-height: 1.5;

  animation:
    ${fadeIn} 0.25s ease,
    ${shake} 0.4s ease;

  svg {
    flex-shrink: 0;

    margin-top: 1px;

    color: #dc2626;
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

  margin-top: 4px;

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
    box-shadow 0.2s ease;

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

    border: 2px solid
      rgba(255, 255, 255, 0.35);

    border-top-color: white;

    border-radius: 50%;

    animation: ${spin} 0.7s linear infinite;
  }
`;

/* =========================================================
   LOGIN LINK
========================================================= */

const LoginLink = styled.div`
  display: flex;
  justify-content: center;

  margin-top: 20px;

  color: #64748b;

  font-size: 13px;

  a {
    margin-left: 5px;

    color: #2563eb;

    font-weight: 700;

    text-decoration: none;

    &:hover {
      color: #1d4ed8;

      text-decoration: underline;
    }
  }
`;

/* =========================================================
   FOOTER
========================================================= */

const Footer = styled.footer`
  margin-top: 28px;

  text-align: center;

  color: #94a3b8;

  font-size: 11px;
`;

/* =========================================================
   COMPONENT
========================================================= */

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    password: '',
    confirm_password: '',
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  /* =======================================================
     CHANGE
  ======================================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError('');
    }
  };

  /* =======================================================
     VALIDATION
  ======================================================= */

  const validate = () => {
    const email = formData.email.trim();
    const firstName =
      formData.first_name.trim();
    const lastName =
      formData.last_name.trim();

    if (!email) {
      return 'L’adresse email est requise.';
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return 'Veuillez entrer une adresse email valide.';
    }

    if (!firstName) {
      return 'Le prénom est requis.';
    }

    if (!lastName) {
      return 'Le nom est requis.';
    }

    if (!formData.password) {
      return 'Le mot de passe est requis.';
    }

    if (formData.password.length < 6) {
      return (
        'Le mot de passe doit contenir au moins 6 caractères.'
      );
    }

    if (!formData.confirm_password) {
      return 'Veuillez confirmer votre mot de passe.';
    }

    if (
      formData.password !==
      formData.confirm_password
    ) {
      return 'Les mots de passe ne correspondent pas.';
    }

    return null;
  };

  /* =======================================================
     SUBMIT
  ======================================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      /*
       * Appel réel de votre AuthContext.
       *
       * Votre AuthContext doit normalement avoir :
       *
       * register(formData)
       *
       */

      const result = await register(formData);

      if (result?.success) {
        navigate('/login');
      } else {
        setError(
          result?.error ||
            'Impossible de créer le compte.'
        );
      }
    } catch (err) {
      console.error(
        'Registration error:',
        err
      );

      setError(
        'Une erreur est survenue. Veuillez réessayer.'
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordValid =
    formData.password.length >= 6;

  const passwordsMatch =
    formData.confirm_password &&
    formData.password ===
      formData.confirm_password;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <Page>

      {/* =================================================
          BRAND
      ================================================= */}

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

              <span>
                STOCK MANAGEMENT
              </span>
            </BrandName>
          </BrandHeader>

          <BrandTitle>
            Créez votre espace
            <br />
            de gestion.
          </BrandTitle>

          <BrandDescription>
            Rejoignez FOMI et centralisez la gestion
            de vos produits, fournisseurs et mouvements
            de stock dans une seule plateforme.
          </BrandDescription>

          <Features>

            <Feature>
              <CheckCircle2 size={19} />
              Gestion centralisée du stock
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
              Plateforme sécurisée
            </Feature>

          </Features>

        </BrandContent>
      </BrandSection>

      {/* =================================================
          REGISTER
      ================================================= */}

      <RegisterSection>

        <RegisterContainer>

          {/* MOBILE BRAND */}

          <MobileBrand>

            <div className="icon">
              <Package size={22} />
            </div>

            <strong>
              FOMI
            </strong>

          </MobileBrand>

          {/* HEADER */}

          <Header>

            <HeaderTitle>
              Créer un compte
            </HeaderTitle>

            <HeaderSubtitle>
              Renseignez vos informations pour
              créer votre espace FOMI.
            </HeaderSubtitle>

          </Header>

          {/* FORM */}

          <Form onSubmit={handleSubmit}>

            {/* NOM / PRENOM */}

            <NameRow>

              <FormGroup>

                <Label htmlFor="first_name">
                  <User size={15} />
                  Prénom
                </Label>

                <InputWrapper>

                  <User
                    className="input-icon"
                    size={18}
                  />

                  <Input
                    id="first_name"
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    placeholder="Jean claude"
                    $error={!!error}
                    disabled={loading}
                    autoComplete="given-name"
                  />

                </InputWrapper>

              </FormGroup>

              <FormGroup>

                <Label htmlFor="last_name">
                  <User size={15} />
                  Nom
                </Label>

                <InputWrapper>

                  <User
                    className="input-icon"
                    size={18}
                  />

                  <Input
                    id="last_name"
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    placeholder="kaaramo"
                    $error={!!error}
                    disabled={loading}
                    autoComplete="family-name"
                  />

                </InputWrapper>

              </FormGroup>

            </NameRow>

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
                  placeholder="jean@gmail.com"
                  $error={!!error}
                  disabled={loading}
                  autoComplete="email"
                />

              </InputWrapper>

            </FormGroup>

            {/* TELEPHONE */}

            <FormGroup>

              <Label htmlFor="phone">
                <Phone size={15} />
                Téléphone
              </Label>

              <InputWrapper>

                <Phone
                  className="input-icon"
                  size={18}
                />

                <Input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+257 68503468"
                  disabled={loading}
                  autoComplete="tel"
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
                  placeholder="••••••••"
                  $error={!!error}
                  disabled={loading}
                  autoComplete="new-password"
                />

                <PasswordToggle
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
                </PasswordToggle>

              </InputWrapper>

              <PasswordHint
                $valid={passwordValid}
              >
                <CheckCircle2 size={13} />

                {passwordValid
                  ? 'Mot de passe suffisamment long'
                  : 'Minimum 6 caractères'}
              </PasswordHint>

            </FormGroup>

            {/* CONFIRM PASSWORD */}

            <FormGroup>

              <Label htmlFor="confirm_password">
                <Lock size={15} />
                Confirmer le mot de passe
              </Label>

              <InputWrapper>

                <Lock
                  className="input-icon"
                  size={18}
                />

                <Input
                  id="confirm_password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  name="confirm_password"
                  value={
                    formData.confirm_password
                  }
                  onChange={handleChange}
                  placeholder="••••••••"
                  $error={
                    !!formData.confirm_password &&
                    !passwordsMatch
                  }
                  disabled={loading}
                  autoComplete="new-password"
                />

              </InputWrapper>

              {formData.confirm_password && (
                <PasswordHint
                  $valid={passwordsMatch}
                >
                  <CheckCircle2 size={13} />

                  {passwordsMatch
                    ? 'Les mots de passe correspondent'
                    : 'Les mots de passe ne correspondent pas'}
                </PasswordHint>
              )}

            </FormGroup>

            {/* ERROR */}

            {error && (
              <ErrorMessage role="alert">

                <AlertCircle size={18} />

                <span>
                  {error}
                </span>

              </ErrorMessage>
            )}

            {/* SUBMIT */}

            <SubmitButton
              type="submit"
              disabled={loading}
            >

              {loading ? (
                <>
                  <span className="spinner" />

                  Création du compte...
                </>
              ) : (
                <>
                  <UserPlus size={18} />

                  Créer mon compte

                  <ArrowRight size={16} />
                </>
              )}

            </SubmitButton>

          </Form>

          {/* LOGIN */}

          <LoginLink>

            Vous avez déjà un compte ?

            <Link to="/login">
              Se connecter
            </Link>

          </LoginLink>

          {/* FOOTER */}

          <Footer>
            © {new Date().getFullYear()} FOMI —
            Gestion de stock
          </Footer>

        </RegisterContainer>

      </RegisterSection>

    </Page>
  );
};

export default Register;