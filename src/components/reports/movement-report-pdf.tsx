
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import { format, isValid } from "date-fns";
import { ptBR } from "date-fns/locale";

import type { Movement, MovementType } from "@/types/movement";

interface MovementReportPDFProps {
  movements: Movement[];
  startDate: Date;
  endDate: Date;
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 32,
    paddingBottom: 48,
    paddingHorizontal: 30,
    fontFamily: "Helvetica",
    fontSize: 8,
    color: "#10213f",
    backgroundColor: "#ffffff",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 10,
    marginBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: "#cbd5e1",
  },

  logo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1455a0",
    letterSpacing: 1,
  },

  reportLabel: {
    fontSize: 8,
    color: "#64748b",
  },

  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#10213f",
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 9,
    color: "#64748b",
    marginBottom: 16,
  },

  periodContainer: {
    flexDirection: "row",
    marginBottom: 18,
  },

  periodLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#10213f",
  },

  periodValue: {
    fontSize: 9,
    color: "#475569",
    marginLeft: 4,
  },

  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  summaryCard: {
    width: "32%",
    padding: 11,
    borderWidth: 1,
    borderColor: "#dbe5f2",
    borderRadius: 4,
    backgroundColor: "#f8fbff",
  },

  summaryLabel: {
    fontSize: 8,
    color: "#64748b",
    marginBottom: 5,
  },

  summaryValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1455a0",
  },

  recordsCount: {
    fontSize: 8,
    color: "#64748b",
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#10213f",
    marginBottom: 8,
  },

  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#edf2f8",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#cbd5e1",
    paddingVertical: 8,
    paddingHorizontal: 5,
  },

  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 0.6,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 9,
    paddingHorizontal: 5,
  },

  cell: {
    fontSize: 7,
    color: "#334155",
    paddingRight: 4,
  },

  headerCell: {
    fontSize: 7,
    fontWeight: "bold",
    color: "#10213f",
    paddingRight: 4,
  },

  colSku: {
    width: "12%",
  },

  colType: {
    width: "11%",
  },

  colDescription: {
    width: "20%",
  },

  colPrevious: {
    width: "11%",
    textAlign: "center",
  },

  colNew: {
    width: "11%",
    textAlign: "center",
  },

  colAddress: {
    width: "17%",
  },

  colDate: {
    width: "18%",
  },

  entry: {
    color: "#15803d",
    fontWeight: "bold",
  },

  exit: {
    color: "#dc2626",
    fontWeight: "bold",
  },

  addressChange: {
    color: "#1455a0",
    fontWeight: "bold",
  },

  emptyContainer: {
    padding: 18,
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#e2e8f0",
  },

  emptyText: {
    fontSize: 8,
    color: "#64748b",
  },

  footer: {
    position: "absolute",
    bottom: 20,
    left: 30,
    right: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#cbd5e1",
    fontSize: 7,
    color: "#64748b",
  },
});

function formatDate(date: Date): string {
  if (!isValid(date)) {
    return "Data inválida";
  }

  return format(date, "dd/MM/yyyy", {
    locale: ptBR,
  });
}

function formatMovementDate(date: string): string {
  const parsedDate = new Date(date);

  if (!isValid(parsedDate)) {
    return "—";
  }

  return format(parsedDate, "dd/MM/yyyy HH:mm", {
    locale: ptBR,
  });
}

function formatQuantity(quantity?: number): string {
  if (quantity === undefined || !Number.isFinite(quantity)) {
    return "—";
  }

  return new Intl.NumberFormat("pt-BR").format(quantity);
}

function getMovementTypeLabel(type: MovementType): string {
  switch (type) {
    case "ENTRY":
      return "Entrada";

    case "EXIT":
      return "Saída";

    case "ADDRESS_CHANGE":
      return "Alteração";
  }
}

function getMovementTypeStyle(type: MovementType) {
  switch (type) {
    case "ENTRY":
      return styles.entry;

    case "EXIT":
      return styles.exit;

    case "ADDRESS_CHANGE":
      return styles.addressChange;
  }
}

function getMovementDescription(movement: Movement): string {
  switch (movement.type) {
    case "ENTRY":
      return `Entrada de ${formatQuantity(movement.quantity)} unidades.`;

    case "EXIT":
      return `Saída de ${formatQuantity(movement.quantity)} unidades.`;

    case "ADDRESS_CHANGE":
      return "Alteração de endereço.";
  }
}

function getMovementAddress(movement: Movement): string {
  if (movement.type === "ADDRESS_CHANGE") {
    const previousAddress = movement.previousAddress || "—";
    const newAddress = movement.newAddress || "—";

    return `${previousAddress} para ${newAddress}`;
  }

  return movement.address || "—";
}

export function MovementReportPDF({
  movements,
  startDate,
  endDate,
}: MovementReportPDFProps) {
  const totalEntries = movements.reduce(
    (total, movement) =>
      movement.type === "ENTRY"
        ? total + (movement.quantity ?? 0)
        : total,
    0,
  );

  const totalExits = movements.reduce(
    (total, movement) =>
      movement.type === "EXIT"
        ? total + (movement.quantity ?? 0)
        : total,
    0,
  );

  const totalAddressChanges = movements.filter(
    (movement) => movement.type === "ADDRESS_CHANGE",
  ).length;

  return (
    <Document
      title="Relatório de Movimentações - Wareon"
      author="Wareon"
      subject="Histórico de movimentações do estoque"
      creator="Wareon"
    >
      <Page
        size="A4"
        orientation="landscape"
        style={styles.page}
        wrap
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.logo}>WAREON</Text>

          <Text style={styles.reportLabel}>
            RELATÓRIO DE ESTOQUE
          </Text>
        </View>

        {/* Identificação do relatório */}
        <Text style={styles.title}>
          RELATÓRIO DE MOVIMENTAÇÕES
        </Text>

        <Text style={styles.subtitle}>
          Histórico de movimentações do estoque
        </Text>

        <View style={styles.periodContainer}>
          <Text style={styles.periodLabel}>
            Período:
          </Text>

          <Text style={styles.periodValue}>
            {formatDate(startDate)} até {formatDate(endDate)}
          </Text>
        </View>

        {/* Resumo */}
        <View style={styles.summary}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>
              Total de entradas
            </Text>

            <Text style={styles.summaryValue}>
              {formatQuantity(totalEntries)} un.
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>
              Total de saídas
            </Text>

            <Text style={styles.summaryValue}>
              {formatQuantity(totalExits)} un.
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>
              Alterações de endereço
            </Text>

            <Text style={styles.summaryValue}>
              {formatQuantity(totalAddressChanges)}
            </Text>
          </View>
        </View>

        <Text style={styles.recordsCount}>
          Total de registros: {movements.length}
        </Text>

        {/* Tabela */}
        <Text style={styles.sectionTitle}>
          Histórico detalhado
        </Text>

        <View style={styles.tableHeader} fixed>
          <Text style={[styles.headerCell, styles.colSku]}>
            SKU
          </Text>

          <Text style={[styles.headerCell, styles.colType]}>
            Tipo
          </Text>

          <Text
            style={[styles.headerCell, styles.colDescription]}
          >
            Quantidade / descrição
          </Text>

          <Text
            style={[styles.headerCell, styles.colPrevious]}
          >
            Estoque ant.
          </Text>

          <Text style={[styles.headerCell, styles.colNew]}>
            Estoque pós.
          </Text>

          <Text
            style={[styles.headerCell, styles.colAddress]}
          >
            Endereço
          </Text>

          <Text style={[styles.headerCell, styles.colDate]}>
            Data e horário
          </Text>
        </View>

        {movements.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              Nenhuma movimentação encontrada no período.
            </Text>
          </View>
        ) : (
          movements.map((movement) => (
            <View
              key={movement._id}
              style={styles.tableRow}
              wrap={false}
            >
              <Text style={[styles.cell, styles.colSku]}>
                {movement.sku || "—"}
              </Text>

              <Text
                style={[
                  styles.cell,
                  styles.colType,
                  getMovementTypeStyle(movement.type),
                ]}
              >
                {getMovementTypeLabel(movement.type)}
              </Text>

              <Text
                style={[
                  styles.cell,
                  styles.colDescription,
                ]}
              >
                {getMovementDescription(movement)}
              </Text>

              <Text
                style={[styles.cell, styles.colPrevious]}
              >
                {formatQuantity(movement.previousQuantity)}
              </Text>

              <Text style={[styles.cell, styles.colNew]}>
                {formatQuantity(movement.newQuantity)}
              </Text>

              <Text
                style={[styles.cell, styles.colAddress]}
              >
                {getMovementAddress(movement)}
              </Text>

              <Text style={[styles.cell, styles.colDate]}>
                {formatMovementDate(movement.createdAt)}
              </Text>
            </View>
          ))
        )}

        {/* Rodapé repetido em todas as páginas */}
        <View style={styles.footer} fixed>
          <Text>
            Wareon - Relatório gerado pelo sistema
          </Text>

          <Text
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
