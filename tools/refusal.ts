// What an operation refused with; a test that finds nothing refused fails.
export async function refusal(answer: Promise<unknown>): Promise<unknown> {
  return answer.then(
    function succeed(): never {
      throw new Error('Nothing was refused');
    },
    function keep(error: unknown): unknown {
      return error;
    },
  );
}
