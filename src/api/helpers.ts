export const handleApiError = (error: any) => {
  if (error.response) {
    return error.response.data || `Digital Wallet Error: ${error.response.status}`;
  } else if (error.request) {
    return 'Digital Wallet Server is unreachable. Please check your network.';
  }
  return error.message || 'An unexpected error occurred during registration';
};
