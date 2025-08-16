// src/lib/parsers/file-parser.ts
import { promises as fs } from "fs";
import { parseTournamentText } from "./tournament-parser";
import { ParserOptions } from "@/types/tournament";
import { TournamentParseError } from "@/lib/errors/parse-error";

export const parseTournamentFromFile = async (
  filePath: string,
    options: ParserOptions = {}
    ) => {
      try {
          // Check if file exists
              await fs.access(filePath);

                  // Check file size (10MB limit)
                      const stats = await fs.stat(filePath);
                          if (stats.size > 10 * 1024 * 1024) {
                                throw new TournamentParseError("File too large", "FILE_TOO_LARGE", {
                                        size: stats.size,
                                                limit: "10MB",
                                                      });
                                                          }

                                                              const rawText = await fs.readFile(filePath, "utf8");
                                                                  return await parseTournamentText(rawText, options);
                                                                    } catch (err) {
                                                                        if (err instanceof TournamentParseError) {
                                                                              throw err;
                                                                                  }

                                                                                      if ((err as any).code === "ENOENT") {
                                                                                            throw new TournamentParseError("File not found", "FILE_NOT_FOUND", {
                                                                                                    filePath,
                                                                                                          });
                                                                                                              }

                                                                                                                  throw new TournamentParseError(
                                                                                                                        `Failed to read file: ${filePath}`,
                                                                                                                              "FILE_READ_ERROR",
                                                                                                                                    { error: err instanceof Error ? err.message : String(err) }
                                                                                                                                        );
                                                                                                                                          }
                                                                                                                                          };
                                                                                                                                          