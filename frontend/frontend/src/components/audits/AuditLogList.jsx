import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  Search,
  Eye,
  FileText,
  Activity,
  RefreshCw,
} from 'lucide-react';

import { ApiService, endpoints } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';


/* =========================================================
   STYLES
========================================================= */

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

const DateInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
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
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  background: transparent;
  color: #6b7280;
  border: 1px solid #e5e7eb;

  &:hover {
    background: #f3f4f6;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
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
  }
`;

const Td = styled.td`
  padding: 12px 16px;
  color: #1f2937;
  font-size: 14px;
  vertical-align: middle;
`;

const ActionBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;

  ${({ action }) => {
    switch (action) {
      case 'CREATE':
        return `
          background: #d1fae5;
          color: #065f46;
        `;

      case 'UPDATE':
        return `
          background: #dbeafe;
          color: #1e40af;
        `;

      case 'DELETE':
        return `
          background: #fee2e2;
          color: #991b1b;
        `;

      case 'VIEW':
        return `
          background: #e0e7ff;
          color: #3730a3;
        `;

      case 'LOGIN':
      case 'LOGOUT':
        return `
          background: #fef3c7;
          color: #92400e;
        `;

      case 'STOCK_ENTRY':
        return `
          background: #d1fae5;
          color: #065f46;
        `;

      case 'STOCK_OUTPUT':
        return `
          background: #fef3c7;
          color: #92400e;
        `;

      case 'INVENTORY':
        return `
          background: #ede9fe;
          color: #5b21b6;
        `;

      case 'ADJUSTMENT':
        return `
          background: #fce7f3;
          color: #9d174d;
        `;

      default:
        return `
          background: #f3f4f6;
          color: #6b7280;
        `;
    }
  }}
`;

const UserInfo = styled.div`
  .name {
    font-weight: 500;
  }

  .email {
    font-size: 12px;
    color: #6b7280;
  }
`;

const DescriptionCell = styled.div`
  max-width: 250px;

  .text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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
  gap: 16px;
  flex-wrap: wrap;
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
  border: 1px solid ${({ active }) =>
    active ? '#3b82f6' : '#d1d5db'};
  border-radius: 6px;
  background: ${({ active }) =>
    active ? '#3b82f6' : 'white'};
  color: ${({ active }) =>
    active ? 'white' : '#1f2937'};
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: ${({ active }) =>
      active ? '#2563eb' : '#f3f4f6'};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const DetailButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  color: #3b82f6;
  transition: all 0.2s;

  &:hover {
    background: #eff6ff;
  }
`;


/* =========================================================
   COMPONENT
========================================================= */

const AuditLogList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
  });

  const debouncedSearch = useDebounce(searchTerm, 500);

  /*
   * Backend :
   * ADMIN       → autorisé
   * AUDITOR     → autorisé
   * SUPERUSER   → autorisé
   */
  const hasAuditAccess =
    user?.is_superuser ||
    user?.role === 'ADMIN' ||
    user?.role === 'AUDITOR';


  /* =======================================================
     FETCH LOGS
  ======================================================= */

  const fetchLogs = useCallback(async () => {
    if (!hasAuditAccess) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const params = {
        page: pagination.page,
        page_size: pagination.pageSize,
      };

      /*
       * Ton backend utilise :
       * description=...
       *
       * et non search=...
       */
      if (debouncedSearch.trim()) {
        params.description = debouncedSearch.trim();
      }

      /*
       * Action
       */
      if (filterAction) {
        params.action = filterAction;
      }

      /*
       * Date début
       */
      if (startDate) {
        params.date_from = `${startDate}T00:00:00`;
      }

      /*
       * Date fin
       */
      if (endDate) {
        params.date_to = `${endDate}T23:59:59`;
      }

      const data = await ApiService.get(
        endpoints.AUDIT_ENDPOINTS.LIST,
        params
      );

      /*
       * DRF pagination
       *
       * {
       *   count: 100,
       *   next: "...",
       *   previous: null,
       *   results: [...]
       * }
       */

      const results = Array.isArray(data)
        ? data
        : data?.results || [];

      setLogs(results);

      setPagination((prev) => ({
        ...prev,
        total: Array.isArray(data)
          ? data.length
          : data?.count || 0,
      }));

    } catch (error) {
      console.error(
        'Erreur lors du chargement des journaux d’audit :',
        error
      );

      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [
    hasAuditAccess,
    debouncedSearch,
    filterAction,
    startDate,
    endDate,
    pagination.page,
    pagination.pageSize,
  ]);


  /* =======================================================
     EFFECT
  ======================================================= */

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);


  /* =======================================================
     ACTION LABEL
  ======================================================= */

  const getActionLabel = (action) => {
    const labels = {
      CREATE: 'Création',
      UPDATE: 'Modification',
      DELETE: 'Suppression',
      VIEW: 'Consultation',
      EXPORT: 'Exportation',
      IMPORT: 'Importation',
      LOGIN: 'Connexion',
      LOGOUT: 'Déconnexion',
      STOCK_ENTRY: 'Entrée stock',
      STOCK_OUTPUT: 'Sortie stock',
      INVENTORY: 'Inventaire',
      ADJUSTMENT: 'Ajustement',
    };

    return labels[action] || action;
  };


  /* =======================================================
     ACTION ICON
  ======================================================= */

  const getActionIcon = (action) => {
    const icons = {
      CREATE: '➕',
      UPDATE: '✏️',
      DELETE: '🗑️',
      VIEW: '👁️',
      EXPORT: '📤',
      IMPORT: '📥',
      LOGIN: '🔐',
      LOGOUT: '🚪',
      STOCK_ENTRY: '📦',
      STOCK_OUTPUT: '📤',
      INVENTORY: '📋',
      ADJUSTMENT: '⚖️',
    };

    return icons[action] || '📝';
  };


  /* =======================================================
     ACCESS DENIED
  ======================================================= */

  if (!hasAuditAccess) {
    return (
      <Container>
        <EmptyState>
          <Activity
            className="icon"
            size={48}
          />

          <h3>Accès restreint</h3>

          <p>
            Seuls les administrateurs et les auditeurs
            peuvent consulter les journaux d’audit.
          </p>
        </EmptyState>
      </Container>
    );
  }


  /* =======================================================
     PAGINATION
  ======================================================= */

  const totalPages = Math.ceil(
    pagination.total / pagination.pageSize
  );


  const handlePageChange = (page) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === pagination.page
    ) {
      return;
    }

    setPagination((prev) => ({
      ...prev,
      page,
    }));
  };


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <Container>

      {/* =================================================
          HEADER
      ================================================= */}

      <Header>

        <Title>
          <Activity
            size={24}
            color="#3b82f6"
          />

          Journal d’audit

          <TitleBadge>
            {pagination.total}
          </TitleBadge>
        </Title>


        <Actions>

          {/* SEARCH */}

          <SearchBar>

            <Search
              size={18}
              color="#6b7280"
            />

            <SearchInput
              placeholder="Rechercher par description..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);

                setPagination((prev) => ({
                  ...prev,
                  page: 1,
                }));
              }}
            />

          </SearchBar>


          {/* ACTION FILTER */}

          <FilterSelect
            value={filterAction}
            onChange={(e) => {
              setFilterAction(e.target.value);

              setPagination((prev) => ({
                ...prev,
                page: 1,
              }));
            }}
          >

            <option value="">
              Toutes les actions
            </option>

            <option value="CREATE">
              Création
            </option>

            <option value="UPDATE">
              Modification
            </option>

            <option value="DELETE">
              Suppression
            </option>

            <option value="VIEW">
              Consultation
            </option>

            <option value="EXPORT">
              Exportation
            </option>

            <option value="IMPORT">
              Importation
            </option>

            <option value="LOGIN">
              Connexion
            </option>

            <option value="LOGOUT">
              Déconnexion
            </option>

            <option value="STOCK_ENTRY">
              Entrée stock
            </option>

            <option value="STOCK_OUTPUT">
              Sortie stock
            </option>

            <option value="INVENTORY">
              Inventaire
            </option>

            <option value="ADJUSTMENT">
              Ajustement
            </option>

          </FilterSelect>


          {/* START DATE */}

          <DateInput
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);

              setPagination((prev) => ({
                ...prev,
                page: 1,
              }));
            }}
          />


          {/* END DATE */}

          <DateInput
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);

              setPagination((prev) => ({
                ...prev,
                page: 1,
              }));
            }}
          />


          {/* REFRESH */}

          <Button
            type="button"
            onClick={fetchLogs}
            disabled={loading}
          >

            <RefreshCw
              size={16}
              className={loading ? 'spin' : ''}
            />

            Rafraîchir

          </Button>

        </Actions>

      </Header>


      {/* =================================================
          LOADING
      ================================================= */}

      {loading ? (

        <div
          style={{
            textAlign: 'center',
            padding: '40px',
            color: '#6b7280',
          }}
        >
          Chargement des journaux d’audit...
        </div>

      ) : logs.length === 0 ? (

        /* =================================================
           EMPTY
        ================================================= */

        <EmptyState>

          <FileText
            className="icon"
            size={48}
          />

          <h3>
            Aucun journal trouvé
          </h3>

          <p>

            {searchTerm ||
            filterAction ||
            startDate ||
            endDate

              ? 'Essayez avec d’autres critères de recherche.'

              : 'Aucune activité enregistrée pour le moment.'
            }

          </p>

        </EmptyState>

      ) : (

        /* =================================================
           TABLE
        ================================================= */

        <>

          <TableWrapper>

            <Table>

              <Thead>

                <tr>

                  <Th>
                    Action
                  </Th>

                  <Th>
                    Utilisateur
                  </Th>

                  <Th>
                    Description
                  </Th>

                  <Th>
                    Objet
                  </Th>

                  <Th>
                    IP
                  </Th>

                  <Th>
                    Date / Heure
                  </Th>

                  <Th
                    style={{
                      textAlign: 'right',
                    }}
                  >
                    Détails
                  </Th>

                </tr>

              </Thead>


              <Tbody>

                {logs.map((log) => (

                  <tr key={log.id}>

                    {/* ACTION */}

                    <Td>

                      <ActionBadge
                        action={log.action}
                      >

                        {getActionIcon(log.action)}

                        {getActionLabel(log.action)}

                      </ActionBadge>

                    </Td>


                    {/* USER */}

                    <Td>

                      <UserInfo>

                        <div className="name">

                          {log.user_email ||
                            'Système'}

                        </div>

                        {log.user && (
                          <div className="email">
                            ID utilisateur : {log.user}
                          </div>
                        )}

                      </UserInfo>

                    </Td>


                    {/* DESCRIPTION */}

                    <Td>

                      <DescriptionCell>

                        <div
                          className="text"
                          title={log.description}
                        >
                          {log.description || '-'}
                        </div>

                      </DescriptionCell>

                    </Td>


                    {/* OBJECT */}

                    <Td>

                      {log.object_type ? (
                        <div>

                          <div
                            style={{
                              fontWeight: 500,
                              textTransform: 'capitalize',
                            }}
                          >
                            {log.object_type}
                          </div>

                          <div
                            style={{
                              fontSize: '12px',
                              color: '#6b7280',
                            }}
                          >
                            #{log.object_id}
                          </div>

                        </div>
                      ) : (
                        '-'
                      )}

                    </Td>


                    {/* IP */}

                    <Td>

                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '13px',
                        }}
                      >
                        {log.ip_address || '-'}
                      </span>

                    </Td>


                    {/* DATE */}

                    <Td>

                      {log.created_at ? (
                        <>
                          <div
                            style={{
                              fontSize: '13px',
                            }}
                          >
                            {new Date(
                              log.created_at
                            ).toLocaleDateString(
                              'fr-FR'
                            )}
                          </div>

                          <div
                            style={{
                              fontSize: '12px',
                              color: '#6b7280',
                            }}
                          >
                            {new Date(
                              log.created_at
                            ).toLocaleTimeString(
                              'fr-FR'
                            )}
                          </div>
                        </>
                      ) : (
                        '-'
                      )}

                    </Td>


                    {/* DETAIL */}

                    <Td
                      style={{
                        textAlign: 'right',
                      }}
                    >

                      <DetailButton
                        type="button"
                        title="Voir les détails"
                        onClick={() =>
                          navigate(
                            `/audits/${log.id}`
                          )
                        }
                      >

                        <Eye size={16} />

                      </DetailButton>

                    </Td>

                  </tr>

                ))}

              </Tbody>

            </Table>

          </TableWrapper>


          {/* =================================================
              PAGINATION
          ================================================= */}

          {pagination.total > pagination.pageSize && (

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


                {Array.from(
                  {
                    length: Math.min(
                      totalPages,
                      5
                    ),
                  },
                  (_, index) => {

                    let pageNum;

                    if (totalPages <= 5) {
                      pageNum = index + 1;
                    } else if (
                      pagination.page <= 3
                    ) {
                      pageNum = index + 1;
                    } else if (
                      pagination.page >=
                      totalPages - 2
                    ) {
                      pageNum =
                        totalPages - 4 + index;
                    } else {
                      pageNum =
                        pagination.page -
                        2 +
                        index;
                    }

                    return (
                      <PageButton
                        type="button"
                        key={pageNum}
                        active={
                          pageNum ===
                          pagination.page
                        }
                        onClick={() =>
                          handlePageChange(
                            pageNum
                          )
                        }
                      >
                        {pageNum}
                      </PageButton>
                    );
                  }
                )}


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

export default AuditLogList;