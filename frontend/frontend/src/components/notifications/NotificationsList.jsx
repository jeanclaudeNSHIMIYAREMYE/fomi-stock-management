import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import { Bell, Check, CheckCheck, X, Eye, Filter, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

const Container = styled.div`
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
  font-size: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const TitleBadge = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  background: #f3f4f6;
  padding: 2px 10px;
  border-radius: 12px;
`;

const UnreadBadge = styled.span`
  font-size: 14px;
  font-weight: 500;
  background: #ef4444;
  color: white;
  padding: 2px 10px;
  border-radius: 12px;
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
`;

const FilterSelect = styled.select`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  color: #1f2937;
  cursor: pointer;
  outline: none;
  
  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => props.$success && `
    background: #10b981;
    color: white;
    
    &:hover {
      background: #059669;
    }
  `}
  
  ${props => props.$outline && `
    background: transparent;
    color: #6b7280;
    border: 1px solid #e5e7eb;
    
    &:hover {
      background: #f3f4f6;
    }
  `}
`;

const NotificationList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const NotificationItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px 20px;
  border-radius: 8px;
  background: ${props => props.$read ? 'white' : '#f0f7ff'};
  border: 1px solid ${props => props.$read ? '#e5e7eb' : '#93c5fd'};
  transition: all 0.2s;
  cursor: ${props => props.$clickable ? 'pointer' : 'default'};
  
  &:hover {
    border-color: #93c5fd;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
`;

const NotificationIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  ${props => {
    switch(props.$type) {
      case 'INFO':
        return `
          background: #dbeafe;
          color: #1e40af;
        `;
      case 'SUCCESS':
        return `
          background: #d1fae5;
          color: #065f46;
        `;
      case 'WARNING':
        return `
          background: #fef3c7;
          color: #92400e;
        `;
      case 'ERROR':
        return `
          background: #fee2e2;
          color: #991b1b;
        `;
      default:
        return `
          background: #f3f4f6;
          color: #6b7280;
        `;
    }
  }}
`;

const NotificationContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const NotificationTitle = styled.div`
  font-weight: ${props => props.$read ? '500' : '600'};
  color: #1f2937;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const NotificationMessage = styled.div`
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
`;

const NotificationMeta = styled.div`
  display: flex;
  gap: 16px;
  margin-top: 8px;
  font-size: 12px;
  color: #9ca3af;
  
  span {
    display: flex;
    align-items: center;
    gap: 4px;
  }
`;

const NotificationActions = styled.div`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
`;

const IconButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s;
  color: #9ca3af;
  
  &:hover {
    background: #f3f4f6;
    color: #3b82f6;
  }
  
  &.read:hover {
    color: #10b981;
  }
  
  &.delete:hover {
    color: #ef4444;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
  
  .icon {
    color: #d1d5db;
    margin-bottom: 16px;
  }
  
  h3 {
    margin: 0 0 8px;
    color: #1f2937;
  }
  
  p {
    margin: 0;
    font-size: 14px;
  }
`;

const Pagination = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
`;

const PageInfo = styled.span`
  font-size: 14px;
  color: #6b7280;
`;

const PageButtons = styled.div`
  display: flex;
  gap: 4px;
`;

const PageButton = styled.button`
  padding: 6px 12px;
  border: 1px solid ${props => props.$active ? '#3b82f6' : '#d1d5db'};
  border-radius: 6px;
  background: ${props => props.$active ? '#3b82f6' : 'white'};
  color: ${props => props.$active ? 'white' : '#1f2937'};
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover:not(:disabled) {
    background: ${props => props.$active ? '#2563eb' : '#f3f4f6'};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const NotificationsList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotification();
  
  const [filterType, setFilterType] = useState('');
  const [filterRead, setFilterRead] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });

  const filteredNotifications = notifications.filter(notif => {
    if (filterType && notif.type !== filterType) return false;
    if (filterRead === 'read' && !notif.is_read) return false;
    if (filterRead === 'unread' && notif.is_read) return false;
    return true;
  });

  const getTimeAgo = (date) => {
    if (!date) return 'Récemment';
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `${minutes} min`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}j`;
    return new Date(date).toLocaleDateString('fr-FR');
  };

  const getTypeLabel = (type) => {
    switch(type) {
      case 'INFO': return 'Information';
      case 'SUCCESS': return 'Succès';
      case 'WARNING': return 'Avertissement';
      case 'ERROR': return 'Erreur';
      default: return type;
    }
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'INFO': return 'ℹ️';
      case 'SUCCESS': return '✅';
      case 'WARNING': return '⚠️';
      case 'ERROR': return '❌';
      default: return '📝';
    }
  };

  if (loading) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Chargement des notifications...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <Bell size={24} />
          Notifications
          <TitleBadge>{notifications.length}</TitleBadge>
          {unreadCount > 0 && (
            <UnreadBadge>{unreadCount} non lues</UnreadBadge>
          )}
        </Title>
        <Actions>
          <FilterSelect 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="">Tous les types</option>
            <option value="INFO">Information</option>
            <option value="SUCCESS">Succès</option>
            <option value="WARNING">Avertissement</option>
            <option value="ERROR">Erreur</option>
          </FilterSelect>
          <FilterSelect 
            value={filterRead} 
            onChange={(e) => setFilterRead(e.target.value)}
          >
            <option value="">Tous</option>
            <option value="unread">Non lues</option>
            <option value="read">Lues</option>
          </FilterSelect>
          {unreadCount > 0 && (
            <Button $success onClick={markAllAsRead}>
              <CheckCheck size={16} /> Tout marquer comme lu
            </Button>
          )}
        </Actions>
      </Header>

      {filteredNotifications.length === 0 ? (
        <EmptyState>
          <Bell className="icon" size={48} />
          <h3>Aucune notification</h3>
          <p>
            {filterType || filterRead
              ? 'Essayez avec d\'autres filtres'
              : 'Vous n\'avez pas encore de notifications'}
          </p>
        </EmptyState>
      ) : (
        <NotificationList>
          {filteredNotifications.map((notification) => (
            <NotificationItem 
              key={notification.id}
              $read={notification.is_read}
              $clickable={!!notification.link}
            >
              <NotificationIcon $type={notification.type}>
                {getTypeIcon(notification.type)}
              </NotificationIcon>
              <NotificationContent>
                <NotificationTitle $read={notification.is_read}>
                  {notification.title}
                  {!notification.is_read && (
                    <span style={{ 
                      width: '8px', 
                      height: '8px', 
                      borderRadius: '50%', 
                      background: '#3b82f6',
                      display: 'inline-block'
                    }} />
                  )}
                </NotificationTitle>
                <NotificationMessage>{notification.message}</NotificationMessage>
                <NotificationMeta>
                  <span>
                    <Clock size={12} />
                    {getTimeAgo(notification.created_at)}
                  </span>
                  <span>
                    <span style={{ 
                      padding: '2px 8px', 
                      borderRadius: '4px',
                      background: '#f3f4f6',
                      fontSize: '11px'
                    }}>
                      {getTypeLabel(notification.type)}
                    </span>
                  </span>
                </NotificationMeta>
              </NotificationContent>
              <NotificationActions>
                {!notification.is_read && (
                  <IconButton 
                    className="read" 
                    onClick={() => markAsRead(notification.id)}
                    title="Marquer comme lu"
                  >
                    <Check size={16} />
                  </IconButton>
                )}
                <IconButton 
                  className="delete" 
                  onClick={() => {/* handleDelete */}}
                  title="Supprimer"
                >
                  <X size={16} />
                </IconButton>
              </NotificationActions>
            </NotificationItem>
          ))}
        </NotificationList>
      )}
    </Container>
  );
};

export default NotificationsList;