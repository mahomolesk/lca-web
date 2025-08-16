export interface TournamentMetadata {
  organizer?: string;
  federation?: string;
  tournament_director?: string;
  chief_arbiter?: string;
  time_control?: string;
  city?: string;
  number_of_rounds?: number;
  tournament_type?: string;
  rating_calculation?: string;
  date?: string;
  average_elo?: number;
  average_age?: number;
}

export interface TieBreaks {
  tb1: number | null;
  tb2: number | null;
  tb3: number | null;
}

export interface PlayerRanking {
  placement: number;
  name: string;
  rating: number | null;
  federation: string | null;
  round_results: string[];
  points: number | null;
  tie_breaks: TieBreaks;
  line_number?: number;
}

export interface ParsedTournament {
  tournament_metadata: TournamentMetadata;
  player_rankings: PlayerRanking[];
  parsing_stats: ParsingStats;
}

export interface ParsingStats {
  linesProcessed: number;
  playersFound: number;
  metadataFields: number;
  errors: ParseError[];
  success: boolean;
  timestamp: string;
}

export interface ParseError {
  message: string;
  code: string;
  context?: Record<string, any>;
  timestamp: string;
}

export interface ParserOptions {
  strictMode?: boolean;
  maxPlayerCount?: number;
  minRequiredColumns?: number;
  logLevel?: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
}
