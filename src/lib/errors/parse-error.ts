export class TournamentParseError extends Error {
  constructor(
    message: string,
    public code: string,
    public context: Record<string, any> = {}
  ) {
    super(message);
    this.name = 'TournamentParseError';
  }
}
