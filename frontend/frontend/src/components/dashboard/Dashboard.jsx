import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';

import { useNavigate } from 'react-router-dom';

import styled, {
  keyframes,
} from 'styled-components';

import { ApiService } from '../../api';

import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

import {
  RefreshCw,
  Bell,
  AlertCircle,
  ChevronUp,
  Package,
  TrendingUp,
  Sparkles,
} from 'lucide-react';

import { toast } from 'react-toastify';

import DashboardStats from './DashboardStats';
import StockStatus from './StockStatus';
import MovementChart from './MovementChart';
import RecentActivities from './RecentActivities';
import AlertsList from './AlertsList';
import QuickActions from './QuickActions';


// ============================================================
// 🎨 COLORS
// ============================================================

const COLORS = {
  primary: '#4f46e5',
  primaryDark: '#3730a3',
  secondary: '#7c3aed',

  blue: '#2563eb',
  green: '#10b981',
  orange: '#f59e0b',
  red: '#ef4444',

  dark: '#0f172a',
  text: '#1e293b',
  muted: '#64748b',
  light: '#94a3b8',

  background: '#f8fafc',
  white: '#ffffff',
  border: '#e2e8f0',
};


// ============================================================
// ✨ ANIMATIONS
// ============================================================

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(18px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const fadeInScale = keyframes`
  from {
    opacity: 0;
    transform: scale(0.96);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const slideInLeft = keyframes`
  from {
    opacity: 0;
    transform: translateX(-25px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const slideInRight = keyframes`
  from {
    opacity: 0;
    transform: translateX(25px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const pulse = keyframes`
  0% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.06);
  }

  100% {
    transform: scale(1);
  }
`;

const spin = keyframes`
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
`;

const float = keyframes`
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-6px);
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

const bounceIn = keyframes`
  0% {
    opacity: 0;
    transform: scale(0.3);
  }

  60% {
    opacity: 1;
    transform: scale(1.15);
  }

  100% {
    transform: scale(1);
  }
`;


// ============================================================
// 📦 DEFAULT DATA
// ============================================================

const DEFAULT_STATS = {
  total_products: 0,
  low_stock_count: 0,
  total_stock_value: 0,
  total_entries_30d: 0,
  total_outputs_30d: 0,
  total_users: 0,
  active_users_7d: 0,
  unread_notifications: 0,
};

const DEFAULT_STOCK_STATUS = {
  status: {
    NORMAL: 0,
    LOW: 0,
    HIGH: 0,
    OUT_OF_STOCK: 0,
  },

  details: {
    NORMAL: [],
    LOW: [],
    HIGH: [],
    OUT_OF_STOCK: [],
  },

  total_quantity: 0,
  total_value: 0,
};


// ============================================================
// 🖥️ MAIN CONTAINER
// ============================================================

const Container = styled.main`
  position: relative;

  width: 100%;
  min-height: 100%;

  padding: 24px;

  background:
    radial-gradient(
      circle at 10% 0%,
      rgba(79, 70, 229, 0.05),
      transparent 30%
    ),
    radial-gradient(
      circle at 100% 10%,
      rgba(124, 58, 237, 0.05),
      transparent 25%
    ),
    ${COLORS.background};

  animation: ${fadeIn} 0.5s ease-out;

  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 16px;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;


// ============================================================
// 📜 SCROLL AREA
// ============================================================

const ScrollContainer = styled.div`
  width: 100%;

  overflow-x: hidden;

  scroll-behavior: smooth;

  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;

  &::-webkit-scrollbar {
    width: 7px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(
      180deg,
      ${COLORS.primary},
      ${COLORS.secondary}
    );

    border-radius: 20px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: ${COLORS.primaryDark};
  }
`;


// ============================================================
// 👋 WELCOME
// ============================================================

const WelcomeMessage = styled.section`
  position: relative;

  overflow: hidden;

  display: flex;
  justify-content: space-between;
  align-items: center;

  gap: 20px;

  padding: 24px 28px;

  margin-bottom: 24px;

  color: white;

  border-radius: 20px;

  background:
    linear-gradient(
      135deg,
      #4f46e5 0%,
      #6366f1 45%,
      #7c3aed 100%
    );

  box-shadow:
    0 12px 35px rgba(79, 70, 229, 0.25);

  animation: ${fadeInScale} 0.65s ease-out;

  &::before {
    content: '';

    position: absolute;

    width: 220px;
    height: 220px;

    top: -100px;
    right: 10%;

    border-radius: 50%;

    background: rgba(255, 255, 255, 0.08);

    animation: ${float} 5s ease-in-out infinite;
  }

  &::after {
    content: '';

    position: absolute;

    width: 160px;
    height: 160px;

    bottom: -90px;
    right: -30px;

    border-radius: 50%;

    background: rgba(255, 255, 255, 0.06);
  }

  .welcome-content {
    position: relative;
    z-index: 1;
  }

  .welcome-icon {
    display: inline-flex;

    align-items: center;
    justify-content: center;

    width: 42px;
    height: 42px;

    margin-bottom: 10px;

    border-radius: 12px;

    background: rgba(255, 255, 255, 0.14);

    backdrop-filter: blur(10px);

    animation: ${float} 4s ease-in-out infinite;
  }

  h2 {
    margin: 0;

    font-size: 22px;
    font-weight: 750;

    letter-spacing: -0.3px;
  }

  p {
    margin: 7px 0 0;

    font-size: 14px;

    color: rgba(255, 255, 255, 0.78);
  }

  .date {
    position: relative;
    z-index: 1;

    padding: 10px 15px;

    border: 1px solid rgba(255, 255, 255, 0.15);

    border-radius: 12px;

    background: rgba(255, 255, 255, 0.1);

    backdrop-filter: blur(10px);

    font-size: 13px;

    color: rgba(255, 255, 255, 0.9);

    white-space: nowrap;
  }

  @media (max-width: 650px) {
    flex-direction: column;
    align-items: flex-start;

    .date {
      width: 100%;
      box-sizing: border-box;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;

    .welcome-icon,
    &::before {
      animation: none;
    }
  }
`;


// ============================================================
// 📊 HEADER
// ============================================================

const Header = styled.header`
  display: flex;

  justify-content: space-between;
  align-items: center;

  gap: 18px;

  margin-bottom: 20px;

  animation: ${slideInLeft} 0.6s ease-out;

  @media (max-width: 700px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

const TitleSection = styled.div`
  display: flex;

  align-items: center;

  gap: 13px;
`;

const TitleIcon = styled.div`
  width: 42px;
  height: 42px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 12px;

  color: ${COLORS.primary};

  background: rgba(79, 70, 229, 0.1);

  box-shadow:
    inset 0 0 0 1px rgba(79, 70, 229, 0.08);

  svg {
    animation: ${float} 4s ease-in-out infinite;
  }
`;

const TitleContent = styled.div`
  display: flex;
  flex-direction: column;

  gap: 3px;
`;

const Title = styled.h1`
  margin: 0;

  color: ${COLORS.text};

  font-size: 23px;
  font-weight: 750;

  letter-spacing: -0.4px;
`;

const Subtitle = styled.span`
  color: ${COLORS.muted};

  font-size: 13px;
`;


// ============================================================
// 🔘 HEADER ACTIONS
// ============================================================

const HeaderActions = styled.div`
  display: flex;

  align-items: center;

  gap: 9px;

  flex-wrap: wrap;

  animation: ${slideInRight} 0.6s ease-out;
`;

const LastUpdate = styled.span`
  padding: 7px 10px;

  color: ${COLORS.muted};

  font-size: 11px;

  border-radius: 8px;

  background: #f1f5f9;

  @media (max-width: 900px) {
    display: none;
  }
`;

const NotificationBadge = styled.button`
  position: relative;

  width: 40px;
  height: 40px;

  display: flex;

  align-items: center;
  justify-content: center;

  border: 1px solid ${COLORS.border};

  border-radius: 11px;

  background: white;

  color: ${COLORS.muted};

  cursor: pointer;

  transition:
    transform 0.25s ease,
    color 0.25s ease,
    background 0.25s ease,
    box-shadow 0.25s ease;

  &:hover {
    color: ${COLORS.primary};

    background: #eef2ff;

    transform: translateY(-2px);

    box-shadow:
      0 6px 18px rgba(79, 70, 229, 0.15);
  }

  &:active {
    transform: scale(0.94);
  }

  svg {
    transition: transform 0.3s ease;
  }

  &:hover svg {
    transform: rotate(-12deg);
  }
`;

const Badge = styled.span`
  position: absolute;

  top: -4px;
  right: -4px;

  min-width: 18px;
  height: 18px;

  padding: 0 4px;

  display: flex;

  align-items: center;
  justify-content: center;

  box-sizing: border-box;

  color: white;

  background: ${COLORS.red};

  border: 2px solid white;

  border-radius: 50%;

  font-size: 9px;
  font-weight: 800;

  animation: ${bounceIn} 0.5s ease-out;

  box-shadow:
    0 2px 8px rgba(239, 68, 68, 0.35);
`;


// ============================================================
// 🔄 REFRESH BUTTON
// ============================================================

const RefreshButton = styled.button`
  position: relative;

  overflow: hidden;

  display: flex;

  align-items: center;
  justify-content: center;

  gap: 8px;

  min-height: 40px;

  padding: 0 15px;

  border: 1px solid ${COLORS.border};

  border-radius: 11px;

  background: white;

  color: ${COLORS.text};

  cursor: pointer;

  font-size: 13px;
  font-weight: 650;

  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease,
    color 0.25s ease;

  &::before {
    content: '';

    position: absolute;

    inset: 0;

    background: linear-gradient(
      110deg,
      transparent 25%,
      rgba(255,255,255,0.7) 50%,
      transparent 75%
    );

    background-size: 200% 100%;

    opacity: 0;

    transition: opacity 0.3s;
  }

  &:hover:not(:disabled) {
    color: ${COLORS.primary};

    background: #eef2ff;

    transform: translateY(-2px);

    box-shadow:
      0 6px 18px rgba(79, 70, 229, 0.12);

    &::before {
      opacity: 1;
      animation: ${shimmer} 1.2s linear;
    }
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .spin {
    animation: ${spin} 0.8s linear infinite;
  }
`;


// ============================================================
// 📦 CONTENT GRIDS
// ============================================================

const DashboardSection = styled.section`
  width: 100%;

  margin-bottom: 20px;

  animation: ${fadeIn} 0.7s ease-out;

  animation-fill-mode: both;
`;

const ChartsGrid = styled.div`
  display: grid;

  grid-template-columns:
    minmax(0, 2fr)
    minmax(300px, 1fr);

  gap: 20px;

  margin-bottom: 20px;

  > * {
    min-width: 0;

    animation: ${fadeInScale} 0.7s ease-out;

    animation-fill-mode: both;
  }

  > *:nth-child(1) {
    animation-delay: 0.1s;
  }

  > *:nth-child(2) {
    animation-delay: 0.2s;
  }

  @media (max-width: 950px) {
    grid-template-columns: 1fr;
  }
`;

const BottomGrid = styled.div`
  display: grid;

  grid-template-columns:
    repeat(2, minmax(0, 1fr));

  gap: 20px;

  margin-bottom: 20px;

  > * {
    min-width: 0;

    animation: ${fadeInScale} 0.7s ease-out;

    animation-fill-mode: both;
  }

  > *:nth-child(1) {
    animation-delay: 0.3s;
  }

  > *:nth-child(2) {
    animation-delay: 0.4s;
  }

  @media (max-width: 850px) {
    grid-template-columns: 1fr;
  }
`;


// ============================================================
// ⏳ LOADING
// ============================================================

const LoadingState = styled.div`
  min-height: 60vh;

  display: flex;

  flex-direction: column;

  align-items: center;
  justify-content: center;

  color: ${COLORS.muted};

  animation: ${fadeIn} 0.4s ease-out;

  .spinner {
    position: relative;

    width: 48px;
    height: 48px;

    margin-bottom: 18px;

    border: 4px solid #e2e8f0;

    border-top-color: ${COLORS.primary};

    border-right-color: ${COLORS.secondary};

    border-radius: 50%;

    animation: ${spin} 0.9s linear infinite;

    box-shadow:
      0 5px 20px rgba(79, 70, 229, 0.12);
  }

  .loading-title {
    margin: 0 0 5px;

    color: ${COLORS.text};

    font-size: 15px;
    font-weight: 650;
  }

  p {
    margin: 0;

    font-size: 13px;
  }
`;


// ============================================================
// ❌ ERROR
// ============================================================

const ErrorState = styled.div`
  min-height: 55vh;

  display: flex;

  flex-direction: column;

  align-items: center;
  justify-content: center;

  text-align: center;

  padding: 30px;

  animation: ${fadeInScale} 0.5s ease-out;

  .error-icon {
    width: 72px;
    height: 72px;

    display: flex;

    align-items: center;
    justify-content: center;

    margin-bottom: 18px;

    border-radius: 20px;

    color: ${COLORS.red};

    background: #fef2f2;

    animation: ${pulse} 2s infinite;
  }

  h3 {
    margin: 0 0 8px;

    color: ${COLORS.text};

    font-size: 19px;
  }

  p {
    max-width: 500px;

    margin: 0 0 20px;

    color: ${COLORS.muted};

    font-size: 13px;
    line-height: 1.6;
  }
`;


// ============================================================
// ⬆️ SCROLL TOP
// ============================================================

const ScrollToTopButton = styled.button`
  position: fixed;

  right: 28px;
  bottom: 28px;

  width: 46px;
  height: 46px;

  display: flex;

  align-items: center;
  justify-content: center;

  border: 1px solid rgba(255,255,255,0.15);

  border-radius: 14px;

  color: white;

  background:
    linear-gradient(
      135deg,
      ${COLORS.primary},
      ${COLORS.secondary}
    );

  cursor: pointer;

  box-shadow:
    0 10px 25px rgba(79, 70, 229, 0.35);

  opacity: ${props =>
    props.$visible ? 1 : 0};

  visibility: ${props =>
    props.$visible ? 'visible' : 'hidden'};

  transform:
    ${props =>
      props.$visible
        ? 'translateY(0) scale(1)'
        : 'translateY(20px) scale(0.8)'};

  transition:
    opacity 0.3s ease,
    visibility 0.3s ease,
    transform 0.3s ease;

  z-index: 1000;

  &:hover {
    transform:
      ${props =>
        props.$visible
          ? 'translateY(-4px) scale(1.05)'
          : 'translateY(20px) scale(0.8)'};

    box-shadow:
      0 14px 30px rgba(79, 70, 229, 0.45);
  }

  &:active {
    transform:
      ${props =>
        props.$visible
          ? 'scale(0.94)'
          : 'translateY(20px) scale(0.8)'};
  }

  @media (max-width: 600px) {
    right: 18px;
    bottom: 18px;
  }
`;


// ============================================================
// 📊 DASHBOARD
// ============================================================

const Dashboard = () => {

  const navigate = useNavigate();

  const { user } = useAuth();

  const { unreadCount } = useNotification();

  const containerRef = useRef(null);

  const [stats, setStats] =
    useState(DEFAULT_STATS);

  const [stockStatus, setStockStatus] =
    useState(DEFAULT_STOCK_STATUS);

  const [movements, setMovements] =
    useState([]);

  const [activities, setActivities] =
    useState([]);

  const [alerts, setAlerts] =
    useState([]);

  const [quickActions, setQuickActions] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(null);

  const [refreshing, setRefreshing] =
    useState(false);

  const [lastUpdate, setLastUpdate] =
    useState(null);

  const [showScrollTop, setShowScrollTop] =
    useState(false);


  // ============================================================
  // 📜 SCROLL
  // ============================================================

  useEffect(() => {

    const handleScroll = () => {

      setShowScrollTop(
        window.scrollY > 450
      );

    };

    window.addEventListener(
      'scroll',
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        'scroll',
        handleScroll
      );
    };

  }, []);


  const scrollToTop = () => {

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });

  };


  // ============================================================
  // 📡 FETCH DATA
  // ============================================================

  const fetchDashboardData =
    useCallback(
      async (showLoading = true) => {

        if (showLoading) {
          setLoading(true);
        }

        setError(null);

        try {

          const response =
            await ApiService.get(
              '/api/dashboard/full_dashboard/'
            );

          if (!response) {
            throw new Error(
              'Réponse vide du serveur'
            );
          }

          if (
            response.success === false
          ) {
            throw new Error(
              response.message ||
              'Erreur du serveur'
            );
          }

          const dashboard =
            response.data ||
            response;


          // SUMMARY

          setStats({
            ...DEFAULT_STATS,

            ...(dashboard.summary || {}),

            unread_notifications:
              dashboard.summary
                ?.unread_notifications ??
              unreadCount ??
              0,
          });


          // STOCK

          setStockStatus(
            dashboard.stock_status ||
            DEFAULT_STOCK_STATUS
          );


          // MOVEMENTS

          setMovements(
            dashboard
              .movement_trends
              ?.daily_movements ||
            []
          );


          // ACTIVITIES

          setActivities(
            dashboard.recent_activities ||
            []
          );


          // ALERTS

          setAlerts(
            dashboard.alerts ||
            []
          );


          // QUICK ACTIONS

          setQuickActions(
            dashboard.quick_actions ||
            []
          );


          setLastUpdate(
            new Date()
          );

        } catch (err) {

          console.error(
            'Dashboard error:',
            err
          );

          const message =
            err?.response?.data?.message ||
            err?.response?.data?.error ||
            err?.message ||
            'Impossible de charger les données du tableau de bord';

          setError(message);

          setStats({
            ...DEFAULT_STATS,

            unread_notifications:
              unreadCount || 0,
          });

          setStockStatus(
            DEFAULT_STOCK_STATUS
          );

          setMovements([]);
          setActivities([]);
          setAlerts([]);
          setQuickActions([]);

        } finally {

          setLoading(false);
          setRefreshing(false);

        }

      },
      [unreadCount]
    );


  // ============================================================
  // 🔄 AUTO REFRESH
  // ============================================================

  useEffect(() => {

    fetchDashboardData(true);

    const interval =
      setInterval(() => {

        fetchDashboardData(false);

      }, 5 * 60 * 1000);

    return () => {
      clearInterval(interval);
    };

  }, [fetchDashboardData]);


  // ============================================================
  // 🔄 MANUAL REFRESH
  // ============================================================

  const handleRefresh =
    async () => {

      if (refreshing) {
        return;
      }

      setRefreshing(true);

      await fetchDashboardData(false);

      toast.success(
        'Tableau de bord actualisé',
        {
          position: 'top-right',
          autoClose: 2500,
        }
      );

    };


  // ============================================================
  // 📅 DATE
  // ============================================================

  const formatDate =
    date => {

      if (!date) {
        return '';
      }

      return date.toLocaleString(
        'fr-FR',
        {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }
      );

    };


  // ============================================================
  // ⏳ LOADING
  // ============================================================

  if (loading) {

    return (
      <Container>

        <LoadingState>

          <div className="spinner" />

          <h3 className="loading-title">
            Chargement du tableau de bord
          </h3>

          <p>
            Récupération des données de stock...
          </p>

        </LoadingState>

      </Container>
    );

  }


  // ============================================================
  // ❌ ERROR
  // ============================================================

  if (error) {

    return (
      <Container>

        <ErrorState>

          <div className="error-icon">

            <AlertCircle size={38} />

          </div>

          <h3>
            Impossible de charger le dashboard
          </h3>

          <p>
            {error}
          </p>

          <RefreshButton
            onClick={handleRefresh}
            disabled={refreshing}
          >

            <RefreshCw
              size={16}
              className={
                refreshing
                  ? 'spin'
                  : ''
              }
            />

            {refreshing
              ? 'Actualisation...'
              : 'Réessayer'}

          </RefreshButton>

        </ErrorState>

      </Container>
    );

  }


  // ============================================================
  // 👤 USER
  // ============================================================

  const userName =
    user?.first_name ||
    user?.email?.split('@')[0] ||
    'Utilisateur';


  const today =
    new Date().toLocaleDateString(
      'fr-FR',
      {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }
    );


  // ============================================================
  // 🎨 RENDER
  // ============================================================

  return (

    <Container ref={containerRef}>

      <ScrollContainer>

        {/* ================================================== */}
        {/* 👋 WELCOME */}
        {/* ================================================== */}

        <WelcomeMessage>

          <div className="welcome-content">

            <div className="welcome-icon">

              <Sparkles size={22} />

            </div>

            <h2>
              Bonjour, {userName} 👋
            </h2>

            <p>
              Bienvenue sur votre espace
              de gestion de stock.
            </p>

          </div>

          <div className="date">

            {today}

          </div>

        </WelcomeMessage>


        {/* ================================================== */}
        {/* 📊 HEADER */}
        {/* ================================================== */}

        <Header>

          <TitleSection>

            <TitleIcon>

              <Package size={21} />

            </TitleIcon>

            <TitleContent>

              <Title>
                Tableau de bord
              </Title>

              <Subtitle>
                Vue globale de votre activité
                et de votre stock
              </Subtitle>

            </TitleContent>

          </TitleSection>


          <HeaderActions>

            {lastUpdate && (

              <LastUpdate>
                Mis à jour à {formatDate(lastUpdate)}
              </LastUpdate>

            )}


            <NotificationBadge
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

            </NotificationBadge>


            <RefreshButton
              onClick={handleRefresh}
              disabled={refreshing}
            >

              <RefreshCw
                size={16}
                className={
                  refreshing
                    ? 'spin'
                    : ''
                }
              />

              {refreshing
                ? 'Actualisation...'
                : 'Actualiser'}

            </RefreshButton>

          </HeaderActions>

        </Header>


        {/* ================================================== */}
        {/* 📈 STATS */}
        {/* ================================================== */}

        <DashboardSection>

          <DashboardStats
            stats={stats}
          />

        </DashboardSection>


        {/* ================================================== */}
        {/* 📊 CHARTS */}
        {/* ================================================== */}

        <ChartsGrid>

          <MovementChart
            data={movements}
          />

          <StockStatus
            data={stockStatus}
          />

        </ChartsGrid>


        {/* ================================================== */}
        {/* 🔔 ACTIVITIES / ALERTS */}
        {/* ================================================== */}

        <BottomGrid>

          <RecentActivities
            activities={activities}
          />

          <AlertsList
            alerts={alerts}
          />

        </BottomGrid>


        {/* ================================================== */}
        {/* ⚡ QUICK ACTIONS */}
        {/* ================================================== */}

        <DashboardSection>

          <QuickActions
            user={user}
            actions={quickActions}
          />

        </DashboardSection>

      </ScrollContainer>


      {/* ================================================== */}
      {/* ⬆️ SCROLL TOP */}
      {/* ================================================== */}

      <ScrollToTopButton
        $visible={showScrollTop}
        onClick={scrollToTop}
        aria-label="Retour en haut"
      >

        <ChevronUp size={21} />

      </ScrollToTopButton>

    </Container>

  );

};


export default Dashboard;