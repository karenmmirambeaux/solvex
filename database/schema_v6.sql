USE solvex_db;

CREATE TABLE tiempos_objetivo (
  id_tiempos_objetivo INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  prioridad ENUM('Baja','Media','Alta','Urgente') NOT NULL UNIQUE,
  horas INT NOT NULL
);

INSERT INTO tiempos_objetivo (prioridad, horas) VALUES
  ('Urgente', 4), ('Alta', 24), ('Media', 72), ('Baja', 120);
