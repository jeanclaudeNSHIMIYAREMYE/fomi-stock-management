import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';

const LayoutContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background: #f1f5f9;
`;

const MainContent = styled.main`
  flex: 1;
  padding: ${props => props.$isOpen ? '24px' : '24px'};
  background: #f1f5f9;
  margin-left: ${props => props.$isOpen ? '260px' : '70px'};
  transition: margin-left 0.3s ease, padding 0.3s ease;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  
  @media (max-width: 768px) {
    margin-left: ${props => props.$isOpen ? '260px' : '0'};
    padding: 16px;
  }
`;

const ContentWrapper = styled.div`
  flex: 1;
  background:rgba(163, 127, 8, 0.05) ;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  margin-bottom: 20px;
  
  @media (max-width: 768px) {
    padding: 16px;
    border-radius: 8px;
  }
`;

const LoadingOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(241, 245, 249, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(4px);
`;

const Spinner = styled.div`
  width: 48px;
  height: 48px;
  border: 4px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const MobileOverlay = styled.div`
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  z-index: 999;
  animation: fadeIn 0.3s ease;
  
  @media (max-width: 768px) {
    display: ${props => props.$isOpen ? 'block' : 'none'};
  }
  
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const { unreadCount } = useNotification();

  // Gestion du responsive
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile && sidebarOpen) {
        setSidebarOpen(false);
      }
      if (!mobile && !sidebarOpen) {
        setSidebarOpen(true);
      }
    };

    window.addEventListener('resize', handleResize);
    
    // Détecter si on est sur mobile au chargement
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Gestion du chargement
  useEffect(() => {
    if (authLoading) {
      setLoading(true);
    } else {
      const timer = setTimeout(() => {
        setLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [authLoading]);

  // Fermer le sidebar sur mobile quand on navigue
  useEffect(() => {
    if (isMobile && sidebarOpen) {
      setSidebarOpen(false);
    }
  }, [location.pathname]);

  // Obtenir le titre de la page en fonction de la route
  const getPageTitle = () => {
    const path = location.pathname;
    const titles = {
      '/dashboard': 'Tableau de bord',
      '/products': 'Produits',
      '/products/new': 'Nouveau produit',
      '/categories': 'Catégories',
      '/categories/new': 'Nouvelle catégorie',
      '/units': 'Unités',
      '/units/new': 'Nouvelle unité',
      '/suppliers': 'Fournisseurs',
      '/suppliers/new': 'Nouveau fournisseur',
      '/departments': 'Départements',
      '/departments/new': 'Nouveau département',
      '/stock-entries': 'Entrées de stock',
      '/stock-entries/new': 'Nouvelle entrée',
      '/stock-outputs': 'Sorties de stock',
      '/stock-outputs/new': 'Nouvelle sortie',
      '/inventory': 'Inventaires',
      '/inventory/new': 'Nouvel inventaire',
      '/audits': 'Audits',
      '/notifications': 'Notifications',
      '/reports': 'Rapports',
      '/reports/builder': 'Créer un rapport',
      '/users': 'Utilisateurs',
      '/users/new': 'Nouvel utilisateur',
      '/profile': 'Profil',
      '/settings': 'Paramètres',
    };
    
    // Rechercher un titre correspondant
    for (const [key, value] of Object.entries(titles)) {
      if (path === key || path.startsWith(key + '/')) {
        return value;
      }
    }
    return 'Fomi - Gestion de Stock';
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Si l'utilisateur n'est pas authentifié, ne pas afficher le layout
  if (authLoading) {
    return (
      <LoadingOverlay>
        <Spinner />
      </LoadingOverlay>
    );
  }

  return (
    <LayoutContainer>
      {/* Overlay pour mobile */}
      <MobileOverlay $isOpen={sidebarOpen && isMobile} onClick={toggleSidebar} />
      
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      
      {/* Contenu principal */}
      <MainContent $isOpen={sidebarOpen}>
        <Header 
          toggleSidebar={toggleSidebar} 
          pageTitle={getPageTitle()}
          unreadCount={unreadCount}
        />
        
        <ContentWrapper>
          {loading ? (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              minHeight: '300px' 
            }}>
              <Spinner />
            </div>
          ) : (
            <Outlet />
          )}
        </ContentWrapper>
        
        <Footer />
      </MainContent>
    </LayoutContainer>
  );
};

export default Layout;