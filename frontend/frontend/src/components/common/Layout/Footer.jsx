import React from 'react';
import { Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';

import {
  Heart,
  ShieldCheck,
  Package,
  ArrowUp,
} from 'lucide-react';

import {
  FaGithub,
  FaTwitter,
  FaLinkedin,
} from 'react-icons/fa';


/* =========================================================
   ANIMATIONS
========================================================= */

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(15px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const heartBeat = keyframes`
  0%, 100% {
    transform: scale(1);
  }

  25% {
    transform: scale(1.18);
  }

  50% {
    transform: scale(1);
  }
`;

const floatIcon = keyframes`
  0%, 100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-3px);
  }
`;

const shimmer = keyframes`
  0% {
    background-position: -200% center;
  }

  100% {
    background-position: 200% center;
  }
`;


/* =========================================================
   FOOTER
========================================================= */

const FooterContainer = styled.footer`
  position: relative;

  width: 100%;
  margin-top: 30px;
  padding: 0;

  background: linear-gradient(
    135deg,
    #ffffff 0%,
    #f8fafc 50%,
    #f1f5f9 100%
  );

  border: 1px solid #e2e8f0;
  border-radius: 16px;

  overflow: hidden;

  box-shadow:
    0 4px 18px rgba(15, 23, 42, 0.04),
    0 1px 3px rgba(15, 23, 42, 0.03);

  animation: ${fadeUp} 0.5s ease;

  box-sizing: border-box;

  &::before {
    content: '';

    position: absolute;

    top: 0;
    left: 0;

    width: 100%;
    height: 3px;

    background: linear-gradient(
      90deg,
      #2563eb,
      #4f46e5,
      #7c3aed,
      #06b6d4
    );

    background-size: 200% auto;

    animation: ${shimmer} 5s linear infinite;
  }
`;


/* =========================================================
   FOOTER MAIN
========================================================= */

const FooterMain = styled.div`
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 25px;

  padding: 22px 26px;

  box-sizing: border-box;

  @media (max-width: 850px) {
    flex-direction: column;

    text-align: center;

    padding: 24px 20px;
  }
`;


/* =========================================================
   BRAND
========================================================= */

const FooterBrand = styled.div`
  display: flex;

  align-items: center;

  gap: 12px;

  min-width: 220px;

  @media (max-width: 850px) {
    justify-content: center;

    min-width: auto;
  }
`;

const BrandIcon = styled.div`
  width: 42px;
  height: 42px;

  display: flex;

  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  border-radius: 11px;

  background: linear-gradient(
    135deg,
    #2563eb,
    #4f46e5
  );

  color: #ffffff;

  box-shadow:
    0 6px 16px rgba(37, 99, 235, 0.25);

  animation: ${floatIcon} 3s ease-in-out infinite;

  svg {
    transition: transform 0.3s ease;
  }

  &:hover svg {
    transform: rotate(-8deg) scale(1.1);
  }
`;

const BrandInfo = styled.div`
  display: flex;

  flex-direction: column;

  align-items: flex-start;

  @media (max-width: 850px) {
    align-items: center;
  }
`;

const BrandName = styled.div`
  font-size: 15px;

  font-weight: 800;

  letter-spacing: -0.02em;

  color: #0f172a;

  white-space: nowrap;

  span {
    background: linear-gradient(
      135deg,
      #2563eb,
      #7c3aed
    );

    -webkit-background-clip: text;
    background-clip: text;

    -webkit-text-fill-color: transparent;
  }

  @media (max-width: 450px) {
    white-space: normal;
  }
`;

const BrandDescription = styled.span`
  margin-top: 3px;

  color: #94a3b8;

  font-size: 10px;

  font-weight: 500;
`;


/* =========================================================
   LINKS
========================================================= */

const FooterLinks = styled.nav`
  display: flex;

  align-items: center;
  justify-content: center;

  gap: 14px;

  flex-wrap: wrap;
`;

const FooterLink = styled(Link)`
  position: relative;

  color: #64748b;

  text-decoration: none;

  font-size: 12px;

  font-weight: 600;

  transition:
    color 0.2s ease,
    transform 0.2s ease;

  &::after {
    content: '';

    position: absolute;

    left: 0;
    bottom: -4px;

    width: 0;
    height: 2px;

    border-radius: 5px;

    background: linear-gradient(
      90deg,
      #2563eb,
      #7c3aed
    );

    transition: width 0.25s ease;
  }

  &:hover {
    color: #2563eb;

    transform: translateY(-1px);

    &::after {
      width: 100%;
    }
  }

  &:focus-visible {
    outline: 2px solid #2563eb;
    outline-offset: 4px;
    border-radius: 3px;
  }
`;

const FooterDivider = styled.span`
  width: 4px;
  height: 4px;

  flex-shrink: 0;

  border-radius: 50%;

  background: #cbd5e1;

  @media (max-width: 450px) {
    display: none;
  }
`;


/* =========================================================
   SOCIAL
========================================================= */

const SocialLinks = styled.div`
  display: flex;

  align-items: center;

  gap: 7px;

  margin-left: 4px;
`;

const SocialLink = styled.a`
  width: 34px;
  height: 34px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 9px;

  background: #ffffff;

  border: 1px solid #e2e8f0;

  color: #64748b;

  text-decoration: none;

  transition:
    color 0.25s ease,
    background 0.25s ease,
    border-color 0.25s ease,
    transform 0.25s ease,
    box-shadow 0.25s ease;

  &:hover {
    color: #ffffff;

    background: linear-gradient(
      135deg,
      #2563eb,
      #4f46e5
    );

    border-color: transparent;

    transform: translateY(-3px);

    box-shadow:
      0 6px 15px rgba(37, 99, 235, 0.25);
  }

  &:active {
    transform: scale(0.92);
  }

  &:focus-visible {
    outline: 2px solid #2563eb;
    outline-offset: 3px;
  }
`;


/* =========================================================
   FOOTER BOTTOM
========================================================= */

const FooterBottom = styled.div`
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 15px;

  padding: 12px 26px;

  background: rgba(241, 245, 249, 0.7);

  border-top: 1px solid #e2e8f0;

  color: #94a3b8;

  font-size: 11px;

  box-sizing: border-box;

  @media (max-width: 650px) {
    flex-direction: column;

    text-align: center;

    padding: 14px 20px;
  }
`;


/* =========================================================
   COPYRIGHT
========================================================= */

const Copyright = styled.div`
  display: flex;

  align-items: center;
  justify-content: center;

  flex-wrap: wrap;

  gap: 4px;

  line-height: 1.6;
`;

const HeartIcon = styled(Heart)`
  color: #ef4444;

  fill: #ef4444;

  animation: ${heartBeat} 1.8s ease-in-out infinite;
`;

const VersionBadge = styled.span`
  display: inline-flex;

  align-items: center;

  gap: 4px;

  padding: 3px 8px;

  margin-left: 5px;

  border-radius: 999px;

  background: #eff6ff;

  color: #2563eb;

  border: 1px solid #dbeafe;

  font-size: 9px;

  font-weight: 800;

  letter-spacing: 0.03em;
`;


/* =========================================================
   SECURITY
========================================================= */

const SecurityBadge = styled.div`
  display: flex;

  align-items: center;

  gap: 5px;

  color: #64748b;

  font-size: 10px;

  font-weight: 600;

  svg {
    color: #10b981;
  }
`;


/* =========================================================
   BACK TO TOP
========================================================= */

const BackToTop = styled.button`
  position: absolute;

  right: 18px;
  bottom: 54px;

  width: 32px;
  height: 32px;

  display: flex;

  align-items: center;
  justify-content: center;

  border: 1px solid #dbeafe;

  border-radius: 9px;

  background: #eff6ff;

  color: #2563eb;

  cursor: pointer;

  opacity: 0;

  transform: translateY(5px);

  transition:
    opacity 0.25s ease,
    transform 0.25s ease,
    background 0.25s ease,
    color 0.25s ease,
    border-color 0.25s ease;

  ${FooterContainer}:hover & {
    opacity: 1;

    transform: translateY(0);
  }

  &:hover {
    color: #ffffff;

    background: #2563eb;

    border-color: #2563eb;

    transform: translateY(-2px) !important;
  }

  &:focus-visible {
    opacity: 1;

    outline: 2px solid #2563eb;
    outline-offset: 3px;
  }

  @media (max-width: 850px) {
    display: none;
  }
`;


/* =========================================================
   FOOTER COMPONENT
========================================================= */

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const appVersion =
    import.meta.env.VITE_APP_VERSION || '1.0.0';


  /* =======================================================
     RETOUR EN HAUT
  ======================================================= */

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };


  return (
    <FooterContainer>

      {/* =================================================
          FOOTER PRINCIPAL
      ================================================= */}

      <FooterMain>

        {/* ===============================================
            BRAND
        ================================================ */}

        <FooterBrand>

          <BrandIcon>
            <Package
              size={21}
              strokeWidth={2}
            />
          </BrandIcon>

          <BrandInfo>

            <BrandName>
              <span>FOMI</span> Stock Management
            </BrandName>

            <BrandDescription>
              Gestion intelligente des stocks
            </BrandDescription>

          </BrandInfo>

        </FooterBrand>


        {/* ===============================================
            LINKS
        ================================================ */}

        <FooterLinks aria-label="Navigation du pied de page">

          <FooterLink to="/legal">
            Programmeur
          </FooterLink>

          <FooterDivider />

          <FooterLink to="/privacy">
            Passionné
          </FooterLink>

          <FooterDivider />

          <FooterLink to="/contact">
            Contact : +257 68 50 43 68
          </FooterLink>

        </FooterLinks>


        {/* ===============================================
            SOCIAL
        ================================================ */}

        <SocialLinks>

          <SocialLink
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
          >
            <FaGithub size={16} />
          </SocialLink>


          <SocialLink
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter"
            title="Twitter"
          >
            <FaTwitter size={16} />
          </SocialLink>


          <SocialLink
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
          >
            <FaLinkedin size={16} />
          </SocialLink>

        </SocialLinks>

      </FooterMain>


      {/* =================================================
          FOOTER BAS
      ================================================= */}

      <FooterBottom>

        <Copyright>

          <span>
            © {currentYear} FOMI.
          </span>

          <span>
            Développé avec
          </span>

          <HeartIcon size={12} />

          <span>
            pour une meilleure gestion.
          </span>

          <VersionBadge>
            v{appVersion}
          </VersionBadge>

        </Copyright>


        <SecurityBadge>
          <ShieldCheck size={14} />

          <span>
            Système sécurisé
          </span>
        </SecurityBadge>

      </FooterBottom>


      {/* =================================================
          BACK TO TOP
      ================================================= */}

      <BackToTop
        type="button"
        onClick={scrollToTop}
        aria-label="Retour en haut"
        title="Retour en haut"
      >
        <ArrowUp size={15} />
      </BackToTop>

    </FooterContainer>
  );
};


export default Footer;