import argon2 from "argon2";

const hashPassword = async (plain: string) => await argon2.hash(plain);

const verifyPassword = async (hash: string, plain: string) =>
  await argon2.verify(hash, plain);

export { hashPassword, verifyPassword };
