const pool = require('../config/db');

const ESTATUS = ['abierta', 'en_proceso', 'cerrada'];

function validar(body) {
  const errores = [];
  if (!Number.isInteger(Number(body.emp_no)) || Number(body.emp_no) <= 0)
    errores.push('emp_no debe ser un número entero positivo');
  if (!body.tipo || !String(body.tipo).trim() || String(body.tipo).length > 50)
    errores.push('tipo es obligatorio (máximo 50 caracteres)');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.fecha || '') || isNaN(Date.parse(body.fecha)))
    errores.push('fecha es obligatoria con formato YYYY-MM-DD');
  if (!body.descripcion || !String(body.descripcion).trim())
    errores.push('descripcion es obligatoria');
  if (body.estatus && !ESTATUS.includes(body.estatus))
    errores.push(`estatus debe ser uno de: ${ESTATUS.join(', ')}`);
  return errores;
}

async function existeEmpleado(emp_no) {
  const [r] = await pool.query('SELECT 1 FROM employees WHERE emp_no = ?', [emp_no]);
  return r.length > 0;
}

exports.listar = async (req, res, next) => {
  try {
    const where = [];
    const params = [];
    if (req.query.emp_no) { where.push('i.emp_no = ?'); params.push(Number(req.query.emp_no)); }
    if (req.query.estatus && ESTATUS.includes(req.query.estatus)) {
      where.push('i.estatus = ?'); params.push(req.query.estatus);
    }
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [rows] = await pool.query(
      `SELECT i.*, e.first_name, e.last_name
       FROM incidencias_rrhh i JOIN employees e ON e.emp_no = i.emp_no
       ${whereSql} ORDER BY i.fecha DESC, i.id_incidencia DESC LIMIT ?`, [...params, limit]);
    res.json({ ok: true, data: rows });
  } catch (err) { next(err); }
};

exports.obtener = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT i.*, e.first_name, e.last_name
       FROM incidencias_rrhh i JOIN employees e ON e.emp_no = i.emp_no
       WHERE i.id_incidencia = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ ok: false, mensaje: 'Incidencia no encontrada' });
    res.json({ ok: true, data: rows[0] });
  } catch (err) { next(err); }
};

exports.crear = async (req, res, next) => {
  try {
    const errores = validar(req.body);
    if (errores.length) return res.status(400).json({ ok: false, mensaje: 'Datos inválidos', errores });
    if (!(await existeEmpleado(req.body.emp_no)))
      return res.status(404).json({ ok: false, mensaje: 'El empleado no existe' });

    const { emp_no, tipo, fecha, descripcion, estatus = 'abierta' } = req.body;
    const [r] = await pool.query(
      'INSERT INTO incidencias_rrhh (emp_no, tipo, fecha, descripcion, estatus) VALUES (?, ?, ?, ?, ?)',
      [emp_no, tipo.trim(), fecha, descripcion.trim(), estatus]);
    res.status(201).json({ ok: true, mensaje: 'Incidencia registrada', id_incidencia: r.insertId });
  } catch (err) { next(err); }
};

exports.actualizar = async (req, res, next) => {
  try {
    const errores = validar(req.body);
    if (errores.length) return res.status(400).json({ ok: false, mensaje: 'Datos inválidos', errores });

    const { emp_no, tipo, fecha, descripcion, estatus = 'abierta' } = req.body;
    if (!(await existeEmpleado(emp_no)))
      return res.status(404).json({ ok: false, mensaje: 'El empleado no existe' });

    const [r] = await pool.query(
      `UPDATE incidencias_rrhh SET emp_no = ?, tipo = ?, fecha = ?, descripcion = ?, estatus = ?
       WHERE id_incidencia = ?`,
      [emp_no, tipo.trim(), fecha, descripcion.trim(), estatus, req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ ok: false, mensaje: 'Incidencia no encontrada' });
    res.json({ ok: true, mensaje: 'Incidencia actualizada' });
  } catch (err) { next(err); }
};

exports.eliminar = async (req, res, next) => {
  try {
    const [r] = await pool.query('DELETE FROM incidencias_rrhh WHERE id_incidencia = ?', [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ ok: false, mensaje: 'Incidencia no encontrada' });
    res.json({ ok: true, mensaje: 'Incidencia eliminada' });
  } catch (err) { next(err); }
};