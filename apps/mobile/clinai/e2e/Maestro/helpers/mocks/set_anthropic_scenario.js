const scenario = SCENARIO === 'none' ? null : SCENARIO;

http.put(`${MOCKS_URL}/__control/anthropic`, {
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ scenario })
});
