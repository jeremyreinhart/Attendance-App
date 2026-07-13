import pool from "../config/db.js";

export const getDashboardSummary = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const targetDate = req.query.date || today;

    const totalEmployeesResult = await pool.query(
      `SELECT COUNT(*)
       FROM users
       WHERE role = 'employee'
         AND is_active = true`,
    );

    const totalEmployees = Number(totalEmployeesResult.rows[0].count);

    const presentTodayResult = await pool.query(
      `SELECT COUNT(*)
       FROM attendance a
       JOIN users u ON a.user_id = u.id
       WHERE a.work_date = $1
         AND u.role = 'employee'`,
      [targetDate],
    );

    const presentToday = Number(presentTodayResult.rows[0].count);

    const lateTodayResult = await pool.query(
      `SELECT
          u.nip,
          u.username,
          u.department,
          a.check_in_time,
          a.late_minutes
       FROM attendance a
       JOIN users u ON a.user_id = u.id
       WHERE a.work_date = $1
         AND a.status = 'late'
         AND u.role = 'employee'
       ORDER BY a.late_minutes DESC`,
      [targetDate],
    );

    const notCheckedInResult = await pool.query(
      `SELECT
          u.nip,
          u.username,
          u.department
       FROM users u
       WHERE u.role = 'employee'
         AND u.is_active = true
         AND u.id NOT IN (
            SELECT user_id
            FROM attendance
            WHERE work_date = $1
         )`,
      [targetDate],
    );

    return res.status(200).json({
      message: "Ringkasan dashboard berhasil diambil",
      date: targetDate,
      is_today: targetDate === today,
      summary: {
        total_employees: totalEmployees,
        present_today: presentToday,
        late_today: lateTodayResult.rows.length,
        not_checked_in_today: notCheckedInResult.rows.length,
      },
      late_employees: lateTodayResult.rows,
      not_checked_in_employees: notCheckedInResult.rows,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const getAllEmployees = async (req, res) => {
  try {
    const { search, department, is_active } = req.query;

    let query = `
      SELECT id, nip, username, email, role, department, position, phone,
             schedule_id, default_site_id, is_active, created_at
      FROM users
      WHERE role = 'employee'
    `;
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (username ILIKE $${params.length} OR nip ILIKE $${params.length})`;
    }

    if (department) {
      params.push(department);
      query += ` AND department = $${params.length}`;
    }

    if (is_active !== undefined) {
      params.push(is_active === "true");
      query += ` AND is_active = $${params.length}`;
    }

    query += " ORDER BY username ASC";

    const result = await pool.query(query, params);

    return res.status(200).json({
      message: "Daftar karyawan berhasil diambil",
      total: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get all employees error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      username,
      department,
      position,
      phone,
      schedule_id,
      default_site_id,
    } = req.body;

    const result = await pool.query(
      `UPDATE users
       SET username = COALESCE($1, username),
           department = COALESCE($2, department),
           position = COALESCE($3, position),
           phone = COALESCE($4, phone),
           schedule_id = COALESCE($5, schedule_id),
           default_site_id = COALESCE($6, default_site_id),
           updated_at = NOW()
       WHERE id = $7 AND role = 'employee'
       RETURNING id, nip, username, email, role, department, position, phone, schedule_id, default_site_id, is_active`,
      [username, department, position, phone, schedule_id, default_site_id, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan" });
    }

    return res.status(200).json({
      message: "Data karyawan berhasil diperbarui",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Update employee error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const setEmployeeActiveStatus = (isActive) => async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE users SET is_active = $1, updated_at = NOW()
       WHERE id = $2 AND role = 'employee'
       RETURNING id, nip, username, email, is_active`,
      [isActive, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan" });
    }

    return res.status(200).json({
      message: isActive
        ? "Karyawan berhasil diaktifkan"
        : "Karyawan berhasil dinonaktifkan",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Set active status error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
export const deactivateEmployee = setEmployeeActiveStatus(false);
export const activateEmployee = setEmployeeActiveStatus(true);

export const assignScheduleAndSite = async (req, res) => {
  try {
    const { id } = req.params;
    const { schedule_id, default_site_id } = req.body;

    if (schedule_id == null || default_site_id == null) {
      return res.status(400).json({
        message: "schedule_id dan default_site_id wajib diisi",
      });
    }

    const scheduleCheck = await pool.query(
      "SELECT id FROM schedules WHERE id = $1",
      [schedule_id],
    );
    if (scheduleCheck.rows.length === 0) {
      return res.status(404).json({ message: "schedule_id tidak ditemukan" });
    }

    const siteCheck = await pool.query("SELECT id FROM sites WHERE id = $1", [
      default_site_id,
    ]);
    if (siteCheck.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "default_site_id tidak ditemukan" });
    }

    const result = await pool.query(
      `UPDATE users
       SET schedule_id = $1, default_site_id = $2, updated_at = NOW()
       WHERE id = $3 AND role = 'employee'
       RETURNING id, nip, username, email, role, department, schedule_id, default_site_id`,
      [schedule_id, default_site_id, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    return res.status(200).json({
      message: "Jadwal & site berhasil di-assign ke karyawan",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Assign schedule/site error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getLateAccumulationReport = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();

    const result = await pool.query(
      `SELECT u.nip, u.username, u.department,
              COUNT(*) FILTER (WHERE a.status = 'late') AS late_count,
              COALESCE(SUM(a.late_minutes), 0) AS total_late_minutes
       FROM attendance a
       JOIN users u ON a.user_id = u.id
       WHERE EXTRACT(MONTH FROM a.work_date) = $1
         AND EXTRACT(YEAR FROM a.work_date) = $2
         AND u.role = 'employee'
       GROUP BY u.id, u.nip, u.username, u.department
       HAVING COUNT(*) FILTER (WHERE a.status = 'late') > 0
       ORDER BY total_late_minutes DESC`,
      [month, year],
    );

    return res.status(200).json({
      message: "Laporan akumulasi keterlambatan berhasil diambil",
      period: { month, year },
      data: result.rows,
    });
  } catch (error) {
    console.error("Get late accumulation report error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getSchedules = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id,schedule_name,start_time,end_time FROM schedules ORDER by id ASC",
    );
    return res.status(200).json({ data: result.rows });
  } catch (error) {
    console.error("Get schedules error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getSites = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id,site_name,address FROM sites WHERE is_active = true ORDER by id ASC",
    );
    return res.status(200).json({ data: result.rows });
  } catch (error) {
    console.error("Get sites error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const createSite = async (req, res) => {
  try {
    const { site_name, address, latitude, longitude, radius_meters } = req.body;

    if (!site_name || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        message: "site_name, latitude, dan longitude wajib diisi",
      });
    }

    const result = await pool.query(
      `INSERT INTO sites (site_name, address, latitude, longitude, radius_meters)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, site_name, address, latitude, longitude, radius_meters`,
      [site_name, address || null, latitude, longitude, radius_meters || 100],
    );

    return res.status(201).json({
      message: "Site berhasil ditambahkan",
      site: result.rows[0],
    });
  } catch (error) {
    console.error("Create site error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const createSchedule = async (req, res) => {
  try {
    const { schedule_name, start_time, end_time, is_default } = req.body;

    if (!schedule_name || !start_time || !end_time) {
      return res.status(400).json({
        message: "schedule_name, start_time, dan end_time wajib diisi",
      });
    }

    const result = await pool.query(
      `INSERT INTO schedules (schedule_name, start_time, end_time, is_default)
       VALUES ($1, $2, $3, $4)
       RETURNING id, schedule_name, start_time, end_time, is_default`,
      [schedule_name, start_time, end_time, is_default || false],
    );

    return res.status(201).json({
      message: "Jadwal kerja berhasil ditambahkan",
      schedule: result.rows[0],
    });
  } catch (error) {
    console.error("Create schedule error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
