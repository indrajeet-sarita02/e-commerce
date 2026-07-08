export class TaxService {
  async getRates() {
    return [
      { id: 'gst-5', name: 'GST 5%', rate: 5, description: 'Essential items' },
      { id: 'gst-12', name: 'GST 12%', rate: 12, description: 'Standard goods' },
      { id: 'gst-18', name: 'GST 18%', rate: 18, description: 'Luxury goods' },
      { id: 'gst-28', name: 'GST 28%', rate: 28, description: 'Sin goods' },
    ];
  }
}

export const taxService = new TaxService();
