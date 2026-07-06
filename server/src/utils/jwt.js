import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export function signToken(res, user) {
  const token = jwt.sign(
    { id: user.id, nip: user.nip, role: user.role },
    process.env.JWT_SECRET || JWT_SECRET,
    { expiresIn: "12h" },
  );

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: "strict",
    maxAge: 12 * 60 * 60 * 1000,
  });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || JWT_SECRET);
  } catch (error) {
    return null;
  }
}
