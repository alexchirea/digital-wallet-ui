export const formatUnixTimestamp = timestamp => {
  if (!timestamp) return 'N/A';

  // JWT is in seconds, JS Date needs milliseconds
  const date = new Date(timestamp * 1000);

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
