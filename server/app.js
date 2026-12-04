const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));app.use(express.json());

app.get('/', (req, res) => {
  res.send('IT Helpdesk API is running');
});

app.use('/api/tickets/:ticketId/comments', require('./routes/comments'));
app.use('/api/tickets', require('./routes/tickets'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/assets', require('./routes/assets'));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

module.exports = app;