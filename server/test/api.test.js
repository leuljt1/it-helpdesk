const request = require('supertest');
const app = require('../app');

describe('API basics', () => {
  test('home route works', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
  });

  test('tickets need a token', async () => {
    const res = await request(app).get('/api/tickets');
    expect(res.statusCode).toBe(401);
  });

  test('assets need a token', async () => {
    const res = await request(app).get('/api/assets');
    expect(res.statusCode).toBe(401);
  });

  test('a fake token is rejected', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-real-token');
    expect(res.statusCode).toBe(401);
  });
});