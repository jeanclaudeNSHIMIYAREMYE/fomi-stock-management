import React, { useEffect, useState } from "react";
import styled from "styled-components";
import {
  Download,
  FileBarChart,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Calendar,
  Package,
  ArrowDownToLine,
  ArrowUpFromLine,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import { axiosInstance, REPORT_ENDPOINTS } from "../../api";


// ============================================================
// CONTAINER
// ============================================================

const Container = styled.main`
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
`;


// ============================================================
// PAGE HEADER
// ============================================================

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 28px;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const TitleWrapper = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 14px;
`;

const TitleIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;

  background: #eef2ff;
  color: #4f46e5;
`;

const TitleContent = styled.div`
  h1 {
    margin: 0;
    color: #1e293b;
    font-size: 28px;
    font-weight: 700;
  }

  p {
    margin: 6px 0 0;
    color: #64748b;
    font-size: 14px;
  }
`;


// ============================================================
// REFRESH BUTTON
// ============================================================

const RefreshButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;

  padding: 10px 14px;

  border: 1px solid #cbd5e1;
  border-radius: 8px;

  background: white;
  color: #334155;

  cursor: pointer;

  font-size: 14px;
  font-weight: 500;

  transition: all 0.2s;

  &:hover {
    background: #f8fafc;
    border-color: #94a3b8;
  }

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`;


// ============================================================
// MESSAGE
// ============================================================

const Message = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  padding: 13px 16px;

  margin-bottom: 20px;

  border-radius: 9px;

  font-size: 14px;

  background: ${(props) =>
    props.$error ? "#fef2f2" : "#f0fdf4"};

  color: ${(props) =>
    props.$error ? "#b91c1c" : "#166534"};

  border: 1px solid
    ${(props) =>
      props.$error ? "#fecaca" : "#bbf7d0"};
`;


// ============================================================
// GRID
// ============================================================

const ReportsGrid = styled.div`
  display: grid;

  grid-template-columns: repeat(
    auto-fit,
    minmax(420px, 1fr)
  );

  gap: 20px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;


// ============================================================
// CARD
// ============================================================

const Card = styled.section`
  background: #ffffff;

  border: 1px solid #e2e8f0;

  border-radius: 14px;

  padding: 24px;

  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.04);

  transition:
    box-shadow 0.2s,
    transform 0.2s;

  &:hover {
    box-shadow:
      0 8px 25px rgba(15, 23, 42, 0.08);
  }
`;


// ============================================================
// CARD HEADER
// ============================================================

const CardHeader = styled.div`
  display: flex;
  align-items: flex-start;

  gap: 14px;

  margin-bottom: 18px;
`;

const CardIcon = styled.div`
  width: 44px;
  height: 44px;

  flex-shrink: 0;

  border-radius: 10px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${(props) =>
    props.$type === "stock"
      ? "#eff6ff"
      : "#f0fdf4"};

  color: ${(props) =>
    props.$type === "stock"
      ? "#2563eb"
      : "#16a34a"};
`;

const CardTitle = styled.div`
  flex: 1;

  h2 {
    margin: 0;

    color: #1e293b;

    font-size: 19px;

    font-weight: 650;
  }

  p {
    margin: 5px 0 0;

    color: #64748b;

    font-size: 13px;

    line-height: 1.5;
  }
`;


// ============================================================
// FILTER
// ============================================================

const FilterBox = styled.div`
  background: #f8fafc;

  border: 1px solid #e2e8f0;

  border-radius: 10px;

  padding: 16px;

  margin-bottom: 18px;
`;

const FilterTitle = styled.div`
  display: flex;

  align-items: center;

  gap: 7px;

  color: #475569;

  font-size: 13px;

  font-weight: 600;

  margin-bottom: 10px;
`;

const DateGrid = styled.div`
  display: grid;

  grid-template-columns: 1fr 1fr;

  gap: 10px;

  @media (max-width: 500px) {
    grid-template-columns: 1fr;
  }
`;

const FieldGroup = styled.div`
  display: flex;

  flex-direction: column;

  gap: 5px;
`;

const Label = styled.label`
  color: #64748b;

  font-size: 12px;

  font-weight: 500;
`;

const Field = styled.input`
  width: 100%;

  box-sizing: border-box;

  padding: 9px 11px;

  border: 1px solid #cbd5e1;

  border-radius: 8px;

  background: #ffffff;

  color: #1e293b;

  font-size: 13px;

  outline: none;

  &:focus {
    border-color: #6366f1;

    box-shadow:
      0 0 0 3px rgba(
        99,
        102,
        241,
        0.1
      );
  }
`;


// ============================================================
// BUTTONS
// ============================================================

const Buttons = styled.div`
  display: flex;

  flex-wrap: wrap;

  gap: 9px;
`;

const Button = styled.button`
  display: inline-flex;

  align-items: center;

  justify-content: center;

  gap: 8px;

  padding: 10px 14px;

  border: 0;

  border-radius: 8px;

  background: ${(props) =>
    props.$excel
      ? "#15803d"
      : "#4f46e5"};

  color: white;

  font-size: 13px;

  font-weight: 600;

  cursor: pointer;

  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: ${(props) =>
      props.$excel
        ? "#166534"
        : "#4338ca"};
  }

  &:disabled {
    opacity: 0.55;

    cursor: wait;
  }
`;


// ============================================================
// INFO
// ============================================================

const InfoBox = styled.div`
  display: flex;

  align-items: center;

  gap: 8px;

  margin-top: 14px;

  color: #64748b;

  font-size: 12px;
`;


// ============================================================
// STATUS
// ============================================================

const Status = styled.div`
  display: flex;

  align-items: center;

  gap: 7px;

  padding: 10px 12px;

  margin-top: 18px;

  border-radius: 8px;

  background: #f8fafc;

  color: #475569;

  font-size: 12px;
`;


// ============================================================
// PREVIEW
// ============================================================

const PreviewCard = styled.div`
  margin-top: 20px;

  background: white;

  border: 1px solid #e2e8f0;

  border-radius: 14px;

  padding: 20px;
`;

const PreviewHeader = styled.div`
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 15px;

  margin-bottom: 15px;

  h3 {
    margin: 0;

    color: #1e293b;

    font-size: 17px;
  }
`;

const CountBadge = styled.span`
  display: inline-flex;

  align-items: center;

  padding: 4px 10px;

  border-radius: 20px;

  background: #eef2ff;

  color: #4338ca;

  font-size: 12px;

  font-weight: 600;
`;


// ============================================================
// TABLE
// ============================================================

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;

  border-collapse: collapse;

  font-size: 13px;
`;

const Th = styled.th`
  padding: 10px 12px;

  text-align: left;

  background: #f8fafc;

  border-bottom: 1px solid #e2e8f0;

  color: #475569;

  font-weight: 600;

  white-space: nowrap;
`;

const Td = styled.td`
  padding: 10px 12px;

  border-bottom: 1px solid #f1f5f9;

  color: #334155;
`;


// ============================================================
// EMPTY
// ============================================================

const Empty = styled.div`
  text-align: center;

  padding: 30px;

  color: #94a3b8;

  font-size: 14px;
`;


// ============================================================
// COMPONENT
// ============================================================

const Reports = () => {
  const [loading, setLoading] = useState("");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [startDate, setStartDate] =
    useState("");

  const [endDate, setEndDate] =
    useState("");

  const [stockPreview, setStockPreview] =
    useState([]);

  const [movementPreview, setMovementPreview] =
    useState([]);


  // ==========================================================
  // CHARGER APERÇU
  // ==========================================================

  const loadPreview = async () => {
    setError("");

    try {
      const [stockResponse, movementResponse] =
        await Promise.all([
          axiosInstance.get(
            REPORT_ENDPOINTS.STOCK
          ),

          axiosInstance.get(
            REPORT_ENDPOINTS.MOVEMENTS,
            {
              params: {
                start_date:
                  startDate || undefined,

                end_date:
                  endDate || undefined,
              },
            }
          ),
        ]);

      setStockPreview(
        stockResponse.data?.results || []
      );

      setMovementPreview(
        movementResponse.data?.results || []
      );
    } catch (err) {
      console.error(
        "Erreur chargement rapports :",
        err
      );

      setError(
        getErrorMessage(err)
      );
    }
  };


  // ==========================================================
  // CHARGEMENT INITIAL
  // ==========================================================

  useEffect(() => {
    loadPreview();
  }, []);


  // ==========================================================
  // MESSAGE ERREUR
  // ==========================================================

  const getErrorMessage = (err) => {
    if (
      err?.response?.data?.detail
    ) {
      return err.response.data.detail;
    }

    if (
      err?.response?.data?.error
    ) {
      return err.response.data.error;
    }

    if (err?.response?.status === 401) {
      return (
        "Votre session a expiré. " +
        "Veuillez vous reconnecter."
      );
    }

    if (err?.response?.status === 403) {
      return (
        "Vous n'avez pas les permissions " +
        "nécessaires pour accéder aux rapports."
      );
    }

    if (err?.response?.status === 404) {
      return (
        "L'URL du rapport est introuvable. " +
        "Vérifiez la configuration de reports2/urls.py."
      );
    }

    if (err?.response?.status === 500) {
      return (
        "Le serveur a rencontré une erreur " +
        "pendant la génération du rapport."
      );
    }

    if (err?.message) {
      return err.message;
    }

    return (
      "Impossible de générer le rapport."
    );
  };


  // ==========================================================
  // VALIDATION DATES
  // ==========================================================

  const validateDates = () => {
    if (
      startDate &&
      endDate &&
      startDate > endDate
    ) {
      setError(
        "La date de début ne peut pas être supérieure à la date de fin."
      );

      return false;
    }

    return true;
  };


  // ==========================================================
  // TÉLÉCHARGEMENT
  // ==========================================================

  const download = async (
    endpoint,
    format,
    name,
    options = {}
  ) => {
    setError("");
    setSuccess("");

    if (
      options.useDates &&
      !validateDates()
    ) {
      return;
    }

    const loadingKey =
      `${name}-${format}`;

    setLoading(loadingKey);

    try {
      const params = {
        format,
      };

      if (options.useDates) {
        if (startDate) {
          params.start_date =
            startDate;
        }

        if (endDate) {
          params.end_date =
            endDate;
        }
      }

      const response =
        await axiosInstance.get(
          endpoint,
          {
            params,
            responseType: "blob",
          }
        );

      // ------------------------------------------
      // Vérifier si le backend renvoie JSON
      // d'erreur malgré responseType blob
      // ------------------------------------------

      const contentType =
        response.headers[
          "content-type"
        ] || "";

      if (
        contentType.includes(
          "application/json"
        )
      ) {
        const text =
          await response.data.text();

        let data;

        try {
          data = JSON.parse(text);
        } catch {
          data = null;
        }

        throw new Error(
          data?.detail ||
          data?.error ||
          "Erreur lors de la génération."
        );
      }

      // ------------------------------------------
      // Blob
      // ------------------------------------------

      const blob =
        new Blob(
          [response.data],
          {
            type:
              contentType ||
              (
                format === "pdf"
                  ? "application/pdf"
                  : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              ),
          }
        );

      const url =
        window.URL.createObjectURL(
          blob
        );

      const link =
        document.createElement("a");

      link.href = url;

      link.download =
        `${name}.${format}`;

      document.body.appendChild(
        link
      );

      link.click();

      link.remove();

      window.URL.revokeObjectURL(
        url
      );

      setSuccess(
        `Le rapport ${format.toUpperCase()} a été généré avec succès.`
      );
    } catch (err) {
      console.error(
        "Erreur génération rapport :",
        err
      );

      setError(
        getErrorMessage(err)
      );
    } finally {
      setLoading("");
    }
  };


  // ==========================================================
  // RAFRAÎCHIR
  // ==========================================================

  const handleRefresh = async () => {
    setLoading("refresh");
    setError("");
    setSuccess("");

    try {
      await loadPreview();

      setSuccess(
        "Les données des rapports ont été actualisées."
      );
    } finally {
      setLoading("");
    }
  };


  // ==========================================================
  // RENDU
  // ==========================================================

  return (
    <Container>

      {/* =====================================================
          HEADER
      ====================================================== */}

      <PageHeader>

        <TitleWrapper>

          <TitleIcon>
            <FileBarChart size={25} />
          </TitleIcon>

          <TitleContent>

            <h1>
              Rapports
            </h1>

            <p>
              Consultez et exportez les données
              de gestion du stock.
            </p>

          </TitleContent>

        </TitleWrapper>


        <RefreshButton
          onClick={handleRefresh}
          disabled={
            !!loading
          }
        >
          <RefreshCw
            size={16}
            className={
              loading === "refresh"
                ? "spin"
                : ""
            }
          />

          Actualiser
        </RefreshButton>

      </PageHeader>


      {/* =====================================================
          MESSAGES
      ====================================================== */}

      {error && (
        <Message $error>
          <AlertCircle
            size={18}
          />

          {error}
        </Message>
      )}


      {success && !error && (
        <Message>
          <CheckCircle
            size={18}
          />

          {success}
        </Message>
      )}


      {/* =====================================================
          RAPPORTS
      ====================================================== */}

      <ReportsGrid>


        {/* ===================================================
            STOCK
        ==================================================== */}

        <Card>

          <CardHeader>

            <CardIcon $type="stock">
              <Package
                size={22}
              />
            </CardIcon>

            <CardTitle>

              <h2>
                État du stock
              </h2>

              <p>
                Quantités disponibles,
                prix, valeur et statut
                de chaque produit.
              </p>

            </CardTitle>

          </CardHeader>


          <Buttons>

            {/* PDF */}

            <Button
              disabled={
                !!loading
              }
              onClick={() =>
                download(
                  REPORT_ENDPOINTS.STOCK,
                  "pdf",
                  "rapport-stock"
                )
              }
            >
              {loading ===
              "rapport-stock-pdf" ? (
                <RefreshCw
                  size={16}
                />
              ) : (
                <FileText
                  size={16}
                />
              )}

              Exporter PDF
            </Button>


            {/* EXCEL */}

            <Button
              $excel
              disabled={
                !!loading
              }
              onClick={() =>
                download(
                  REPORT_ENDPOINTS.STOCK,
                  "xlsx",
                  "rapport-stock"
                )
              }
            >
              {loading ===
              "rapport-stock-xlsx" ? (
                <RefreshCw
                  size={16}
                />
              ) : (
                <FileSpreadsheet
                  size={16}
                />
              )}

              Exporter Excel
            </Button>

          </Buttons>


          <InfoBox>

            <Package
              size={14}
            />

            {stockPreview.length} produit(s)
            actuellement enregistré(s)

          </InfoBox>

        </Card>


        {/* ===================================================
            MOUVEMENTS
        ==================================================== */}

        <Card>

          <CardHeader>

            <CardIcon $type="movements">
              <ArrowDownToLine
                size={22}
              />
            </CardIcon>

            <CardTitle>

              <h2>
                Mouvements de stock
              </h2>

              <p>
                Consultez les entrées et
                sorties sur une période.
              </p>

            </CardTitle>

          </CardHeader>


          {/* FILTRES */}

          <FilterBox>

            <FilterTitle>

              <Calendar
                size={15}
              />

              Période

            </FilterTitle>


            <DateGrid>

              <FieldGroup>

                <Label>
                  Date de début
                </Label>

                <Field
                  type="date"
                  value={startDate}
                  onChange={(event) => {
                    setStartDate(
                      event.target.value
                    );
                  }}
                />

              </FieldGroup>


              <FieldGroup>

                <Label>
                  Date de fin
                </Label>

                <Field
                  type="date"
                  value={endDate}
                  onChange={(event) => {
                    setEndDate(
                      event.target.value
                    );
                  }}
                />

              </FieldGroup>

            </DateGrid>

          </FilterBox>


          <Buttons>

            {/* PDF */}

            <Button
              disabled={
                !!loading
              }
              onClick={() =>
                download(
                  REPORT_ENDPOINTS.MOVEMENTS,
                  "pdf",
                  "rapport-mouvements",
                  {
                    useDates: true,
                  }
                )
              }
            >

              {loading ===
              "rapport-mouvements-pdf" ? (
                <RefreshCw
                  size={16}
                />
              ) : (
                <FileText
                  size={16}
                />
              )}

              Exporter PDF

            </Button>


            {/* EXCEL */}

            <Button
              $excel
              disabled={
                !!loading
              }
              onClick={() =>
                download(
                  REPORT_ENDPOINTS.MOVEMENTS,
                  "xlsx",
                  "rapport-mouvements",
                  {
                    useDates: true,
                  }
                )
              }
            >

              {loading ===
              "rapport-mouvements-xlsx" ? (
                <RefreshCw
                  size={16}
                />
              ) : (
                <FileSpreadsheet
                  size={16}
                />
              )}

              Exporter Excel

            </Button>

          </Buttons>


          <InfoBox>

            <ArrowDownToLine
              size={14}
            />

            {movementPreview.length}
            mouvement(s) trouvé(s)

          </InfoBox>

        </Card>

      </ReportsGrid>


      {/* =====================================================
          APERÇU STOCK
      ====================================================== */}

      <PreviewCard>

        <PreviewHeader>

          <h3>
            Aperçu de l'état du stock
          </h3>

          <CountBadge>
            {stockPreview.length}
            produit(s)
          </CountBadge>

        </PreviewHeader>


        {stockPreview.length === 0 ? (

          <Empty>
            Aucun produit disponible.
          </Empty>

        ) : (

          <TableWrapper>

            <Table>

              <thead>

                <tr>

                  <Th>
                    Référence
                  </Th>

                  <Th>
                    Produit
                  </Th>

                  <Th>
                    Catégorie
                  </Th>

                  <Th>
                    Quantité
                  </Th>

                  <Th>
                    Prix
                  </Th>

                  <Th>
                    Valeur
                  </Th>

                  <Th>
                    Statut
                  </Th>

                </tr>

              </thead>


              <tbody>

                {stockPreview
                  .slice(0, 10)
                  .map((item, index) => (

                    <tr
                      key={
                        item.reference ||
                        index
                      }
                    >

                      <Td>
                        {item.reference ||
                          "-"}
                      </Td>

                      <Td>
                        {item.name ||
                          "-"}
                      </Td>

                      <Td>
                        {item.category ||
                          "-"}
                      </Td>

                      <Td>
                        {item.quantity ??
                          0}{" "}
                        {item.unit || ""}
                      </Td>

                      <Td>
                        {Number(
                          item.unit_price || 0
                        ).toLocaleString(
                          "fr-FR",
                          {
                            minimumFractionDigits: 2,
                          }
                        )}
                      </Td>

                      <Td>
                        {Number(
                          item.value || 0
                        ).toLocaleString(
                          "fr-FR",
                          {
                            minimumFractionDigits: 2,
                          }
                        )}
                      </Td>

                      <Td>
                        {item.status ||
                          "-"}
                      </Td>

                    </tr>

                  ))}

              </tbody>

            </Table>

          </TableWrapper>

        )}

      </PreviewCard>


      {/* =====================================================
          APERÇU MOUVEMENTS
      ====================================================== */}

      <PreviewCard>

        <PreviewHeader>

          <h3>
            Aperçu des mouvements
          </h3>

          <CountBadge>
            {movementPreview.length}
            mouvement(s)
          </CountBadge>

        </PreviewHeader>


        {movementPreview.length === 0 ? (

          <Empty>
            Aucun mouvement pour cette période.
          </Empty>

        ) : (

          <TableWrapper>

            <Table>

              <thead>

                <tr>

                  <Th>
                    Date
                  </Th>

                  <Th>
                    Type
                  </Th>

                  <Th>
                    Référence
                  </Th>

                  <Th>
                    Produit
                  </Th>

                  <Th>
                    Quantité
                  </Th>

                  <Th>
                    Fournisseur /
                    Destinataire
                  </Th>

                </tr>

              </thead>


              <tbody>

                {movementPreview
                  .slice(0, 10)
                  .map(
                    (item, index) => (

                      <tr
                        key={
                          item.reference ||
                          index
                        }
                      >

                        <Td>
                          {item.date
                            ? new Date(
                                item.date
                              ).toLocaleDateString(
                                "fr-FR"
                              )
                            : "-"}
                        </Td>


                        <Td>

                          {item.type ===
                          "Entrée" ? (
                            <ArrowDownToLine
                              size={14}
                            />
                          ) : (
                            <ArrowUpFromLine
                              size={14}
                            />
                          )}

                          {" "}

                          {item.type ||
                            "-"}

                        </Td>


                        <Td>
                          {item.reference ||
                            "-"}
                        </Td>


                        <Td>
                          {item.product ||
                            "-"}
                        </Td>


                        <Td>
                          {item.quantity ??
                            0}
                        </Td>


                        <Td>
                          {item.partner ||
                            "-"}
                        </Td>

                      </tr>

                    )
                  )}

              </tbody>

            </Table>

          </TableWrapper>

        )}

      </PreviewCard>

    </Container>
  );
};


export default Reports;