import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService, endpoints } from '../../api';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Building2,
  Users,
  ChevronRight,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { toast } from 'react-toastify';

// ============================================================
// STYLED COMPONENTS
// ============================================================

const Container = styled.div`
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f3f4f6;
  flex-wrap: wrap;
  gap: 16px;
`;

const Title = styled.h2`
  margin: 0;
  color: #1f2937;
  font-size: 24px;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const TitleIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  background: #eff6ff;
  color: #3b82f6;
  border-radius: 8px;
`;

const TitleBadge = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
  background: #f3f4f6;
  padding: 3px 10px;
  border-radius: 12px;
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 9px 14px;
  gap: 10px;
  min-width: 280px;
  border: 1px solid transparent;
  transition: all 0.2s;

  &:focus-within {
    border-color: #3b82f6;
    background: white;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  @media (max-width: 768px) {
    flex: 1;
    min-width: 200px;
  }
`;

const SearchInput = styled.input`
  border: none;
  background: none;
  outline: none;
  flex: 1;
  font-size: 14px;
  color: #1f2937;

  &::placeholder {
    color: #9ca3af;
  }
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &.primary {
    background: #3b82f6;
    color: white;

    &:hover:not(:disabled) {
      background: #2563eb;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }
  }

  &.secondary {
    background: #f3f4f6;
    color: #1f2937;

    &:hover:not(:disabled) {
      background: #e5e7eb;
    }
  }
`;

const TableWrapper = styled.div`
  overflow-x: auto;
  border: 1px solid #f3f4f6;
  border-radius: 8px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 850px;
`;

const Thead = styled.thead`
  background: #f9fafb;
  border-bottom: 2px solid #e5e7eb;
`;

const Th = styled.th`
  padding: 13px 16px;
  text-align: left;
  font-weight: 600;
  color: #4b5563;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
`;

const Tbody = styled.tbody`
  tr {
    border-bottom: 1px solid #f3f4f6;
    transition: background 0.15s;

    &:hover {
      background: #f9fafb;
    }
  }

  tr:last-child {
    border-bottom: none;
  }
`;

const Td = styled.td`
  padding: 14px 16px;
  color: #1f2937;
  font-size: 14px;
  vertical-align: middle;
`;

const DeptInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;

  .name {
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: 600;
    color: #1f2937;
  }

  .code {
    font-size: 12px;
    color: #6b7280;
  }
`;

const ManagerInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;

  .name {
    font-weight: 500;
    color: #1f2937;
  }

  .title {
    font-size: 12px;
    color: #6b7280;
  }
`;

const UserCount = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #4b5563;
  font-size: 14px;
`;

const CodeBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  background: #f3f4f6;
  color: #374151;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;

  background: ${({ $active }) =>
    $active ? '#d1fae5' : '#fee2e2'};

  color: ${({ $active }) =>
    $active ? '#065f46' : '#991b1b'};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 4px;
  justify-content: flex-end;
`;

const IconButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 7px;
  border-radius: 6px;
  transition: all 0.2s;
  color: #6b7280;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    background: #f3f4f6;
  }

  &.view:hover:not(:disabled) {
    color: #3b82f6;
    background: #eff6ff;
  }

  &.edit:hover:not(:disabled) {
    color: #f59e0b;
    background: #fffbeb;
  }

  &.delete:hover:not(:disabled) {
    color: #ef4444;
    background: #fef2f2;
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
    font-size: 18px;
  }

  p {
    margin: 0 0 20px;
    font-size: 14px;
  }
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 50px 20px;
  color: #6b7280;
  font-size: 14px;
`;

const Pagination = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
  flex-wrap: wrap;
  gap: 12px;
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
  border: 1px solid
    ${({ $active }) => ($active ? '#3b82f6' : '#d1d5db')};
  border-radius: 6px;

  background: ${({ $active }) =>
    $active ? '#3b82f6' : 'white'};

  color: ${({ $active }) =>
    $active ? 'white' : '#1f2937'};

  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;

  &:hover:not(:disabled) {
    background: ${({ $active }) =>
      $active ? '#2563eb' : '#f3f4f6'};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// ============================================================
// COMPONENT
// ============================================================

const DepartmentsList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });

  const debouncedSearch = useDebounce(searchTerm, 500);

  const isAdmin =
    user?.role === 'ADMIN' ||
    user?.is_superuser === true;

  // ============================================================
  // CHARGEMENT
  // ============================================================

  useEffect(() => {
    fetchDepartments();
  }, [
    debouncedSearch,
    pagination.page,
    pagination.pageSize,
  ]);

  const fetchDepartments = async () => {
    setLoading(true);

    try {
      const params = {
        page: pagination.page,
        page_size: pagination.pageSize,
      };

      if (debouncedSearch.trim()) {
        params.search = debouncedSearch.trim();
      }

      const data = await ApiService.get(
        endpoints.DEPARTMENT_ENDPOINTS.LIST,
        params
      );

      if (data && Array.isArray(data.results)) {
        setDepartments(data.results);

        setPagination((prev) => ({
          ...prev,
          total: data.count ?? data.results.length,
        }));

        return;
      }

      if (Array.isArray(data)) {
        setDepartments(data);

        setPagination((prev) => ({
          ...prev,
          total: data.length,
        }));

        return;
      }

      setDepartments([]);

      setPagination((prev) => ({
        ...prev,
        total: 0,
      }));

    } catch (error) {
      console.error(
        'Erreur lors du chargement des départements:',
        error
      );

      setDepartments([]);

      toast.error(
        error.response?.data?.message ||
        'Erreur lors du chargement des départements'
      );

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // SUPPRESSION
  // ============================================================

  const handleDelete = async (id) => {
    if (!isAdmin) {
      toast.error(
        "Vous n'avez pas la permission de supprimer ce département."
      );
      return;
    }

    const confirmed = window.confirm(
      'Êtes-vous sûr de vouloir supprimer ce département ?'
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
      await ApiService.delete(
        endpoints.DEPARTMENT_ENDPOINTS.DELETE(id)
      );

      toast.success(
        'Département supprimé avec succès.'
      );

      if (
        departments.length === 1 &&
        pagination.page > 1
      ) {
        setPagination((prev) => ({
          ...prev,
          page: prev.page - 1,
        }));
      } else {
        await fetchDepartments();
      }

    } catch (error) {
      console.error(
        'Erreur lors de la suppression:',
        error
      );

      const status = error.response?.status;

      if (status === 401) {
        toast.error(
          'Votre session a expiré. Veuillez vous reconnecter.'
        );
      } else if (status === 403) {
        toast.error(
          "Vous n'avez pas la permission de supprimer ce département."
        );
      } else if (status === 404) {
        toast.error('Département non trouvé.');
      } else {
        toast.error(
          error.response?.data?.message ||
          'Erreur lors de la suppression.'
        );
      }

    } finally {
      setDeletingId(null);
    }
  };

  // ============================================================
  // RECHERCHE
  // ============================================================

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);

    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  // ============================================================
  // PAGINATION
  // ============================================================

  const handlePageChange = (page) => {
    const totalPages = Math.ceil(
      pagination.total / pagination.pageSize
    );

    if (page < 1 || page > totalPages) {
      return;
    }

    setPagination((prev) => ({
      ...prev,
      page,
    }));
  };

  const totalPages = Math.ceil(
    pagination.total / pagination.pageSize
  );

  // ============================================================
  // LOADING
  // ============================================================

  if (loading && departments.length === 0) {
    return (
      <Container>
        <LoadingState>
          Chargement des départements...
        </LoadingState>
      </Container>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <Container>

      {/* HEADER */}

      <Header>
        <Title>
          <TitleIcon>
            <Building2 size={21} />
          </TitleIcon>

          Départements

          <TitleBadge>
            {pagination.total}
          </TitleBadge>
        </Title>

        <Actions>
          <SearchBar>
            <Search size={18} color="#6b7280" />

            <SearchInput
              type="text"
              placeholder="Rechercher un département..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </SearchBar>

          {isAdmin && (
            <Button
              type="button"
              className="primary"
              onClick={() =>
                navigate('/departments/new')
              }
            >
              <Plus size={18} />
              Nouveau département
            </Button>
          )}
        </Actions>
      </Header>

      {/* EMPTY */}

      {departments.length === 0 ? (

        <EmptyState>

          <Building2
            className="icon"
            size={48}
          />

          <h3>
            Aucun département trouvé
          </h3>

          <p>
            {searchTerm
              ? "Essayez avec d'autres mots-clés."
              : "Commencez par créer votre premier département."
            }
          </p>

          {isAdmin && !searchTerm && (
            <Button
              type="button"
              className="primary"
              onClick={() =>
                navigate('/departments/new')
              }
            >
              <Plus size={18} />
              Créer un département
            </Button>
          )}

        </EmptyState>

      ) : (

        <>
          {/* TABLE */}

          <TableWrapper>

            <Table>

              <Thead>
                <tr>
                  <Th>Département</Th>
                  <Th>Code</Th>
                  <Th>Responsable</Th>
                  <Th>Utilisateurs</Th>
                  <Th>Statut</Th>

                  <Th
                    style={{
                      textAlign: 'right',
                    }}
                  >
                    Actions
                  </Th>
                </tr>
              </Thead>

              <Tbody>

                {departments.map((dept) => (

                  <tr key={dept.id}>

                    {/* DEPARTEMENT */}

                    <Td>
                      <DeptInfo>

                        <div className="name">

                          {dept.parent_department && (
                            <ChevronRight
                              size={14}
                              color="#9ca3af"
                            />
                          )}

                          {dept.name}

                        </div>

                        <div className="code">
                          Ref:{' '}
                          {dept.reference ||
                            dept.code ||
                            '-'}
                        </div>

                      </DeptInfo>
                    </Td>

                    {/* CODE */}

                    <Td>
                      <CodeBadge>
                        {dept.code || '-'}
                      </CodeBadge>
                    </Td>

                    {/* RESPONSABLE */}

                    <Td>

                      {dept.manager ? (

                        <ManagerInfo>

                          <div className="name">
                            {dept.manager.full_name ||
                              dept.manager.email ||
                              '-'}
                          </div>

                          <div className="title">
                            Responsable
                          </div>

                        </ManagerInfo>

                      ) : (

                        <span
                          style={{
                            color: '#9ca3af',
                            fontSize: '13px',
                          }}
                        >
                          Non assigné
                        </span>

                      )}

                    </Td>

                    {/* UTILISATEURS */}

                    <Td>

                      <UserCount>

                        <Users
                          size={15}
                          color="#6b7280"
                        />

                        {dept.total_users || 0}

                      </UserCount>

                    </Td>

                    {/* STATUT */}

                    <Td>

                      <StatusBadge
                        $active={dept.is_active}
                      >

                        {dept.is_active ? (
                          <>
                            <CheckCircle size={12} />
                            Actif
                          </>
                        ) : (
                          <>
                            <XCircle size={12} />
                            Inactif
                          </>
                        )}

                      </StatusBadge>

                    </Td>

                    {/* ACTIONS */}

                    <Td
                      style={{
                        textAlign: 'right',
                      }}
                    >

                      <ActionButtons>

                        {/* VOIR */}

                        <IconButton
                          type="button"
                          className="view"
                          onClick={() =>
                            navigate(
                              `/departments/${dept.id}`
                            )
                          }
                          title="Voir les détails"
                        >
                          <Eye size={16} />
                        </IconButton>

                        {/* MODIFIER */}

                        {isAdmin && (
                          <IconButton
                            type="button"
                            className="edit"
                            onClick={() =>
                              navigate(
                                `/departments/${dept.id}/edit`
                              )
                            }
                            title="Modifier"
                          >
                            <Edit size={16} />
                          </IconButton>
                        )}

                        {/* SUPPRIMER */}

                        {isAdmin && (
                          <IconButton
                            type="button"
                            className="delete"
                            onClick={() =>
                              handleDelete(dept.id)
                            }
                            disabled={
                              deletingId === dept.id
                            }
                            title="Supprimer"
                          >
                            {deletingId === dept.id ? (
                              <span>...</span>
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </IconButton>
                        )}

                      </ActionButtons>

                    </Td>

                  </tr>

                ))}

              </Tbody>

            </Table>

          </TableWrapper>

          {/* PAGINATION */}

          {totalPages > 1 && (

            <Pagination>

              <PageInfo>

                Affichage{' '}

                {(
                  (pagination.page - 1) *
                  pagination.pageSize
                ) + 1}

                {' - '}

                {Math.min(
                  pagination.page *
                    pagination.pageSize,
                  pagination.total
                )}

                {' sur '}

                {pagination.total}

              </PageInfo>

              <PageButtons>

                {/* PRECEDENT */}

                <PageButton
                  type="button"
                  onClick={() =>
                    handlePageChange(
                      pagination.page - 1
                    )
                  }
                  disabled={
                    pagination.page === 1
                  }
                >
                  Précédent
                </PageButton>

                {/* NUMEROS */}

                {Array.from(
                  {
                    length: Math.min(
                      totalPages,
                      5
                    ),
                  },
                  (_, index) => {

                    let pageNumber;

                    if (totalPages <= 5) {

                      pageNumber = index + 1;

                    } else if (
                      pagination.page <= 3
                    ) {

                      pageNumber = index + 1;

                    } else if (
                      pagination.page >=
                      totalPages - 2
                    ) {

                      pageNumber =
                        totalPages - 4 + index;

                    } else {

                      pageNumber =
                        pagination.page -
                        2 +
                        index;

                    }

                    return (
                      <PageButton
                        key={pageNumber}
                        type="button"
                        $active={
                          pageNumber ===
                          pagination.page
                        }
                        onClick={() =>
                          handlePageChange(
                            pageNumber
                          )
                        }
                      >
                        {pageNumber}
                      </PageButton>
                    );
                  }
                )}

                {/* SUIVANT */}

                <PageButton
                  type="button"
                  onClick={() =>
                    handlePageChange(
                      pagination.page + 1
                    )
                  }
                  disabled={
                    pagination.page ===
                    totalPages
                  }
                >
                  Suivant
                </PageButton>

              </PageButtons>

            </Pagination>

          )}

        </>

      )}

    </Container>
  );
};

export default DepartmentsList;