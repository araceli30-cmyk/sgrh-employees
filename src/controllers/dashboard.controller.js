const pool = require('../config/db');


exports.resumen = async (req, res, next) => {
  try {
    const [[{ total_empleados }]] = await pool.query('SELECT COUNT(*) AS total_empleados FROM employees');
    const [[{ total_incidencias }]] = await pool.query('SELECT COUNT(*) AS total_incidencias FROM incidencias_rrhh');
    const [[{ incidencias_abiertas }]] = await pool.query(
      "SELECT COUNT(*) AS incidencias_abiertas FROM incidencias_rrhh WHERE estatus <> 'cerrada'");

    const [por_departamento] = await pool.query(
      `SELECT d.dept_no, d.dept_name, COUNT(*) AS total
       FROM dept_emp de JOIN departments d ON d.dept_no = de.dept_no
       WHERE de.to_date = '9999-01-01'
       GROUP BY d.dept_no, d.dept_name ORDER BY total DESC`);

    const [incidencias_recientes] = await pool.query(
      `SELECT i.id_incidencia, i.emp_no, e.first_name, e.last_name, i.tipo, i.fecha, i.estatus
       FROM incidencias_rrhh i JOIN employees e ON e.emp_no = i.emp_no
       ORDER BY i.fecha DESC, i.id_incidencia DESC LIMIT 5`);

    res.json({ ok: true, data: { total_empleados, total_incidencias, incidencias_abiertas,
                                 por_departamento, incidencias_recientes } });
  } catch (err) { next(err); }
};