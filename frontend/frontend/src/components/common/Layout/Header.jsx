import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';

import {
  Menu,
  Bell,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Search
} from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';

/* =========================================================
   ANIMATIONS
========================================================= */

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const slideDown = keyframes`
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.97);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5);
  }

  70% {
    box-shadow: 0 0 0 8px rgba(59, 130, 246, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
`;

const bellRing = keyframes`
  0%,
  100% {
    transform: rotate(0);
  }

  20% {
    transform: rotate(12deg);
  }

  40% {
    transform: rotate(-10deg);
  }

  60% {
    transform: rotate(8deg);
  }

  80% {
    transform: rotate(-5deg);
  }
`;

const avatarGlow = keyframes`
  0%,
  100% {
    box-shadow:
      0 0 0 2px rgba(59, 130, 246, 0.12),
      0 5px 15px rgba(59, 130, 246, 0.15);
  }

  50% {
    box-shadow:
      0 0 0 4px rgba(59, 130, 246, 0.08),
      0 8px 22px rgba(59, 130, 246, 0.25);
  }
`;

/* =========================================================
   HEADER
========================================================= */

const HeaderContainer = styled.header`
  position: relative;

  display: flex;
  align-items: center;
  justify-content: space-between;

  min-height: 72px;
  width: 100%;

  padding: 10px 18px;

  background:
    linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.98),
      rgba(248, 250, 252, 0.96)
    );

  border: 1px solid rgba(226, 232, 240, 0.8);
  border-radius: 16px;

  margin-bottom: 20px;

  box-shadow:
    0 4px 20px rgba(15, 23, 42, 0.05),
    0 1px 3px rgba(15, 23, 42, 0.04);

  backdrop-filter: blur(14px);

  animation: ${fadeIn} 0.45s ease;

  z-index: 900;

  transition:
    box-shadow 0.3s ease,
    transform 0.3s ease;

  &:hover {
    box-shadow:
      0 8px 28px rgba(15, 23, 42, 0.08),
      0 2px 5px rgba(15, 23, 42, 0.04);
  }

  /* Petite ligne décorative */
  &::before {
    content: '';

    position: absolute;

    top: 0;
    left: 22px;

    width: 70px;
    height: 3px;

    border-radius: 0 0 5px 5px;

    background:
      linear-gradient(
        90deg,
        #2563eb,
        #7c3aed,
        #06b6d4
      );
  }

  @media (max-width: 768px) {
    padding: 10px 14px;
    border-radius: 14px;
  }
`;

/* =========================================================
   LEFT
========================================================= */

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;

  min-width: 0;
`;

const ToggleButton = styled.button`
  width: 42px;
  height: 42px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid #e2e8f0;
  border-radius: 11px;

  background: #ffffff;

  color: #475569;

  cursor: pointer;

  transition: all 0.25s ease;

  svg {
    transition: transform 0.25s ease;
  }

  &:hover {
    color: #2563eb;
    border-color: #bfdbfe;
    background: #eff6ff;

    transform: translateY(-1px);

    svg {
      transform: rotate(90deg);
    }
  }

  &:active {
    transform: scale(0.94);
  }

  &:focus-visible {
    outline: 3px solid rgba(59, 130, 246, 0.2);
  }
`;

/* =========================================================
   BRAND
========================================================= */

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 11px;

  min-width: 0;
`;

/* =========================================================
   LOGO FOMI
========================================================= */

const BrandIcon = styled.div`
  width: 46px;
  height: 46px;

  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 12px;

  background: #ffffff;

  overflow: hidden;

  border: 1px solid #e2e8f0;

  box-shadow:
    0 5px 15px rgba(15, 23, 42, 0.10);

  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;

  img {
    width: 100%;
    height: 100%;

    display: block;

    object-fit: cover;

    transition:
      transform 0.3s ease,
      filter 0.3s ease;
  }

  &:hover {
    transform: translateY(-2px) scale(1.03);

    box-shadow:
      0 8px 20px rgba(15, 23, 42, 0.15);

    img {
      transform: scale(1.06);
    }
  }

  @media (max-width: 600px) {
    display: none;
  }
`;

const TitleWrapper = styled.div`
  min-width: 0;
`;

const PageTitle = styled.h1`
  margin: 0;

  color: #0f172a;

  font-size: 17px;
  font-weight: 750;

  letter-spacing: -0.02em;

  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (max-width: 600px) {
    font-size: 15px;
    max-width: 160px;
  }

  @media (max-width: 420px) {
    max-width: 120px;
  }
`;

const PageSubtitle = styled.div`
  margin-top: 2px;

  color: #94a3b8;

  font-size: 11px;
  font-weight: 500;

  @media (max-width: 600px) {
    display: none;
  }
`;

/* =========================================================
   RIGHT
========================================================= */

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  flex-shrink: 0;
`;

/* =========================================================
   SEARCH
========================================================= */

const SearchWrapper = styled.div`
  position: relative;

  display: flex;
  align-items: center;

  width: 210px;

  @media (max-width: 1100px) {
    width: 170px;
  }

  @media (max-width: 850px) {
    display: none;
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;

  left: 12px;

  color: #94a3b8;

  pointer-events: none;

  transition: color 0.2s;
`;

const SearchInput = styled.input`
  width: 100%;

  height: 40px;

  padding: 0 14px 0 38px;

  border: 1px solid #e2e8f0;

  border-radius: 10px;

  background: #f8fafc;

  color: #1e293b;

  font-size: 13px;

  outline: none;

  transition: all 0.25s ease;

  &::placeholder {
    color: #94a3b8;
  }

  &:focus {
    background: white;

    border-color: #93c5fd;

    box-shadow:
      0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

/* =========================================================
   ICON BUTTON
========================================================= */

const IconButton = styled.button`
  position: relative;

  width: 40px;
  height: 40px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid #e2e8f0;

  border-radius: 10px;

  background: #ffffff;

  color: #64748b;

  cursor: pointer;

  transition: all 0.25s ease;

  &:hover {
    color: #2563eb;

    background: #eff6ff;

    border-color: #bfdbfe;

    transform: translateY(-2px);

    svg {
      animation: ${bellRing} 0.6s ease;
    }
  }

  &:active {
    transform: scale(0.94);
  }
`;

/* =========================================================
   NOTIFICATION BADGE
========================================================= */

const Badge = styled.span`
  position: absolute;

  top: -4px;
  right: -4px;

  min-width: 18px;
  height: 18px;

  padding: 0 5px;

  display: flex;
  align-items: center;
  justify-content: center;

  background:
    linear-gradient(
      135deg,
      #ef4444,
      #dc2626
    );

  color: white;

  border: 2px solid white;

  border-radius: 999px;

  font-size: 9px;
  font-weight: 800;

  box-shadow:
    0 3px 8px rgba(239, 68, 68, 0.3);

  animation: ${pulse} 2s infinite;
`;

/* =========================================================
   USER
========================================================= */

const UserMenu = styled.div`
  position: relative;
`;

const UserButton = styled.button`
  display: flex;
  align-items: center;
  gap: 9px;

  height: 46px;

  padding: 4px 9px 4px 5px;

  border: 1px solid #e2e8f0;

  border-radius: 12px;

  background: white;

  cursor: pointer;

  transition: all 0.25s ease;

  &:hover {
    background: #f8fafc;

    border-color: #cbd5e1;

    transform: translateY(-1px);
  }

  &:active {
    transform: scale(0.98);
  }

  @media (max-width: 600px) {
    padding-right: 5px;

    .chevron {
      display: none;
    }
  }
`;

/* =========================================================
   AVATAR
========================================================= */

const UserAvatar = styled.div`
  width: 36px;
  height: 36px;

  border-radius: 10px;

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  background:
    linear-gradient(
      135deg,
      #2563eb,
      #7c3aed
    );

  color: white;

  font-size: 13px;

  font-weight: 800;

  text-transform: uppercase;

  animation: ${avatarGlow} 3s ease-in-out infinite;

  transition: transform 0.3s ease;

  &:hover {
    transform: rotate(-4deg) scale(1.05);
  }
`;

const UserDetails = styled.div`
  display: flex;
  flex-direction: column;

  align-items: flex-start;

  min-width: 0;

  @media (max-width: 700px) {
    display: none;
  }
`;

const UserName = styled.span`
  max-width: 110px;

  overflow: hidden;

  text-overflow: ellipsis;

  white-space: nowrap;

  color: #1e293b;

  font-size: 13px;

  font-weight: 700;
`;

const UserRole = styled.span`
  margin-top: 1px;

  color: #94a3b8;

  font-size: 10px;

  font-weight: 500;
`;

/* =========================================================
   USER DROPDOWN
========================================================= */

const Dropdown = styled.div`
  position: absolute;

  top: calc(100% + 10px);

  right: 0;

  width: 210px;

  padding: 8px;

  background: white;

  border: 1px solid #e2e8f0;

  border-radius: 13px;

  box-shadow:
    0 15px 40px rgba(15, 23, 42, 0.12),
    0 3px 10px rgba(15, 23, 42, 0.05);

  animation: ${slideDown} 0.2s ease;

  z-index: 2000;
`;

const DropdownHeader = styled.div`
  padding: 10px 11px 12px;

  border-bottom: 1px solid #f1f5f9;

  margin-bottom: 5px;

  strong {
    display: block;

    color: #0f172a;

    font-size: 13px;
  }

  span {
    display: block;

    margin-top: 2px;

    color: #94a3b8;

    font-size: 11px;
  }
`;

const DropdownItem = styled.button`
  width: 100%;

  display: flex;

  align-items: center;

  gap: 10px;

  padding: 10px;

  border: none;

  border-radius: 9px;

  background: transparent;

  color: #475569;

  font-size: 13px;

  text-align: left;

  cursor: pointer;

  transition: all 0.2s ease;

  svg {
    color: #64748b;

    transition: transform 0.2s ease;
  }

  &:hover {
    background: #f1f5f9;

    color: #2563eb;

    svg {
      color: #2563eb;

      transform: translateX(2px);
    }
  }

  &.logout {
    color: #dc2626;

    &:hover {
      background: #fef2f2;

      color: #b91c1c;

      svg {
        color: #dc2626;
      }
    }
  }
`;

/* =========================================================
   HEADER COMPONENT
========================================================= */

const Header = ({
  toggleSidebar,
  pageTitle
}) => {

  const navigate = useNavigate();

  const {
    user,
    logout
  } = useAuth();

  const {
    unreadCount
  } = useNotification();

  const [showMenu, setShowMenu] = useState(false);

  /* =======================================================
     INITIALS
  ======================================================= */

  const getInitials = () => {

    if (
      user?.first_name &&
      user?.last_name
    ) {
      return `${user.first_name[0]}${user.last_name[0]}`
        .toUpperCase();
    }

    if (user?.first_name) {
      return user.first_name[0]
        .toUpperCase();
    }

    return (
      user?.email?.[0]?.toUpperCase() ||
      '?'
    );
  };

  /* =======================================================
     NOM COMPLET
  ======================================================= */

  const getFullName = () => {

    if (
      user?.first_name &&
      user?.last_name
    ) {
      return `${user.first_name} ${user.last_name}`;
    }

    return (
      user?.first_name ||
      user?.email ||
      'Utilisateur'
    );
  };

  /* =======================================================
     ROLE
  ======================================================= */

  const getRoleLabel = () => {

    switch (user?.role) {

      case 'ADMIN':
        return 'Administrateur';

      case 'MANAGER':
        return 'Manager';

      case 'STOREKEEPER':
        return 'Magasinier';

      case 'AUDITOR':
        return 'Auditeur';

      default:
        return 'Utilisateur';
    }
  };

  /* =======================================================
     LOGOUT
  ======================================================= */

  const handleLogout = () => {

    setShowMenu(false);

    logout();

    navigate('/login');
  };

  return (
    <HeaderContainer>

      {/* =================================================
          LEFT
      ================================================= */}

      <HeaderLeft>

        <ToggleButton
          onClick={toggleSidebar}
          aria-label="Ouvrir ou fermer le menu"
        >
          <Menu size={20} />
        </ToggleButton>

        {/* =================================================
            BRAND FOMI
        ================================================= */}

        <Brand>

          <BrandIcon>

            <img
              src="/fomi.jpg"
              alt="Logo FOMI"
            />

          </BrandIcon>

          <TitleWrapper>

            <PageTitle>
              {pageTitle ||
                'FOMI - Gestion de Stock'}
            </PageTitle>

            <PageSubtitle>
              Système de gestion intelligent
            </PageSubtitle>

          </TitleWrapper>

        </Brand>

      </HeaderLeft>


      {/* =================================================
          RIGHT
      ================================================= */}

      <HeaderRight>

        {/* =================================================
            RECHERCHE
        ================================================= */}

        <SearchWrapper>

          <SearchInput
            type="search"
            placeholder="Rechercher..."
            aria-label="Rechercher"
          />

          <SearchIcon size={17} />

        </SearchWrapper>


        {/* =================================================
            NOTIFICATIONS
        ================================================= */}

        <IconButton
          onClick={() =>
            navigate('/notifications')
          }
          aria-label="Notifications"
        >

          <Bell size={19} />

          {unreadCount > 0 && (
            <Badge>
              {unreadCount > 99
                ? '99+'
                : unreadCount}
            </Badge>
          )}

        </IconButton>


        {/* =================================================
            USER
        ================================================= */}

        <UserMenu>

          <UserButton
            onClick={() =>
              setShowMenu(prev => !prev)
            }
            aria-expanded={showMenu}
          >

            <UserAvatar>
              {getInitials()}
            </UserAvatar>

            <UserDetails>

              <UserName>
                {getFullName()}
              </UserName>

              <UserRole>
                {getRoleLabel()}
              </UserRole>

            </UserDetails>

            <ChevronDown
              className="chevron"
              size={16}
              color="#94a3b8"
              style={{
                transform: showMenu
                  ? 'rotate(180deg)'
                  : 'rotate(0deg)',
                transition:
                  'transform 0.25s ease'
              }}
            />

          </UserButton>


          {/* =================================================
              DROPDOWN
          ================================================= */}

          {showMenu && (

            <Dropdown>

              <DropdownHeader>

                <strong>
                  {getFullName()}
                </strong>

                <span>
                  {getRoleLabel()}
                </span>

              </DropdownHeader>


              {/* =================================================
                  PROFIL
              ================================================= */}

              <DropdownItem
                onClick={() => {

                  setShowMenu(false);

                  navigate('/profile');

                }}
              >

                <User size={16} />

                Mon profil

              </DropdownItem>


              {/* =================================================
                  PARAMETRES
              ================================================= */}

              <DropdownItem
                onClick={() => {

                  setShowMenu(false);

                  navigate('/settings');

                }}
              >

                <Settings size={16} />

                Paramètres

              </DropdownItem>


              {/* =================================================
                  LOGOUT
              ================================================= */}

              <DropdownItem
                className="logout"
                onClick={handleLogout}
              >

                <LogOut size={16} />

                Déconnexion

              </DropdownItem>

            </Dropdown>

          )}

        </UserMenu>

      </HeaderRight>

    </HeaderContainer>
  );
};

export default Header;