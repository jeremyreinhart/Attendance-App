import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { signToken } from "../utils/jwt.js";

export const RegisterUser = async (req, res) => {
  try {
    const { nip, username, email, password, department, position, phone } =
      req.body;
    if (!nip || !username || !email || !password) {
      return res.status(400).json({
        message: "Kolom ini harus diisi",
      });
    }

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1 OR nip = $2",
      [email, nip],
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "Email atau NIP telah terdaftar",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userRegister = await pool.query(
      `INSERT INTO users (nip,username,email,password,role,department,position,phone,schedule_id,default_site_id)
       VALUES ($1,$2,$3,$4,'employee',$5,$6,$7,NULL,NULL)
       RETURNING id,nip,username,email,role,department,position,phone`,
      [
        nip,
        username,
        email,
        hashedPassword,
        department || null,
        position || null,
        phone || null,
      ],
    );

    const newUser = userRegister.rows[0];
    signToken(res, newUser);

    return res.status(201).json({
      message:
        "User registration successful. Hubungi HR untuk assign jadwal & lokasi kerja sebelum bisa check-in.",
      user: newUser,
    });
  } catch (error) {
    console.error("Register error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const LoginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Kolom ini harus diisi",
      });
    }

    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    const user = result.rows[0];
    if (!user) {
      return res.status(400).json({ message: "Email atau kata sandi salah" });
    }
    if (!user.is_active) {
      return res
        .status(403)
        .json({ message: "Akun tidak aktif, Silahkan hubungi HR." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Email atau kata sandi salah" });
    }
    signToken(res, user);
    const { password: _password, ...userWithoutPassword } = user;

    return res.status(200).json({
      message: "Login successful",
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const GetMe = async (req, res) => {
  return res.status(200).json({
    message: "Token valid, middleware bekerja dengan benar",
    user: req.user,
  });
};

export const UpdateProfile = async (req, res) => {
  try {
    const { username, phone, password } = req.body;
    const userId = req.user.id;

    let hashedPassword = null;
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: "Password minimal 6 karakter" });
      }
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const result = await pool.query(
      `UPDATE users
       SET username = COALESCE($1, username),
           phone = COALESCE($2, phone),
           password = COALESCE($3, password),
           updated_at = NOW()
       WHERE id = $4
       RETURNING id, nip, username, email, role, department, position, phone`,
      [username || null, phone || null, hashedPassword, userId],
    );

    return res.status(200).json({
      message: "Profil berhasil diperbarui",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Update profile error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const LogoutUser = (req, res) => {
  try {
    res.cookie("jwt", "", {
      httpOnly: true,
      expires: new Date(0),
    });

    res.status(200).json({
      message: "Logout Success",
    });
  } catch (error) {
    console.error("Logout error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
