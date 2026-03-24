import * as bcrypt from 'bcrypt';

const DEFAULT_SALT_ROUNDS = 10;

export const hashPassword = async (
  plainPassword: string,
  saltRounds = DEFAULT_SALT_ROUNDS,
): Promise<string> => bcrypt.hash(plainPassword, saltRounds);

export const comparePassword = async (
  plainPassword: string,
  hashedPassword: string,
): Promise<boolean> => bcrypt.compare(plainPassword, hashedPassword);
