// src/lib/parsers/tournament-parser.ts
import {
  ParsedTournament,
    ParserOptions,
      ParseError,
      } from "@/types/tournament";
      import { parseMetadata } from "./metadata-parser";
      import { parseTable } from "./table-parser";
      import { createLogger } from "@/lib/utils/logger";
      import { TournamentParseError } from "@/lib/errors/parse-error";

      const DEFAULT_OPTIONS: Required<ParserOptions> = {
        strictMode: false,
          maxPlayerCount: 1000,
            minRequiredColumns: 8,
              logLevel: "INFO",
              };

              const findDuplicateNames = (players: { name: string }[]): string[] => {
                const nameCount = new Map<string, number>();

                  players.forEach((player) => {
                      nameCount.set(player.name, (nameCount.get(player.name) || 0) + 1);
                        });

                          return Array.from(nameCount.entries())
                              .filter(([_, count]) => count > 1)
                                  .map(([name]) => name);
                                  };

                                  const validateResults = (
                                    metadata: any,
                                      players: any[],
                                        strictMode: boolean
                                        ): string[] => {
                                          const issues: string[] = [];

                                            if (!metadata.date) issues.push("Missing tournament date");
                                              if (!metadata.organizer) issues.push("Missing organizer");
                                                if (players.length === 0) issues.push("No players found");

                                                  const duplicateNames = findDuplicateNames(players);
                                                    if (duplicateNames.length > 0) {
                                                        issues.push(`Duplicate player names: ${duplicateNames.join(", ")}`);
                                                          }

                                                            if (issues.length > 0 && strictMode) {
                                                                throw new TournamentParseError("Validation failed", "VALIDATION_ERROR", {
                                                                      issues,
                                                                          });
                                                                            }

                                                                              return issues;
                                                                              };

                                                                              export const parseTournamentText = async (
                                                                                rawText: string,
                                                                                  options: ParserOptions = {}
                                                                                  ): Promise<ParsedTournament> => {
                                                                                    const opts = { ...DEFAULT_OPTIONS, ...options };
                                                                                      const logger = createLogger(opts.logLevel);

                                                                                        logger.info("Starting tournament parsing");

                                                                                          const allErrors: ParseError[] = [];
                                                                                            let linesProcessed = 0;
                                                                                              let metadataFields = 0;

                                                                                                try {
                                                                                                    const lines = rawText.split(/\r?\n/).map((line) => line.trim());
                                                                                                        linesProcessed = lines.length;
                                                                                                            logger.info(`Processing ${lines.length} lines`);

                                                                                                                // Parse metadata
                                                                                                                    const metadataResult = parseMetadata(lines);
                                                                                                                        allErrors.push(...metadataResult.errors);
                                                                                                                            metadataFields = metadataResult.metadataFields;

                                                                                                                                // Parse table
                                                                                                                                    const tableStartIndex =
                                                                                                                                          metadataResult.endIndex >= 0 ? metadataResult.endIndex : 0;
                                                                                                                                              const tableResult = parseTable(lines, tableStartIndex, {
                                                                                                                                                    maxPlayerCount: opts.maxPlayerCount,
                                                                                                                                                          minRequiredColumns: opts.minRequiredColumns,
                                                                                                                                                              });
                                                                                                                                                                  allErrors.push(...tableResult.errors);

                                                                                                                                                                      // Validate results
                                                                                                                                                                          const validationIssues = validateResults(
                                                                                                                                                                                metadataResult.metadata,
                                                                                                                                                                                      tableResult.playerRows,
                                                                                                                                                                                            opts.strictMode
                                                                                                                                                                                                );

                                                                                                                                                                                                    if (validationIssues.length > 0) {
                                                                                                                                                                                                          logger.warn("Validation issues found", { issues: validationIssues });
                                                                                                                                                                                                              }

                                                                                                                                                                                                                  const result: ParsedTournament = {
                                                                                                                                                                                                                        tournament_metadata: metadataResult.metadata,
                                                                                                                                                                                                                              player_rankings: tableResult.playerRows,
                                                                                                                                                                                                                                    parsing_stats: {
                                                                                                                                                                                                                                            linesProcessed,
                                                                                                                                                                                                                                                    playersFound: tableResult.playerRows.length,
                                                                                                                                                                                                                                                            metadataFields,
                                                                                                                                                                                                                                                                    errors: allErrors,
                                                                                                                                                                                                                                                                            success: allErrors.length === 0,
                                                                                                                                                                                                                                                                                    timestamp: new Date().toISOString(),
                                                                                                                                                                                                                                                                                          },
                                                                                                                                                                                                                                                                                              };

                                                                                                                                                                                                                                                                                                  logger.info("Tournament parsing completed successfully", {
                                                                                                                                                                                                                                                                                                        players: tableResult.playerRows.length,
                                                                                                                                                                                                                                                                                                              errors: allErrors.length,
                                                                                                                                                                                                                                                                                                                  });

                                                                                                                                                                                                                                                                                                                      return result;
                                                                                                                                                                                                                                                                                                                        } catch (err) {
                                                                                                                                                                                                                                                                                                                            logger.error("Tournament parsing failed", {
                                                                                                                                                                                                                                                                                                                                  error: err instanceof Error ? err.message : String(err),
                                                                                                                                                                                                                                                                                                                                      });

                                                                                                                                                                                                                                                                                                                                          if (err instanceof TournamentParseError) {
                                                                                                                                                                                                                                                                                                                                                throw err;
                                                                                                                                                                                                                                                                                                                                                    }

                                                                                                                                                                                                                                                                                                                                                        throw new TournamentParseError("Parsing failed", "UNKNOWN_ERROR", {
                                                                                                                                                                                                                                                                                                                                                              originalError: err instanceof Error ? err.message : String(err),
                                                                                                                                                                                                                                                                                                                                                                  });
                                                                                                                                                                                                                                                                                                                                                                    }
                                                                                                                                                                                                                                                                                                                                                                    };
                                                                                                                                                                                                                                                                                                                                                                    