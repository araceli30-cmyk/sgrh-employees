const pool = require('../config/db');

// GET /api/employees?q=&gender=&dept=&page=1&limit=20
exports.listar = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);
    const offset = (page - 1) * limit;
    const { q, gender, dept } = req.query;

    const where = [];
    const params = [];
    let joinDept = '';

    if (q) {
      if (/^\d+$/.test(q)) {
        where.push('e.emp_no = ?');
        params.push(Number(q));
      } else {
        where.push("CONCAT(e.first_name, ' ', e.last_name) LIKE ?");
        params.push(`%${q}%`);
      }
    }
    if (gender && ['M', 'F'].includes(gender)) {
      where.push('e.gender = ?');
      params.push(gender);
    }
    if (dept) {
      joinDept = "JOIN dept_emp de ON de.emp_no = e.emp_no AND de.to_date = '9999-01-01'";
      where.push('de.dept_no = ?');
      params.push(dept);
    }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM employees e ${joinDept} ${whereSql}`, params);

    const [rows] = await pool.query(
      `SELECT e.emp_no, e.first_name, e.last_name, e.gender, e.hire_date
       FROM employees e ${joinDept} ${whereSql}
       ORDER BY e.emp_no LIMIT ? OFFSET ?`, [...params, limit, offset]);

    res.json({ ok: true, page, limit, total, totalPages: Math.ceil(total / limit), data: rows });
  } catch (err) { next(err); }
};

// GET /api/employees/:id  (detalle + asignación actual)
exports.detalle = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (!id) return res.status(400).json({ ok: false, mensaje: 'ID de empleado inválido' });

    const [rows] = await pool.query(
      `SELECT e.emp_no, e.birth_date, e.first_name, e.last_name, e.gender, e.hire_date,
              d.dept_no, d.dept_name, t.title, s.salary
       FROM employees e
       LEFT JOIN dept_emp de   ON de.emp_no = e.emp_no AND de.to_date = '9999-01-01'
       LEFT JOIN departments d ON d.dept_no = de.dept_no
       LEFT JOIN titles t      ON t.emp_no = e.emp_no AND t.to_date = '9999-01-01'
       LEFT JOIN salaries s    ON s.emp_no = e.emp_no AND s.to_date = '9999-01-01'
       WHERE e.emp_no = ?`, [id]);

    if (!rows.length) return res.status(404).json({ ok: false, mensaje: 'Empleado no encontrado' });
    res.json({ ok: true, data: rows[0] });
  } catch (err) { next(err); }
};

// GET /api/employees/:id/historial  (títulos y salarios)
exports.historial = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (!id) return res.status(400).json({ ok: false, mensaje: 'ID de empleado inválido' });

    const [titulos] = await pool.query(
      'SELECT title, from_date, to_date FROM titles WHERE emp_no = ? ORDER BY from_date DESC', [id]);
    const [salarios] = await pool.query(
      'SELECT salary, from_date, to_date FROM salaries WHERE emp_no = ? ORDER BY from_date DESC', [id]);

    res.json({ ok: true, data: { emp_no: id, titulos, salarios } });
  } catch (err) { next(err); }
};