import pool from "../config/db.js";
import { getDistanceInMeters } from "../utils/location.js";
import { getIO } from "../utils/socket.js";

function calculateAttendanceStatus(checkInTime, scheduleStartTime) {
  const [schedH, schedM] = scheduleStartTime.split(":").map(Number);

  const scheduledDate = new Date(checkInTime);
  scheduledDate.setHours(schedH, schedM, 0, 0);

  if (checkInTime > scheduledDate) {
    const lateMinutes = Math.round((checkInTime - scheduledDate) / 60000);
    return { status: "late", late_minutes: lateMinutes };
  }

  return { status: "present", late_minutes: 0 };
}

export const checkIn = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const userId = req.user.id;

    if (latitude === undefined || longitude === undefined) {
      return res
        .status(400)
        .json({ message: "latitude dan longitude wajib diisi" });
    }

    const today = new Date().toISOString().split("T")[0];

    const existing = await pool.query(
      "SELECT id FROM attendance WHERE user_id = $1 AND work_date = $2",
      [userId, today],
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ message: "Kamu sudah check-in hari ini" });
    }

    const userResult = await pool.query(
      `SELECT s.start_time,
              st.id AS site_id, st.site_name, st.latitude AS site_lat,
              st.longitude AS site_lng, st.radius_meters
       FROM users u
       JOIN schedules s ON u.schedule_id = s.id
       JOIN sites st ON u.default_site_id = st.id
       WHERE u.id = $1`,
      [userId],
    );

    if (userResult.rows.length === 0) {
      return res.status(400).json({
        message:
          "Kamu belum punya jadwal kerja/site (schedule_id/default_site_id), hubungi HR",
      });
    }

    const {
      start_time,
      site_id,
      site_name,
      site_lat,
      site_lng,
      radius_meters,
    } = userResult.rows[0];
    const distance = getDistanceInMeters(
      latitude,
      longitude,
      parseFloat(site_lat),
      parseFloat(site_lng),
    );

    if (distance > radius_meters) {
      return res.status(403).json({
        message: "Lokasi kamu di luar area kantor yang diizinkan",
        site: site_name,
        distance_meters: Math.round(distance),
        allowed_radius_meters: radius_meters,
      });
    }

    const checkInTime = new Date();
    const { status, late_minutes } = calculateAttendanceStatus(
      checkInTime,
      start_time,
    );

    const result = await pool.query(
      `INSERT INTO attendance
        (user_id, work_date, check_in_time, check_in_location, check_in_latitude, check_in_longitude, check_in_site_id, status, late_minutes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        userId,
        today,
        checkInTime,
        site_name,
        latitude,
        longitude,
        site_id,
        status,
        late_minutes,
      ],
    );

    getIO().emit("attendance:updated", {
      type: "check-in",
      user_id: userId,
      status,
    });

    return res.status(201).json({
      message: `Check-in berhasil (${status})`,
      attendance: result.rows[0],
    });
  } catch (error) {
    console.error("Check-in error:", error.message);
    return res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

export const checkOut = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const userId = req.user.id;

    if (latitude === undefined || longitude === undefined) {
      return res
        .status(400)
        .json({ message: "latitude dan longitude wajib diisi" });
    }

    const today = new Date().toISOString().split("T")[0];

    const existing = await pool.query(
      "SELECT * FROM attendance WHERE user_id = $1 AND work_date = $2",
      [userId, today],
    );

    if (existing.rows.length === 0) {
      return res.status(400).json({ message: "Kamu belum check-in hari ini" });
    }

    if (existing.rows[0].check_out_time) {
      return res.status(409).json({ message: "Kamu sudah check-out hari ini" });
    }

    const userResult = await pool.query(
      `SELECT st.id AS site_id, st.site_name, st.latitude AS site_lat,
              st.longitude AS site_lng, st.radius_meters
       FROM users u
       JOIN sites st ON u.default_site_id = st.id
       WHERE u.id = $1`,
      [userId],
    );

    if (userResult.rows.length === 0) {
      return res.status(400).json({
        message: "Kamu belum punya site (default_site_id), hubungi HR",
      });
    }

    const { site_id, site_name, site_lat, site_lng, radius_meters } =
      userResult.rows[0];
    const distance = getDistanceInMeters(
      latitude,
      longitude,
      parseFloat(site_lat),
      parseFloat(site_lng),
    );

    if (distance > radius_meters) {
      return res.status(403).json({
        message: "Lokasi kamu di luar area kantor yang diizinkan",
        site: site_name,
        distance_meters: Math.round(distance),
        allowed_radius_meters: radius_meters,
      });
    }

    const result = await pool.query(
      `UPDATE attendance
       SET check_out_time = $1,
           check_out_location = $2,
           check_out_latitude = $3,
           check_out_longitude = $4,
           check_out_site_id = $5,
           updated_at = NOW()
       WHERE user_id = $6 AND work_date = $7
       RETURNING *`,
      [new Date(), site_name, latitude, longitude, site_id, userId, today],
    );

    getIO().emit("attendance:updated", {
      type: "check-out",
      user_id: userId,
    });

    return res.status(200).json({
      message: "Check-out berhasil",
      attendance: result.rows[0],
    });
  } catch (error) {
    console.error("Check-out error:", error.message);
    return res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

export const getHistory = async (req, res) => {
  try {
    const { nip, date } = req.query;
    const isHR = req.user.role === "HR";

    let query = `
      SELECT a.*, u.nip, u.username, u.department
      FROM attendance a
      JOIN users u ON a.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (isHR && nip) {
      params.push(nip);
      query += ` AND u.nip = $${params.length}`;
    } else if (!isHR) {
      params.push(req.user.id);
      query += ` AND a.user_id = $${params.length}`;
    }

    if (date) {
      params.push(date);
      query += ` AND a.work_date = $${params.length}`;
    }

    query += " ORDER BY a.work_date DESC";

    const result = await pool.query(query, params);

    return res.status(200).json({
      message: "Riwayat absensi berhasil diambil",
      total: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get history error:", error.message);
    return res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

export const getMyMonthlyReport = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const userId = req.user.id;

    const summaryResult = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'present') AS total_present,
         COUNT(*) FILTER (WHERE status = 'late') AS total_late,
         COUNT(*) FILTER (WHERE status = 'on_leave') AS total_leave,
         COALESCE(SUM(late_minutes), 0) AS total_late_minutes
       FROM attendance
       WHERE user_id = $1
         AND EXTRACT(MONTH FROM work_date) = $2
         AND EXTRACT(YEAR FROM work_date) = $3`,
      [userId, month, year],
    );

    const detailResult = await pool.query(
      `SELECT work_date, check_in_time, check_out_time, status, late_minutes
       FROM attendance
       WHERE user_id = $1
         AND EXTRACT(MONTH FROM work_date) = $2
         AND EXTRACT(YEAR FROM work_date) = $3
       ORDER BY work_date ASC`,
      [userId, month, year],
    );

    return res.status(200).json({
      message: "Laporan bulanan berhasil diambil",
      period: { month, year },
      summary: summaryResult.rows[0],
      detail: detailResult.rows,
    });
  } catch (error) {
    console.error("My monthly report error:", error.message);
    return res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

export const getMonthlyReport = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const { nip } = req.query;
    const isHR = req.user.role === "HR";

    let targetUserId = req.user.id;

    if (isHR && nip) {
      const userResult = await pool.query(
        "SELECT id FROM users WHERE nip = $1",
        [nip],
      );
      if (userResult.rows.length === 0) {
        return res
          .status(404)
          .json({ message: "Karyawan dengan NIP tersebut tidak ditemukan" });
      }
      targetUserId = userResult.rows[0].id;
    }

    const detailResult = await pool.query(
      `SELECT id, work_date, check_in_time, check_out_time, status, late_minutes
       FROM attendance
       WHERE user_id = $1
         AND EXTRACT(MONTH FROM work_date) = $2
         AND EXTRACT(YEAR FROM work_date) = $3
       ORDER BY work_date ASC`,
      [targetUserId, month, year],
    );

    const summaryResult = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'present') AS total_present,
         COUNT(*) FILTER (WHERE status = 'late') AS total_late,
         COUNT(*) FILTER (WHERE status = 'on_leave') AS total_leave,
         COALESCE(SUM(late_minutes), 0) AS total_late_minutes
       FROM attendance
       WHERE user_id = $1
         AND EXTRACT(MONTH FROM work_date) = $2
         AND EXTRACT(YEAR FROM work_date) = $3`,
      [targetUserId, month, year],
    );

    return res.status(200).json({
      message: "Laporan bulanan berhasil diambil",
      period: { month, year },
      summary: summaryResult.rows[0],
      records: detailResult.rows,
    });
  } catch (error) {
    console.error("Get monthly report error:", error.message);
    return res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};
