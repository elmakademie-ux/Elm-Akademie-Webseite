export type Health = { status: 'ok'; service: string };

export function getHealth(): Health {
  return { status: 'ok', service: 'elm-akademie' };
}
