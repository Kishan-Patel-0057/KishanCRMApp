import bcrypt from "bcryptjs";
import { userRepository } from "../repositories/userRepository.js";
import { signToken } from "../middleware/auth.js";

export const authService = {
  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);

    if (!user || !user.isActive) {
      return null;
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      return null;
    }

    const { passwordHash, ...safeUser } = user;

    return {
      token: signToken({
        sub: user.id,
        role: user.role,
        email: user.email,
      }),
      user: safeUser,
    };
  },
};

