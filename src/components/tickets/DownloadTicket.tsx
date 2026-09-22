/* eslint-disable @typescript-eslint/no-explicit-any */
import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 24,
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
  title: {
    fontSize: 20,
    marginBottom: 12,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 10,
  },
  label: {
    color: '#666',
    fontSize: 10,
  },
  value: {
    fontSize: 12,
    marginTop: 2,
  },
  qr: {
    width: 150,
    height: 150,
    marginTop: 16,
  },
});

export const TicketPDF = ({ ticket, event }: any) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <Text style={styles.title}>{event.title}</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Ticket Code</Text>
        <Text style={styles.value}>{ticket.ticketCode}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Holder Name</Text>
        <Text style={styles.value}>{ticket.holderName}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Venue</Text>
        <Text style={styles.value}>
          {event.venue?.name} – {event.venue?.address}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Date</Text>
        <Text style={styles.value}>{event.startDate}</Text>
      </View>

      {/* QR CODE (as image URL) */}
      <Image src={ticket.qrCode} style={styles.qr} />
    </Page>
  </Document>
);
