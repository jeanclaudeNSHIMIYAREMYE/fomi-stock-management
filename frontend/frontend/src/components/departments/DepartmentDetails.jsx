import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Building2,
  User,
  Users,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ChevronRight,
  CheckCircle,
  XCircle,
  FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Container = styled.div`
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f3f4f6;
  flex-wrap: wrap;
  gap: 16px;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
`;

const BackButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.2s;

  &:hover {
    background: #f3f4f6;
    color: #1f2937;
  }
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;

  background: ${props =>
    props.active ? '#d1fae5' : '#fee2e2'};

  color: ${props =>
    props.active ? '#065f46' : '#991b1b'};
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &.edit {
    background: #f59e0b;
    color: white;

    &:hover {
      background: #d97706;
    }
  }

  &.delete {
    background: #ef4444;
    color: white;

    &:hover {
      background: #dc2626;
    }
  }

  &.outline {
    background: transparent;
    color: #6b7280;
    border: 1px solid #e5e7eb;

    &:hover {
      background: #f3f4f6;
    }
  }
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const InfoCard = styled.div`
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;

  .label {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    color: #6b7280;
    letter-spacing: 0.05em;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .value {
    font-size: 16px;
    font-weight: 500;
    color: #1f2937;
  }
`;

const DetailSection = styled.div`
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
`;

const DetailRow = styled.div`
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: 16px;
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;

  .label {
    font-weight: 500;
    color: #6b7280;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .value {
    color: #1f2937;
    font-size: 14px;
  }

  &:last-child {
    border-bottom: none;
  }
`;

const SubDeptList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 8px 0;

  li {
    padding: 6px 0;
    display: flex;
    align-items: center;
    gap: 8px;
    border-bottom: 1px solid #f3f4f6;

    &:last-child {
      border-bottom: none;
    }
  }
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 40px;
  color: #6b7280;
`;

const DepartmentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);

  // ============================================================
  // PERMISSIONS
  // ============================================================
  //
  // ADMIN:
  //   Voir + Modifier + Supprimer
  //
  // STOREKEEPER:
  //   Voir seulement
  //
  // SUPERUSER:
  //   Voir + Modifier + Supprimer
  //
  // ============================================================

  const isAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'admin' ||
    user?.is_superuser === true;

  const isStorekeeper =
    user?.role === 'STOREKEEPER' ||
    user?.role === 'storekeeper';

  // Permission pour modifier/supprimer
  const canManage = isAdmin;

  // Permission pour consulter
  const canView =
    isAdmin ||
    isStorekeeper ||
    !!user;

  // ============================================================
  // FETCH DEPARTMENT
  // ============================================================

  useEffect(() => {
    fetchDepartment();
  }, [id]);

  const fetchDepartment = async () => {
    try {
      const data = await ApiService.get(
        endpoints.DEPARTMENT_ENDPOINTS.DETAIL(id)
      );

      setDepartment(data);
    } catch (error) {
      console.error(
        'Error fetching department:',
        error
      );

      navigate('/departments');
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // DELETE
  // ============================================================

  const handleDelete = async () => {
    // STOREKEEPER ne peut pas supprimer
    if (!canManage) {
      console.warn(
        'Permission refusée : suppression réservée à ADMIN.'
      );
      return;
    }

    if (
      window.confirm(
        'Êtes-vous sûr de vouloir supprimer ce département ?'
      )
    ) {
      try {
        await ApiService.delete(
          endpoints.DEPARTMENT_ENDPOINTS.DELETE(id)
        );

        navigate('/departments');
      } catch (error) {
        console.error(
          'Error deleting department:',
          error
        );
      }
    }
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>
          Chargement du département...
        </LoadingSpinner>
      </Container>
    );
  }

  // ============================================================
  // NOT FOUND
  // ============================================================

  if (!department) {
    return (
      <Container>
        <p>Département non trouvé</p>
      </Container>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <Container>

      {/* ======================================================
          HEADER
      ====================================================== */}

      <Header>

        <HeaderLeft>

          <BackButton
            onClick={() =>
              navigate('/departments')
            }
          >
            <ArrowLeft size={20} />
            Retour
          </BackButton>

          <Title>
            {department.name}
          </Title>

          <StatusBadge
            active={department.is_active}
          >
            {department.is_active ? (
              <>
                <CheckCircle size={14} />
                Actif
              </>
            ) : (
              <>
                <XCircle size={14} />
                Inactif
              </>
            )}
          </StatusBadge>

          <span
            style={{
              fontSize: '14px',
              color: '#6b7280'
            }}
          >
            Code: {department.code}
          </span>

        </HeaderLeft>

        {/* ====================================================
            ACTIONS
            ADMIN UNIQUEMENT
            STOREKEEPER NE VOIT PAS LES BOUTONS
        ==================================================== */}

        {canManage && (
          <Actions>

            <Button
              className="outline"
              onClick={() =>
                navigate(
                  `/departments/${id}/edit`
                )
              }
            >
              <Edit size={16} />
              Modifier
            </Button>

            <Button
              className="delete"
              onClick={handleDelete}
            >
              <Trash2 size={16} />
              Supprimer
            </Button>

          </Actions>
        )}

      </Header>

      {/* ======================================================
          INFORMATIONS PRINCIPALES
      ====================================================== */}

      <InfoGrid>

        {/* CODE */}

        <InfoCard>

          <div className="label">
            <Building2 size={14} />
            Code
          </div>

          <div className="value">
            {department.code}
          </div>

        </InfoCard>

        {/* RESPONSABLE */}

        <InfoCard>

          <div className="label">
            <User size={14} />
            Responsable
          </div>

          <div className="value">

            {department.manager ? (
              department.manager.full_name ||
              department.manager.email
            ) : (
              <span
                style={{
                  color: '#9ca3af'
                }}
              >
                Non assigné
              </span>
            )}

          </div>

        </InfoCard>

        {/* UTILISATEURS */}

        <InfoCard>

          <div className="label">
            <Users size={14} />
            Utilisateurs
          </div>

          <div className="value">
            {department.total_users || 0}
          </div>

        </InfoCard>

      </InfoGrid>

      {/* ======================================================
          DETAILS
      ====================================================== */}

      <DetailSection>

        {/* DEPARTEMENT PARENT */}

        {department.parent_department && (
          <DetailRow>

            <div className="label">
              <Building2 size={14} />
              Département parent
            </div>

            <div className="value">
              {department.parent_department_detail?.name ||
                department.parent_department}
            </div>

          </DetailRow>
        )}

        {/* SOUS-DEPARTEMENTS */}

        {department.sub_departments &&
          department.sub_departments.length > 0 && (
            <DetailRow>

              <div className="label">
                <Building2 size={14} />
                Sous-départements
              </div>

              <div className="value">

                <SubDeptList>

                  {department.sub_departments.map(
                    sub => (
                      <li key={sub.id}>

                        <ChevronRight
                          size={14}
                          color="#6b7280"
                        />

                        {sub.name}

                      </li>
                    )
                  )}

                </SubDeptList>

              </div>

            </DetailRow>
          )}

        {/* DESCRIPTION */}

        {department.description && (
          <DetailRow>

            <div className="label">
              <FileText size={14} />
              Description
            </div>

            <div className="value">
              {department.description}
            </div>

          </DetailRow>
        )}

        {/* LOCALISATION */}

        {department.location && (
          <DetailRow>

            <div className="label">
              <MapPin size={14} />
              Localisation
            </div>

            <div className="value">
              {department.location}
            </div>

          </DetailRow>
        )}

        {/* TELEPHONE */}

        {department.phone && (
          <DetailRow>

            <div className="label">
              <Phone size={14} />
              Téléphone
            </div>

            <div className="value">
              {department.phone}
            </div>

          </DetailRow>
        )}

        {/* EMAIL */}

        {department.email && (
          <DetailRow>

            <div className="label">
              <Mail size={14} />
              Email
            </div>

            <div className="value">
              {department.email}
            </div>

          </DetailRow>
        )}

        {/* DATE DE CREATION */}

        <DetailRow>

          <div className="label">
            <Calendar size={14} />
            Créé le
          </div>

          <div className="value">

            {department.created_at &&
              new Date(
                department.created_at
              ).toLocaleDateString('fr-FR')}

            {department.created_by && (
              <span
                style={{
                  marginLeft: '8px',
                  color: '#6b7280'
                }}
              >
                par{' '}
                {department.created_by.full_name ||
                  department.created_by.email}
              </span>
            )}

          </div>

        </DetailRow>

        {/* DERNIERE MISE A JOUR */}

        <DetailRow>

          <div className="label">
            <Calendar size={14} />
            Dernière mise à jour
          </div>

          <div className="value">

            {department.updated_at &&
              new Date(
                department.updated_at
              ).toLocaleDateString('fr-FR')}

            {department.updated_by && (
              <span
                style={{
                  marginLeft: '8px',
                  color: '#6b7280'
                }}
              >
                par{' '}
                {department.updated_by.full_name ||
                  department.updated_by.email}
              </span>
            )}

          </div>

        </DetailRow>

      </DetailSection>

    </Container>
  );
};

export default DepartmentDetails;