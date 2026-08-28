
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
    transform: translateX(-8px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const logoGlow = keyframes`
  0%,
  100% {
    box-shadow:
      0 0 0 0 rgba(59, 130, 246, 0),
      0 8px 25px rgba(0, 0, 0, 0.25);
  }

  50% {
    box-shadow:
      0 0 0 4px rgba(59, 130, 246, 0.08),
      0 10px 30px rgba(59, 130, 246, 0.20);
  }
`;

const notificationPulse = keyframes`
  0%,
  100% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.08);
  }
`;

const ambientGlow = keyframes`
  0%,
  100% {
    opacity: 0.35;
    transform: translate(0, 0);
  }

  50% {
    opacity: 0.55;
    transform: translate(15px, 10px);
  }
`;


// ======================================================
// SIDEBAR
// ======================================================

const SidebarContainer = styled.nav`
  position: fixed;
  inset: 0 auto 0 0;

  width: ${({ $isOpen }) =>
    $isOpen ? '272px' : '76px'};

  height: 100vh;

  display: flex;
  flex-direction: column;

  background:
    linear-gradient(
      180deg,
      #0b1730 0%,
      #0a1429 48%,
      #08101f 100%
    );

  color: #e5edf9;

  border-right:
    1px solid rgba(148, 163, 184, 0.10);

  box-shadow:
    10px 0 35px rgba(2, 6, 23, 0.28);

  transition:
    width 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  overflow: hidden;

  z-index: 1000;

  isolation: isolate;

  /* Lumière décorative supérieure */
  &::before {
    content: '';

    position: absolute;

    top: -180px;
    left: -120px;

    width: 330px;
    height: 330px;

    border-radius: 50%;

    background:
      radial-gradient(
        circle,
        rgba(37, 99, 235, 0.22) 0%,
        rgba(37, 99, 235, 0.06) 42%,
        transparent 72%
      );

    filter: blur(10px);

    pointer-events: none;

    z-index: -1;

    animation:
      ${ambientGlow}
      7s
      ease-in-out
      infinite;
  }

  /* Lumière décorative basse */
  &::after {
    content: '';

    position: absolute;

    right: -160px;
    bottom: -180px;

    width: 340px;
    height: 340px;

    border-radius: 50%;

    background:
      radial-gradient(
        circle,
        rgba(14, 165, 233, 0.12) 0%,
        transparent 68%
      );

    filter: blur(20px);

    pointer-events: none;

    z-index: -1;
  }

  @media (max-width: 768px) {
    width: ${({ $isOpen }) =>
      $isOpen ? '270px' : '0'};

    border-right: none;

    box-shadow:
      8px 0 35px rgba(2, 6, 23, 0.35);
  }
`;


// ======================================================
// HEADER
// ======================================================

const SidebarHeader = styled.div`
  min-height: 76px;

  padding: 14px 15px;

  display: flex;

  align-items: center;

  justify-content: ${({ $isOpen }) =>
    $isOpen ? 'space-between' : 'center'};

  gap: 10px;

  position: relative;

  border-bottom:
    1px solid rgba(148, 163, 184, 0.10);

  background:
    rgba(15, 23, 42, 0.42);

  z-index: 2;

  flex-shrink: 0;
`;


// ======================================================
// LOGO
// ======================================================

const LogoContainer = styled.div`
  display: flex;

  align-items: center;

  gap: 12px;

  min-width: 0;

  overflow: hidden;
`;

const LogoIcon = styled.div`
  width: 44px;
  height: 44px;

  flex: 0 0 44px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 12px;

  background:
    linear-gradient(
      145deg,
      #ffffff 0%,
      #eef4ff 100%
    );

  border:
    1px solid rgba(255, 255, 255, 0.25);

  overflow: hidden;

  animation:
    ${logoGlow}
    4s
    ease-in-out
    infinite;

  transition:
    transform 0.25s ease;

  img {
    width: 100%;
    height: 100%;

    object-fit: cover;

    display: block;

    transition:
      transform 0.3s ease;
  }

  &:hover {
    transform:
      translateY(-1px)
      scale(1.03);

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
    $isOpen ? 'flex' : 'none'};

  flex-direction: column;

  min-width: 0;

  animation:
    ${slideIn}
    0.25s
    ease;

  white-space: nowrap;

  .title {
    font-size: 19px;

    line-height: 1.15;

    font-weight: 800;

    letter-spacing: -0.6px;

    color: #f8fafc;
  }

  .title span {
    background:
      linear-gradient(
        135deg,
        #60a5fa 0%,
        #38bdf8 50%,
        #818cf8 100%
      );

    -webkit-background-clip: text;
    background-clip: text;

    -webkit-text-fill-color: transparent;
  }

  .subtitle {
    margin-top: 4px;

    color: #7f91ac;

    font-size: 9px;

    line-height: 1;

    font-weight: 700;

    letter-spacing: 1.2px;

    text-transform: uppercase;
  }
`;


// ======================================================
// TOGGLE
// ======================================================

const ToggleButton = styled.button`
  width: 32px;
  height: 32px;

  flex: 0 0 32px;

  display: flex;

  align-items: center;
  justify-content: center;

  border:
    1px solid rgba(148, 163, 184, 0.14);

  border-radius: 9px;

  background:
    rgba(255, 255, 255, 0.045);

  color: #8da0ba;

  cursor: pointer;

  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;

  &:hover {
    background:
      rgba(59, 130, 246, 0.13);

    color: #93c5fd;

    border-color:
      rgba(96, 165, 250, 0.28);

    transform: scale(1.04);
  }

  &:active {
    transform: scale(0.94);
  }

  &:focus-visible {
    outline: 2px solid rgba(96, 165, 250, 0.55);

    outline-offset: 2px;
  }
`;


// ======================================================
// NAVIGATION
// ======================================================

const NavList = styled.ul`
  list-style: none;

  padding: 12px 9px 14px;

  margin: 0;

  flex: 1;

  min-height: 0;

  overflow-y: auto;

  overflow-x: hidden;

  scrollbar-width: thin;

  scrollbar-color:
    rgba(216, 223, 233, 0.25)
    transparent;

  &::-webkit-scrollbar {
    width: 5px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background:
      rgba(96, 165, 250, 0.25);

    border-radius: 20px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background:
      rgba(96, 165, 250, 0.45);
  }
`;


// ======================================================
// SECTION TITLE
// ======================================================

const NavSection = styled.div`
  display: ${({ $isOpen }) =>
    $isOpen ? 'flex' : 'none'};

  align-items: center;

  min-height: 30px;

  padding: 13px 11px 6px;

  color: #64748b;

  font-size: 9.5px;

  line-height: 1;

  font-weight: 800;

  letter-spacing: 1.15px;

  text-transform: uppercase;

  animation:
    ${slideIn}
    0.25s
    ease;

  &::before {
    content: '';

    width: 3px;
    height: 3px;

    margin-right: 7px;

    border-radius: 50%;

    background: #3b82f6;

    box-shadow:
      0 0 8px rgba(59, 130, 246, 0.65);
  }
`;


// ======================================================
// NAV ITEM
// ======================================================

const NavItem = styled.li`
  margin: 2px 0;
`;


// ======================================================
// NAV LINK
// ======================================================

const NavLinkStyled = styled(NavLink)`
  position: relative;

  min-height: 45px;

  padding: 9px 12px;

  display: flex;

  align-items: center;

  justify-content: ${({ $isOpen }) =>
    $isOpen ? 'flex-start' : 'center'};

  gap: ${({ $isOpen }) =>
    $isOpen ? '12px' : '0'};

  border-radius: 10px;

  color:white;

  text-decoration: none;

  font-size: 17px;

  font-weight: 550;

  letter-spacing: -0.05px;

  overflow: visible;

  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    color: #740606;

    background:
      yellow;

    transform:
      ${({ $isOpen }) =>
        $isOpen ? 'translateX(2px)' : 'none'};
  }

  &.active {
    color: #f8fbff;

    background:
      linear-gradient(
        90deg,
        rgba(13, 72, 198, 0.22) 0%,
        rgba(37, 99, 235, 0.10) 100%
      );

    box-shadow:
      inset 0 0 0 1px
      rgba(96, 165, 250, 0.10);
  }

  /* Barre active */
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
        #60a5fa 0%,
        #38bdf8 100%
      );

    box-shadow:
      0 0 12px rgba(59, 130, 246, 0.65);
  }

  /* Petit reflet */
  &.active::after {
    content: '';

    position: absolute;

    top: 1px;
    left: 12px;
    right: 12px;

    height: 1px;

    background:
      linear-gradient(
        90deg,
        transparent,
        rgba(147, 197, 253, 0.22),
        transparent
      );

    opacity: 0.8;
  }

  &.active .nav-icon {
    color: #60a5fa;

    filter:
      drop-shadow(
        0 0 5px rgba(59, 130, 246, 0.25)
      );

    transform: scale(1.04);
  }

  &:focus-visible {
    outline: 2px solid rgba(96, 165, 250, 0.5);

    outline-offset: -2px;
  }
`;


// ======================================================
// ICON
// ======================================================

const NavIcon = styled.span`
  width: 25px;
  min-width: 25px;

  height: 25px;

  display: flex;

  align-items: center;
  justify-content: center;

  color: #71839d;

  transition:
    color 0.2s ease,
    transform 0.2s ease;

  ${NavLinkStyled}:hover & {
    color: #93c5fd;

    transform: scale(1.06);
  }
`;


// ======================================================
// LABEL
// ======================================================

const NavLabel = styled.span`
  display: ${({ $isOpen }) =>
    $isOpen ? 'inline' : 'none'};

  min-width: 0;

  overflow: hidden;

  text-overflow: ellipsis;

  white-space: nowrap;

  animation:
    ${slideIn}
    0.22s
    ease;
`;


// ======================================================
// BADGE NOTIFICATION
// ======================================================

const NavBadge = styled.span`
  min-width: 19px;
  height: 19px;

  padding: 0 5px;

  margin-left: auto;

  display: ${({ $isOpen }) =>
    $isOpen ? 'flex' : 'none'};

  align-items: center;
  justify-content: center;

  border-radius: 999px;

  background:
    linear-gradient(
      135deg,
      #f43f5e,
      #e11d48
    );

  border:
    1px solid rgba(255, 255, 255, 0.12);

  color: white;

  font-size: 9px;

  line-height: 1;

  font-weight: 800;

  box-shadow:
    0 3px 12px
    rgba(225, 29, 72, 0.32);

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

  left: calc(100% + 13px);

  top: 50%;

  padding: 8px 11px;

  transform:
    translateY(-50%)
    translateX(-5px);

  opacity: 0;

  visibility: hidden;

  pointer-events: none;

  white-space: nowrap;

  color: #f8fafc;

  background:
    #111c31;

  border:
    1px solid rgba(148, 163, 184, 0.16);

  border-radius: 8px;

  font-size: 11.5px;

  font-weight: 600;

  box-shadow:
    0 12px 30px
    rgba(2, 6, 23, 0.38);

  transition:
    opacity 0.18s ease,
    transform 0.18s ease,
    visibility 0.18s ease;

  z-index: 9999;

  &::before {
    content: '';

    position: absolute;

    left: -5px;

    top: 50%;

    width: 9px;
    height: 9px;

    transform:
      translateY(-50%)
      rotate(45deg);

    background: #111c31;

    border-left:
      1px solid rgba(148, 163, 184, 0.16);

    border-bottom:
      1px solid rgba(148, 163, 184, 0.16);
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
  flex-shrink: 0;

  padding: 9px;

  border-top:
    1px solid rgba(148, 163, 184, 0.10);

  background:
    rgba(2, 6, 23, 0.30);
`;


// ======================================================
// LOGOUT
// ======================================================

const LogoutLink = styled(NavLinkStyled)`
  color: #f1055c;

  &:hover {
    color: #b1e406;

    background:
      rgba(241, 7, 46, 0.08);
  }

  &:hover .nav-icon {
    color: #fb7185;

    filter:
      drop-shadow(
        0 0 5px rgba(238, 9, 47, 0.25)
      );
  }
`;


// ======================================================
// COMPONENT
// ======================================================

const Sidebar = ({
  isOpen,
  toggleSidebar,
}) => {

  const navigate = useNavigate();

  const {
    user,
    logout,
  } = useAuth();

  const {
    unreadCount,
  } = useNotification();


  // ====================================================
  // PERMISSION ADMIN
  // ====================================================

  const isAdmin =
    user?.role === 'ADMIN' ||
    user?.is_superuser;


  // ====================================================
  // NAVIGATION
  // ====================================================

  const navSections = [

    // --------------------------------------------------
    // MENU PRINCIPAL
    // --------------------------------------------------

    {
      title: 'Menu principal',

      items: [
        {
          path: '/dashboard',
          icon: LayoutDashboard,
          label: 'Tableau de bord',
        },
      ],
    },


    // --------------------------------------------------
    // PRODUITS
    // --------------------------------------------------

    {
      title: 'Gestion des produits',

      items: [
        {
          path: '/products',
          icon: Package,
          label: 'Produits',
        },

        {
          path: '/categories',
          icon: Tag,
          label: 'Catégories',
        },

        {
          path: '/units',
          icon: Ruler,
          label: 'Unités',
        },

        {
          path: '/suppliers',
          icon: Truck,
          label: 'Fournisseurs',
        },
      ],
    },


    // --------------------------------------------------
    // ORGANISATION
    // --------------------------------------------------

    {
      title: 'Organisation',

      items: [
        {
          path: '/departments',
          icon: Building2,
          label: 'Départements',
        },
      ],
    },


    // --------------------------------------------------
    // ADMINISTRATION
    // ADMIN UNIQUEMENT
    // --------------------------------------------------

    ...(isAdmin
      ? [
          {
            title: 'Administration',

            items: [
              {
                path: '/users',
                icon: Users,
                label: 'Utilisateurs',
              },
            ],
          },
        ]
      : []),


    // --------------------------------------------------
    // STOCK
    // --------------------------------------------------

    {
      title: 'Gestion du stock',

      items: [
        {
          path: '/stock-entries',
          icon: ArrowDownCircle,
          label: 'Entrées de stock',
        },

        {
          path: '/stock-outputs',
          icon: ArrowUpCircle,
          label: 'Sorties de stock',
        },

        {
          path: '/inventory',
          icon: ClipboardList,
          label: 'Inventaires',
        },
      ],
    },


    // --------------------------------------------------
    // ANALYSE
    // --------------------------------------------------

    {
      title: 'Analyse & rapports',

      items: [
        {
          path: '/audits',
          icon: Activity,
          label: 'Audits',
        },

        {
          path: '/reports',
          icon: FileBarChart,
          label: 'Rapports',
        },

        {
          path: '/notifications',
          icon: Bell,
          label: 'Notifications',
          badge: unreadCount,
        },
      ],
    },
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
      aria-label="Navigation principale"
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <SidebarHeader
        $isOpen={isOpen}
      >

        <LogoContainer>

          <LogoIcon>
            <img
              src="/fomi.jpg"
              alt="Logo FOMI"
            />
          </LogoIcon>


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


        <ToggleButton
          type="button"
          onClick={toggleSidebar}
          aria-label={
            isOpen
              ? 'Réduire le menu'
              : 'Ouvrir le menu'
          }
          title={
            isOpen
              ? 'Réduire le menu'
              : 'Ouvrir le menu'
          }
        >
          {isOpen ? (
            <ChevronLeft size={18} />
          ) : (
            <ChevronRight size={18} />
          )}
        </ToggleButton>

      </SidebarHeader>


      {/* =================================================
          NAVIGATION
      ================================================= */}

      <NavList>

        {navSections.map((section) => (
          <React.Fragment
            key={section.title}
          >

            <NavSection
              $isOpen={isOpen}
            >
              {section.title}
            </NavSection>


            {section.items.map((item) => {

              const Icon = item.icon;

              return (
                <NavItem
                  key={item.path}
                >

                  <NavLinkStyled
                    to={item.path}
                    $isOpen={isOpen}
                    title={
                      !isOpen
                        ? item.label
                        : undefined
                    }
                  >

                    <NavIcon
                      className="nav-icon"
                    >
                      <Icon
                        size={19}
                        strokeWidth={1.9}
                      />
                    </NavIcon>


                    <NavLabel
                      $isOpen={isOpen}
                    >
                      {item.label}
                    </NavLabel>


                    {item.badge > 0 && (
                      <NavBadge
                        $isOpen={isOpen}
                      >
                        {item.badge > 99
                          ? '99+'
                          : item.badge}
                      </NavBadge>
                    )}


                    {!isOpen && (
                      <Tooltip>
                        {item.label}
                      </Tooltip>
                    )}

                  </NavLinkStyled>

                </NavItem>
              );
            })}

          </React.Fragment>
        ))}

      </NavList>


      {/* =================================================
          FOOTER
      ================================================= */}

      <SidebarFooter>

        <LogoutLink
          to="/login"
          $isOpen={isOpen}
          onClick={(event) => {
            event.preventDefault();
            handleLogout();
          }}
          title={
            !isOpen
              ? 'Déconnexion'
              : undefined
          }
        >

          <NavIcon
            className="nav-icon"
          >
            <LogOut
              size={19}
              strokeWidth={1.9}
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

