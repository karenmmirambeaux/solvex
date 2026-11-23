USE solvex_db;

ALTER TABLE solicitudes
  ADD COLUMN vencida_notificada TINYINT(1) NOT NULL DEFAULT 0;

CREATE TABLE notificaciones (
  id_notificaciones INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  solicitud_id INT NULL,
  tipo VARCHAR(30) NOT NULL,
  mensaje VARCHAR(255) NOT NULL,
  leida TINYINT(1) NOT NULL DEFAULT 0,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notif_usuario (usuario_id, leida, creado_en),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id_usuarios),
  FOREIGN KEY (solicitud_id) REFERENCES solicitudes(id_solicitudes) ON DELETE CASCADE
);

CREATE TABLE auditoria (
  id_auditoria INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  accion VARCHAR(40) NOT NULL,
  detalle VARCHAR(255) NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_fecha (creado_en),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id_usuarios)
);

CREATE TABLE recuperaciones_clave (
  id_recuperaciones_clave INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expira_en DATETIME NOT NULL,
  usado TINYINT(1) NOT NULL DEFAULT 0,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_rec_token (token_hash),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id_usuarios)
);
