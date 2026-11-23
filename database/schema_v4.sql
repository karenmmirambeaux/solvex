USE solvex_db;

ALTER TABLE solicitudes
  MODIFY estado ENUM('Pendiente','Asignada','En proceso','Resuelta','Cerrada','Cancelada') NOT NULL DEFAULT 'Pendiente',
  ADD COLUMN etiquetas VARCHAR(200) NULL,
  ADD COLUMN calificacion TINYINT NULL,
  ADD COLUMN calificacion_comentario VARCHAR(300) NULL;

ALTER TABLE historial_estados
  MODIFY estado_anterior ENUM('Pendiente','Asignada','En proceso','Resuelta','Cerrada','Cancelada') NULL,
  MODIFY estado_nuevo ENUM('Pendiente','Asignada','En proceso','Resuelta','Cerrada','Cancelada') NOT NULL;

ALTER TABLE comentarios
  ADD COLUMN interno TINYINT(1) NOT NULL DEFAULT 0;
