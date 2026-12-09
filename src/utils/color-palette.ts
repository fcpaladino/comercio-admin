export const COLOR_PALETTE: { label: string; colors: string[] }[] = [
  {
    label: 'Vibrantes & Naturais',
    colors: [
      '#E63946', '#FF6B6B', '#D62828', '#F77F00',
      '#FFBA08', '#F4A261', '#E85D04', '#9D0208',
      '#2A9D8F', '#52B788', '#40916C', '#1B4332',
      '#1D1D1D', '#343A40', '#6C757D', '#F8F9FA',
    ],
  },
  {
    label: 'Escuros & Dourados',
    colors: [
      '#1E1E2F', '#2B2D42', '#3A3D5C', '#121212',
      '#D4AF37', '#C9A227', '#E6C65C', '#B8962E',
      '#8E44AD', '#9B5DE5', '#6A4C93', '#CDB4DB',
      '#FFFFFF', '#F5F5F5', '#B0B0B0', '#7A7A7A',
    ],
  },
  {
    label: 'Tech & Modernos',
    colors: [
      '#2B7A78', '#3AAFA9', '#1F6F8B', '#17252A',
      '#3A86FF', '#4361EE', '#4895EF', '#4CC9F0',
      '#FF006E', '#FF4D6D', '#FF758F', '#FFA6C1',
      '#F1F3F5', '#CED4DA', '#212529', '#06D6A0',
    ],
  },
];

export const getAllColors = (): string[] => COLOR_PALETTE.flatMap((group) => group.colors);
