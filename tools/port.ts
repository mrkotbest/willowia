import { createServer } from 'node:net';

export function findPort(): Promise<number> {
  return new Promise(function find(resolve, reject): void {
    const server = createServer();

    server.once('error', reject);
    server.listen(0, '127.0.0.1', function listening(): void {
      const address = server.address();

      server.close(function closed(): void {
        if (address !== null && typeof address === 'object') {
          resolve(address.port);

          return;
        }

        reject(new Error('Could not find a free port'));
      });
    });
  });
}
