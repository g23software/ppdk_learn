import * as reportService from '../../services/report.service.js';

export function attemptsCsv(req, res) {
  const date = new Date().toISOString().slice(0, 10);
  res.type('text/csv');
  res.attachment(`ppdk-attempts-${date}.csv`);
  res.send(reportService.attemptsCsv(req.user));
}
