const pool = require('../config/db');

exports.listar = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.dept_no, d.dept_name,
              (SELECT COUNT(*) FROM dept_emp de
                WHERE de.dept_no = d.dept_no AND de.to_date = '9999-01-01') AS total_empleados,
              (SELECT CONCAT(e.first_name, ' ', e.last_name)
                 FROM dept_manager dm JOIN employees e ON e.emp_no = dm.emp_no
                WHERE dm.dept_no = d.dept_no AND dm.to_date = '9999-01-01' LIMIT 1) AS jefe_actual
       FROM departments d ORDER BY d.dept_name`);
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
};

exports.empleados = async (req, res, next) => {
  try {
    const { dept_no } = req.params;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);
    const offset = (page - 1) * limit;

    const [dep] = await pool.query('SELECT dept_name FROM departments WHERE dept_no = ?', [dept_no]);
    if (!dep.length) return res.status(404).json({ ok: false, mensaje: 'Departamento no encontrado' });

    const [[{ total }]] = await pool.query(
      "SELECT COUNT(*) AS total FROM dept_emp WHERE dept_no = ? AND to_date = '9999-01-01'", [dept_no]);

    const [rows] = await pool.query(
      `SELECT e.emp_no, e.first_name, e.last_name, e.hire_date, de.from_date
       FROM dept_emp de JOIN employees e ON e.emp_no = de.emp_no
       WHERE de.dept_no = ? AND de.to_date = '9999-01-01'
       ORDER BY e.emp_no LIMIT ? OFFSET ?`, [dept_no, limit, offset]);

    res.json({ ok: true, departamento: dep[0].dept_name, page, limit, total,
               totalPages: Math.ceil(total / limit), data: rows });
  } catch (err) { next(err); }
};