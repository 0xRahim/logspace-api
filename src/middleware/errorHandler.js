export const notFound = (req, res) =>
  res.status(404).json({ error: `Cannot ${req.method} ${req.originalUrl}` });

export const errorHandler = (err, req, res, _next) => {
  const status = err.statusCode ?? err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: err.message ?? 'Internal server error' });
};
