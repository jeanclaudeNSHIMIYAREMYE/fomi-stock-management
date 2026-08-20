import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';

import {
  LayoutDashboard,
  Package,
  Building2,
  Tag,
  Ruler,
  Truck,
  ClipboardList,
  ArrowDownCircle,
  ArrowUpCircle,
  FileBarChart,
  Users,
  Bell,
  ChevronLeft,
  ChevronRight,
  Activity,
  LogOut,
} from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';


// ======================================================
// ANIMATIONS
// ======================================================

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(-15px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5);
  }

  70% {
    box-shadow: 0 0 0 7px rgba(59, 130, 246, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
`;

const notificationPulse = keyframes`
  0%,
  100% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.12);
  }
`;

const glow = keyframes`
  0%,
  100% {
    opacity: 0.5;
  }

  50% {
    opacity: 1;
  }
`;


// ======================================================
// SIDEBAR
// ======================================================

const SidebarContainer = styled.nav`
  position: fixed;

  top: 0;
  left: 0;

  width: ${({ $isOpen }) =>
    $isOpen ? '270px' : '74px'};

  height: 100vh;

  display: flex;
  flex-direction: column;

  background:
    linear-gradient(
      180deg,
      #0f172a 0%,
      #111827 45%,
      #0b1120 100%
    );

  color: #e5e7eb;

  border-right:
    1px solid rgba(255, 255, 255, 0.06);

  box-shadow:
    8px 0 30px rgba(0, 0, 0, 0.18);

  transition:
    width 0.35s cubic-bezier(0.4, 0, 0.2, 1);

  overflow: hidden;

  z-index: 1000;

  &::before {
    content: '';

    position: absolute;

    top: -120px;
    left: -120px;

    width: 280px;
    height: 280px;

    background:
      rgba(59, 130, 246, 0.12);

    filter: blur(70px);

    border-radius: 50%;

    pointer-events: none;

    animation:
      ${glow}
      5s
      ease-in-out
      infinite;
  }
`;


// ======================================================
// HEADER
// ======================================================

const SidebarHeader = styled.div`
  min-height: 72px;

  padding: 14px 16px;

  display: flex;

  align-items: center;

  justify-content: ${({ $isOpen }) =>
    $isOpen
      ? 'space-between'
      : 'center'};

  border-bottom:
    1px solid
    rgba(255, 255, 255, 0.07);

  position: relative;

  z-index: 2;
`;


// ======================================================
// LOGO CONTAINER
// ======================================================

const LogoContainer = styled.div`
  display: flex;

  align-items: center;

  gap: 11px;

  overflow: hidden;
`;


// ======================================================
// LOGO FOMI
// ======================================================

const LogoIcon = styled.div`
  width: 42px;
  height: 42px;

  flex-shrink: 0;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 11px;

  background: #ffffff;

  border:
    1px solid
    rgba(255, 255, 255, 0.15);

  overflow: hidden;

  box-shadow:
    0 6px 18px
    rgba(0, 0, 0, 0.25);

  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;

  img {
    width: 100%;
    height: 100%;

    display: block;

    object-fit: cover;

    transition:
      transform 0.3s ease;
  }

  &:hover {
    transform:
      translateY(-2px)
      scale(1.03);

    box-shadow:
      0 9px 24px
      rgba(59, 130, 246, 0.30);

    img {
      transform: scale(1.06);
    }
  }
`;


// ======================================================
// LOGO TEXT
// ======================================================

const LogoText = styled.div`
  display: ${({ $isOpen }) =>
    $isOpen ? 'block' : 'none'};

  animation:
    ${slideIn}
    0.3s
    ease;

  white-space: nowrap;

  .title {
    font-size: 19px;

    font-weight: 800;

    letter-spacing: -0.5px;

    color: white;

    span {
      background:
        linear-gradient(
          135deg,
          #60a5fa,
          #a78bfa
        );

      -webkit-background-clip: text;

      -webkit-text-fill-color: transparent;
    }
  }

  .subtitle {
    margin-top: 1px;

    font-size: 9px;

    color: #64748b;

    text-transform: uppercase;

    letter-spacing: 1px;

    font-weight: 600;
  }
`;


// ======================================================
// TOGGLE
// ======================================================

const ToggleButton = styled.button`
  width: 32px;
  height: 32px;

  display: flex;

  align-items: center;
  justify-content: center;

  border:
    1px solid
    rgba(255, 255, 255, 0.08);

  border-radius: 8px;

  background:
    rgba(255, 255, 255, 0.04);

  color: #94a3b8;

  cursor: pointer;

  transition: all 0.25s ease;

  &:hover {
    background:
      rgba(59, 130, 246, 0.15);

    color: #60a5fa;

    border-color:
      rgba(59, 130, 246, 0.25);

    transform: scale(1.05);
  }

  &:active {
    transform: scale(0.95);
  }
`;


// ======================================================
// NAVIGATION
// ======================================================

const NavList = styled.ul`
  list-style: none;

  padding: 14px 9px;

  margin: 0;

  flex: 1;

  overflow-y: auto;

  overflow-x: hidden;

  scrollbar-width: thin;

  scrollbar-color:
    rgba(96, 165, 250, 0.35)
    transparent;

  &::-webkit-scrollbar {
    width: 5px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background:
      linear-gradient(
        180deg,
        #3b82f6,
        #6366f1
      );

    border-radius: 20px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background:
      linear-gradient(
        180deg,
        #60a5fa,
        #8b5cf6
      );
  }
`;


// ======================================================
// NAV SECTION
// ======================================================

const NavSection = styled.div`
  padding: 13px 12px 7px;

  font-size: 10px;

  font-weight: 700;

  letter-spacing: 1px;

  text-transform: uppercase;

  color: #475569;

  display: ${({ $isOpen }) =>
    $isOpen ? 'block' : 'none'};

  animation:
    ${slideIn}
    0.3s
    ease;
`;


// ======================================================
// NAV ITEM
// ======================================================

const NavItem = styled.li`
  margin: 3px 0;
`;


// ======================================================
// NAV LINK
// ======================================================

const NavLinkStyled = styled(NavLink)`
  position: relative;

  display: flex;

  align-items: center;

  justify-content: ${({ $isOpen }) =>
    $isOpen
      ? 'flex-start'
      : 'center'};

  gap: ${({ $isOpen }) =>
    $isOpen
      ? '13px'
      : '0'};

  min-height: 45px;

  padding: 10px 13px;

  border-radius: 10px;

  color: #94a3b8;

  text-decoration: none;

  font-size: 13.5px;

  font-weight: 500;

  transition:
    background 0.25s ease,
    color 0.25s ease,
    transform 0.25s ease;

  overflow: visible;

  &:hover {
    background:
      rgba(255, 255, 255, 0.055);

    color: #f8fafc;

    transform:
      translateX(
        ${({ $isOpen }) =>
          $isOpen ? '3px' : '0'}
      );
  }

  &.active {
    color: white;

    background:
      linear-gradient(
        90deg,
        rgba(59, 130, 246, 0.25),
        rgba(99, 102, 241, 0.12)
      );

    box-shadow:
      inset 0 0 0 1px
      rgba(96, 165, 250, 0.12);
  }

  &.active::before {
    content: '';

    position: absolute;

    left: 0;

    top: 8px;

    width: 3px;

    height: calc(100% - 16px);

    border-radius:
      0 5px 5px 0;

    background:
      linear-gradient(
        180deg,
        #60a5fa,
        #818cf8
      );

    box-shadow:
      0 0 12px
      rgba(96, 165, 250, 0.7);
  }

  &.active .nav-icon {
    color: #60a5fa;

    transform: scale(1.05);
  }
`;


// ======================================================
// ICON
// ======================================================

const NavIcon = styled.span`
  width: 24px;

  min-width: 24px;

  height: 24px;

  display: flex;

  align-items: center;

  justify-content: center;

  color: #64748b;

  transition:
    color 0.25s ease,
    transform 0.25s ease;

  ${NavLinkStyled}:hover & {
    color: #60a5fa;

    transform: scale(1.08);
  }
`;


// ======================================================
// NAV LABEL
// ======================================================

const NavLabel = styled.span`
  display: ${({ $isOpen }) =>
    $isOpen
      ? 'inline'
      : 'none'};

  white-space: nowrap;

  animation:
    ${slideIn}
    0.25s
    ease;
`;


// ======================================================
// BADGE
// ======================================================

const NavBadge = styled.span`
  min-width: 19px;

  height: 19px;

  padding: 0 5px;

  margin-left: auto;

  display: ${({ $isOpen }) =>
    $isOpen
      ? 'flex'
      : 'none'};

  align-items: center;

  justify-content: center;

  border-radius: 20px;

  background:
    linear-gradient(
      135deg,
      #ef4444,
      #dc2626
    );

  color: white;

  font-size: 10px;

  font-weight: 700;

  box-shadow:
    0 3px 10px
    rgba(239, 68, 68, 0.35);

  animation:
    ${notificationPulse}
    2s
    ease-in-out
    infinite;
`;


// ======================================================
// TOOLTIP
// ======================================================

const Tooltip = styled.div`
  position: absolute;

  left: calc(100% + 12px);

  top: 50%;

  transform:
    translateY(-50%)
    translateX(-5px);

  padding: 7px 11px;

  background: #1e293b;

  border:
    1px solid
    rgba(255, 255, 255, 0.08);

  color: white;

  border-radius: 7px;

  font-size: 12px;

  font-weight: 500;

  white-space: nowrap;

  opacity: 0;

  visibility: hidden;

  pointer-events: none;

  transition:
    opacity 0.2s ease,
    transform 0.2s ease;

  box-shadow:
    0 8px 25px
    rgba(0, 0, 0, 0.3);

  z-index: 9999;

  &::before {
    content: '';

    position: absolute;

    left: -5px;

    top: 50%;

    transform:
      translateY(-50%)
      rotate(45deg);

    width: 9px;

    height: 9px;

    background: #1e293b;

    border-left:
      1px solid
      rgba(255, 255, 255, 0.08);

    border-bottom:
      1px solid
      rgba(255, 255, 255, 0.08);
  }

  ${NavLinkStyled}:hover & {
    opacity: 1;

    visibility: visible;

    transform:
      translateY(-50%)
      translateX(0);
  }
`;


// ======================================================
// FOOTER
// ======================================================

const SidebarFooter = styled.div`
  padding: 10px 9px 14px;

  border-top:
    1px solid
    rgba(255, 255, 255, 0.07);

  background:
    rgba(2, 6, 23, 0.35);
`;


// ======================================================
// LOGOUT
// ======================================================

const LogoutLink = styled(NavLinkStyled)`
  color: #94a3b8;

  &:hover {
    color: #f87171;

    background:
      rgba(239, 68, 68, 0.08);
  }

  &:hover .nav-icon {
    color: #f87171;
  }
`;


// ======================================================
// COMPONENT
// ======================================================

const Sidebar = ({
  isOpen,
  toggleSidebar
}) => {

  const navigate = useNavigate();

  const {
    user,
    logout
  } = useAuth();

  const isAdmin =
    user?.role === 'ADMIN' ||
    user?.is_superuser;

  const {
    unreadCount
  } = useNotification();


  // ====================================================
  // NAVIGATION
  // ====================================================

  const navSections = [

    // ==================================================
    // MENU PRINCIPAL
    // ==================================================

    {
      title: 'Menu principal',

      items: [
        {
          path: '/dashboard',
          icon: LayoutDashboard,
          label: 'Tableau de bord'
        }
      ]
    },


    // ==================================================
    // PRODUITS
    // ==================================================

    {
      title: 'Gestion des produits',

      items: [
        {
          path: '/products',
          icon: Package,
          label: 'Produits'
        },

        {
          path: '/categories',
          icon: Tag,
          label: 'Catégories'
        },

        {
          path: '/units',
          icon: Ruler,
          label: 'Unités'
        },

        {
          path: '/suppliers',
          icon: Truck,
          label: 'Fournisseurs'
        }
      ]
    },


    // ==================================================
    // ORGANISATION
    // ==================================================

    {
      title: 'Organisation',

      items: [
        {
          path: '/departments',
          icon: Building2,
          label: 'Départements'
        }
      ]
    },


    // ==================================================
    // ADMINISTRATION
    // Seulement ADMIN
    // ==================================================

    ...(isAdmin
      ? [
          {
            title: 'Administration',

            items: [
              {
                path: '/users',
                icon: Users,
                label: 'Utilisateurs'
              }
            ]
          }
        ]
      : []),


    // ==================================================
    // STOCK
    // ==================================================

    {
      title: 'Gestion du stock',

      items: [
        {
          path: '/stock-entries',
          icon: ArrowDownCircle,
          label: 'Entrées de stock'
        },

        {
          path: '/stock-outputs',
          icon: ArrowUpCircle,
          label: 'Sorties de stock'
        },

        {
          path: '/inventory',
          icon: ClipboardList,
          label: 'Inventaires'
        }
      ]
    },


    // ==================================================
    // RAPPORTS
    // ==================================================

    {
      title: 'Analyse & rapports',

      items: [
        {
          path: '/audits',
          icon: Activity,
          label: 'Audits'
        },

        {
          path: '/reports',
          icon: FileBarChart,
          label: 'Rapports'
        },

        {
          path: '/notifications',
          icon: Bell,
          label: 'Notifications',

          badge: unreadCount
        }
      ]
    }
  ];


  // ====================================================
  // LOGOUT
  // ====================================================

  const handleLogout = () => {

    logout();

    navigate('/login');
  };


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <SidebarContainer
      $isOpen={isOpen}
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <SidebarHeader
        $isOpen={isOpen}
      >

        <LogoContainer>

          {/* =================================================
              LOGO FOMI
          ================================================= */}

          <LogoIcon>

            <img
              src="/fomi.jpg"
              alt="Logo FOMI"
            />

          </LogoIcon>


          {/* =================================================
              TEXTE
          ================================================= */}

          <LogoText
            $isOpen={isOpen}
          >

            <div className="title">
              <span>FOMI</span>
            </div>

            <div className="subtitle">
              Gestion de stock
            </div>

          </LogoText>

        </LogoContainer>


        {/* =================================================
            TOGGLE
        ================================================= */}

        <ToggleButton
          onClick={toggleSidebar}
          aria-label={
            isOpen
              ? 'Réduire le menu'
              : 'Ouvrir le menu'
          }
        >

          {isOpen
            ? (
              <ChevronLeft
                size={18}
              />
            )
            : (
              <ChevronRight
                size={18}
              />
            )
          }

        </ToggleButton>

      </SidebarHeader>


      {/* =================================================
          NAVIGATION
      ================================================= */}

      <NavList>

        {navSections.map(
          (section) => (

            <React.Fragment
              key={section.title}
            >

              {/* Section */}

              <NavSection
                $isOpen={isOpen}
              >
                {section.title}
              </NavSection>


              {/* Items */}

              {section.items.map(
                (item) => {

                  const Icon =
                    item.icon;

                  return (

                    <NavItem
                      key={item.path}
                    >

                      <NavLinkStyled
                        to={item.path}
                        $isOpen={isOpen}
                      >

                        {/* Icon */}

                        <NavIcon
                          className="nav-icon"
                        >

                          <Icon
                            size={19}
                          />

                        </NavIcon>


                        {/* Label */}

                        <NavLabel
                          $isOpen={isOpen}
                        >

                          {item.label}

                        </NavLabel>


                        {/* Badge */}

                        {item.badge > 0 && (

                          <NavBadge
                            $isOpen={isOpen}
                          >

                            {item.badge > 99
                              ? '99+'
                              : item.badge
                            }

                          </NavBadge>

                        )}


                        {/* Tooltip */}

                        {!isOpen && (

                          <Tooltip>

                            {item.label}

                          </Tooltip>

                        )}

                      </NavLinkStyled>

                    </NavItem>

                  );
                }
              )}

            </React.Fragment>

          )
        )}

      </NavList>


      {/* =================================================
          FOOTER
      ================================================= */}

      <SidebarFooter>

        <LogoutLink
          to="/login"
          $isOpen={isOpen}
          onClick={(e) => {

            e.preventDefault();

            handleLogout();

          }}
        >

          <NavIcon
            className="nav-icon"
          >

            <LogOut
              size={19}
            />

          </NavIcon>


          <NavLabel
            $isOpen={isOpen}
          >

            Déconnexion

          </NavLabel>


          {!isOpen && (

            <Tooltip>
              Déconnexion
            </Tooltip>

          )}

        </LogoutLink>

      </SidebarFooter>

    </SidebarContainer>
  );
};


export default Sidebar;