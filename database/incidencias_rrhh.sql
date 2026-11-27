USE employees;

CREATE TABLE IF NOT EXISTS incidencias_rrhh (
  id_incidencia INT AUTO_INCREMENT PRIMARY KEY,
  emp_no        INT NOT NULL,
  tipo          VARCHAR(50) NOT NULL,
  fecha         DATE NOT NULL,
  descripcion   TEXT NOT NULL,
  estatus       ENUM('abierta','en_proceso','cerrada') NOT NULL DEFAULT 'abierta',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_emp_no (emp_no),
  INDEX idx_fecha (fecha),
  CONSTRAINT fk_incidencia_empleado
    FOREIGN KEY (emp_no) REFERENCES employees(emp_no)
    ON DELETE CASCADE
);

INSERT INTO incidencias_rrhh (emp_no, tipo, fecha, descripcion, estatus) VALUES
(10001, 'Retardo',      '2026-11-10', 'Llegó 20 minutos tarde sin aviso.', 'cerrada'),
(10002, 'Permiso',      '2026-11-12', 'Solicitó permiso por cita médica.', 'en_proceso'),
(10003, 'Felicitación', '2026-11-15', 'Reconocimiento por cierre de proyecto.', 'abierta');