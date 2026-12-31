import { getHealth } from '@/server/health';

test('reports that the backend is running', () => {
  expect(getHealth()).toEqual({ status: 'ok', service: 'elm-akademie' });
});
