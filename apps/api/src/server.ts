import express from 'express';

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.get('/health', (_request, response) => {
  response.json({ status: 'ok', service: 'docflow-api' });
});

app.listen(port, () => {
  console.log(`DocFlow API listening on ${port}`);
});

