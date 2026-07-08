export class ShippingService {
  async getMethods() {
    return [
      { id: 'standard', name: 'Standard Delivery', charge: 49, estimatedDays: '5-7 days' },
      { id: 'express', name: 'Express Delivery', charge: 99, estimatedDays: '2-3 days' },
      { id: 'free', name: 'Free Delivery', charge: 0, estimatedDays: '7-10 days', minOrder: 500 },
    ];
  }

  async calculate(city: string, pincode: string, weight?: number) {
    const baseCharge = weight && weight > 5 ? 99 : 49;
    return {
      methods: [
        { id: 'standard', name: 'Standard Delivery', charge: baseCharge, estimatedDays: '5-7 days' },
        { id: 'express', name: 'Express Delivery', charge: baseCharge + 50, estimatedDays: '2-3 days' },
      ],
    };
  }
}

export const shippingService = new ShippingService();
