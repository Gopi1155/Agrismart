export const getRoleBgImage = (role?: string | null): string => {
  switch ((role || '').toUpperCase()) {
    case 'FARMER':
      return '/roles/farmer.jpg';
    case 'CONSUMER':
      return '/roles/consumer.jpg';
    case 'EQUIPMENT_PROVIDER':
      return '/roles/equipment.jpg';
    case 'AGRI_SHOP':
      return '/roles/agrishop.jpg';
    case 'SERVICE_PROVIDER':
      return '/roles/service.jpg';
    case 'DELIVERY_PARTNER':
      return '/roles/delivery.jpg';
    case 'AQUACULTURE_PROVIDER':
    case 'AQUACULTURE':
      return '/roles/aquaculture.jpg';
    default:
      return '/roles-bg.jpg?v=2';
  }
};
