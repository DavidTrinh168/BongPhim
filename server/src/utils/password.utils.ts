import bcrypt from 'bcrypt'
const SALT_ROUNDS = 12;

export const hashPassword = async (plainPassword: string): Promise<string> => {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
};

export const passCompare = async (input: string, store: string) => {
  return bcrypt.compare(input, store);
};