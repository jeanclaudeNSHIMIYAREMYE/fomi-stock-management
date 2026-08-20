import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ApiService } from '../../api';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  FolderTree,
  AlertCircle,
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
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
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

const Actions = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 8px 14px;
  gap: 10px;
  min-width: 250px;
  border: 1px solid transparent;
  transition: all 0.2s;

  &:focus-within {
    border-color: #3b82f6;
    background: white;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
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
  gap: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  ${props =>
    props.primary &&
    `
      background: #3b82f6;
      color: white;

      &:hover {
        background: #2563eb;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      }
    `}
`;

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 700px;
`;

const Thead = styled.thead`
  background: #f9fafb;
  border-bottom: 2px solid #e5e7eb;
`;

const Th = styled.th`
  padding: 12px 16px;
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

    &:last-child {
      border-bottom: none;
    }
  }
`;

const Td = styled.td`
  padding: 12px 16px;
  color: #1f2937;
  font-size: 14px;
  vertical-align: middle;
`;

const CodeBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 6px;
  background: #f3f4f6;
  color: #374151;
  font-size: 12px;
  font-weight: 600;
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;

  ${props =>
    props.active
      ? `
        background: #d1fae5;
        color: #065f46;
      `
      : `
        background: #fee2e2;
        color: #991b1b;
      `}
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
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s;
  color: #6b7280;

  &:hover {
    background: #f3f4f6;
  }

  &.view:hover {
    color: #3b82f6;
    background: #eff6ff;
  }

  &.edit:hover {
    color: #f59e0b;
    background: #fffbeb;
  }

  &.delete:hover {
    color: #ef4444;
    background: #fef2f2;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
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
    margin: 0 0 20px;
    font-size: 14px;
  }
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #6b7280;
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
    ${props => (props.active ? '#3b82f6' : '#d1d5db')};
  border-radius: 6px;
  background: ${props => (props.active ? '#3b82f6' : 'white')};
  color: ${props => (props.active ? 'white' : '#1f2937')};
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;

  &:hover:not(:disabled) {
    background: ${props =>
      props.active ? '#2563eb' : '#f3f4f6'};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// ============================================================
// COMPONENT
// ============================================================

const CategoriesList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [categories, setCategories] = useState([]);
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
    user?.role === 'admin' ||
    user?.is_superuser === true;

  // ============================================================
  // FETCH
  // ============================================================

  useEffect(() => {
    fetchCategories();
  }, [debouncedSearch, pagination.page, pagination.pageSize]);

  const fetchCategories = async () => {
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
        '/api/categories/',
        params
      );

      if (data && Array.isArray(data.results)) {
        setCategories(data.results);

        setPagination(prev => ({
          ...prev,
          total: data.count || data.results.length,
        }));
      } else if (Array.isArray(data)) {
        setCategories(data);

        setPagination(prev => ({
          ...prev,
          total: data.length,
        }));
      } else {
        setCategories([]);

        setPagination(prev => ({
          ...prev,
          total: 0,
        }));
      }
    } catch (error) {
      console.error(
        'Erreur lors du chargement des catégories:',
        error
      );

      setCategories([]);

      toast.error(
        error.response?.data?.message ||
          'Erreur lors du chargement des catégories'
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // DELETE
  // ============================================================

  const handleDelete = async id => {
    if (!isAdmin) {
      toast.error(
        "Vous n'avez pas la permission de supprimer cette catégorie."
      );
      return;
    }

    const confirmed = window.confirm(
      'Êtes-vous sûr de vouloir supprimer cette catégorie ?'
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
      await ApiService.delete(`/api/categories/${id}/`);

      toast.success(
        'Catégorie supprimée avec succès.'
      );

      if (
        categories.length === 1 &&
        pagination.page > 1
      ) {
        setPagination(prev => ({
          ...prev,
          page: prev.page - 1,
        }));
      } else {
        fetchCategories();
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
          "Vous n'avez pas la permission de supprimer cette catégorie."
        );
      } else if (status === 404) {
        toast.error('Catégorie non trouvée.');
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
  // NAVIGATION
  // ============================================================

  const handleAdd = () => {
    navigate('/categories/new');
  };

  const handleView = id => {
    navigate(`/categories/${id}`);
  };

  const handleEdit = id => {
    navigate(`/categories/${id}/edit`);
  };

  // ============================================================
  // SEARCH
  // ============================================================

  const handleSearchChange = e => {
    setSearchTerm(e.target.value);

    setPagination(prev => ({
      ...prev,
      page: 1,
    }));
  };

  // ============================================================
  // PAGINATION
  // ============================================================

  const totalPages = Math.ceil(
    pagination.total / pagination.pageSize
  );

  const handlePageChange = page => {
    if (page < 1 || page > totalPages) return;

    setPagination(prev => ({
      ...prev,
      page,
    }));
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading && categories.length === 0) {
    return (
      <Container>
        <LoadingState>
          Chargement des catégories...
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
          <FolderTree size={24} />

          Catégories

          <TitleBadge>
            {pagination.total}
          </TitleBadge>
        </Title>

        <Actions>

          <SearchBar>
            <Search size={18} color="#6b7280" />

            <SearchInput
              type="text"
              placeholder="Rechercher une catégorie..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </SearchBar>

          {isAdmin && (
            <Button
              primary
              onClick={handleAdd}
            >
              <Plus size={18} />

              Nouvelle catégorie
            </Button>
          )}

        </Actions>
      </Header>

      {/* EMPTY */}

      {categories.length === 0 ? (
        <EmptyState>

          <AlertCircle
            className="icon"
            size={48}
          />

          <h3>
            Aucune catégorie trouvée
          </h3>

          <p>
            {searchTerm
              ? "Essayez avec d'autres critères de recherche."
              : 'Commencez par créer votre première catégorie.'}
          </p>

          {isAdmin && !searchTerm && (
            <Button
              primary
              onClick={handleAdd}
            >
              <Plus size={18} />

              Créer une catégorie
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
                  <Th>Code</Th>
                  <Th>Nom</Th>
                  <Th>Description</Th>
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

                {categories.map(category => (
                  <tr key={category.id}>

                    {/* CODE */}

                    <Td>
                      <CodeBadge>
                        {category.code || '-'}
                      </CodeBadge>
                    </Td>

                    {/* NOM */}

                    <Td>
                      <strong>
                        {category.name}
                      </strong>
                    </Td>

                    {/* DESCRIPTION */}

                    <Td>
                      {category.description || '-'}
                    </Td>

                    {/* STATUS */}

                    <Td>
                      <StatusBadge
                        active={category.is_active}
                      >
                        {category.is_active ? (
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

                    <Td>
                      <ActionButtons>

                        <IconButton
                          className="view"
                          onClick={() =>
                            handleView(category.id)
                          }
                          title="Voir les détails"
                        >
                          <Eye size={16} />
                        </IconButton>

                        {isAdmin && (
                          <IconButton
                            className="edit"
                            onClick={() =>
                              handleEdit(category.id)
                            }
                            title="Modifier"
                          >
                            <Edit size={16} />
                          </IconButton>
                        )}

                        {isAdmin && (
                          <IconButton
                            className="delete"
                            onClick={() =>
                              handleDelete(category.id)
                            }
                            disabled={
                              deletingId === category.id
                            }
                            title="Supprimer"
                          >
                            {deletingId === category.id ? (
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
                {(pagination.page - 1) *
                  pagination.pageSize +
                  1}{' '}
                -{' '}
                {Math.min(
                  pagination.page *
                    pagination.pageSize,
                  pagination.total
                )}{' '}
                sur {pagination.total}
              </PageInfo>

              <PageButtons>

                <PageButton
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
                        active={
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

                <PageButton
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

export default CategoriesList;