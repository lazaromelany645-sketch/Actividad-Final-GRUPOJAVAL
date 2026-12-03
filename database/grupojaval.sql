CREATE DATABASE IF NOT EXISTS grupojaval CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE grupojaval;

CREATE TABLE IF NOT EXISTS personas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  dni CHAR(8) NOT NULL UNIQUE,
  apellidos VARCHAR(100) NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  genero ENUM('Masculino','Femenino','Otro') NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  tipo_contrato ENUM('Directo','Tercero') NOT NULL,
  estado BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS procesos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  objetivo TEXT NOT NULL,
  periodo VARCHAR(100) NOT NULL,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_eleccion DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  estado ENUM('Pendiente','Activo','Finalizado') DEFAULT 'Pendiente'
);

CREATE TABLE IF NOT EXISTS candidatos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  proceso_id INT NOT NULL,
  nombre_equipo VARCHAR(100) NOT NULL,
  slogan VARCHAR(200) NOT NULL,
  CONSTRAINT fk_candidato_proceso FOREIGN KEY (proceso_id) REFERENCES procesos(id)
);

CREATE TABLE IF NOT EXISTS propuestas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  candidato_id INT NOT NULL,
  descripcion TEXT NOT NULL,
  CONSTRAINT fk_propuesta_candidato FOREIGN KEY (candidato_id) REFERENCES candidatos(id)
);

CREATE TABLE IF NOT EXISTS participaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  proceso_id INT NOT NULL,
  persona_id INT NOT NULL,
  fecha_voto DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_persona_proceso (proceso_id,persona_id),
  CONSTRAINT fk_participacion_proceso FOREIGN KEY (proceso_id) REFERENCES procesos(id),
  CONSTRAINT fk_participacion_persona FOREIGN KEY (persona_id) REFERENCES personas(id)
);

CREATE TABLE IF NOT EXISTS votos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  proceso_id INT NOT NULL,
  candidato_id INT NOT NULL,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_voto_proceso FOREIGN KEY (proceso_id) REFERENCES procesos(id),
  CONSTRAINT fk_voto_candidato FOREIGN KEY (candidato_id) REFERENCES candidatos(id)
);

-- Datos ficticios para pruebas. Los DNI 70000001-70000030 NO son datos reales.
INSERT IGNORE INTO personas
(dni,apellidos,nombres,genero,fecha_nacimiento,tipo_contrato) VALUES
('70000001','García López','Ana María','Femenino','1995-04-12','Directo'),
('70000002','Torres Díaz','Carlos Alberto','Masculino','1990-08-21','Tercero'),
('70000003','Ramírez Soto','Lucía Elena','Femenino','1998-02-15','Directo'),
('70000004','Flores Ruiz','José Miguel','Masculino','1988-11-30','Directo'),
('70000005','Vargas León','María Fernanda','Femenino','1996-06-10','Tercero'),
('70000006','Castro Rojas','Luis Enrique','Masculino','1992-03-25','Directo'),
('70000007','Mendoza Cruz','Rosa Isabel','Femenino','1994-09-17','Tercero'),
('70000008','Herrera Paz','Pedro Antonio','Masculino','1989-12-05','Directo'),
('70000009','Medina Silva','Carmen Julia','Femenino','1997-07-19','Directo'),
('70000010','Ramos Vega','Jorge Luis','Masculino','1991-01-28','Tercero'),
('70000011','Paredes Luna','Daniela Sofía','Femenino','1993-05-14','Directo'),
('70000012','Salazar Peña','Miguel Ángel','Masculino','1987-10-09','Tercero'),
('70000013','Aguilar Torres','Patricia Luz','Femenino','1999-04-22','Directo'),
('70000014','Rojas Campos','Fernando Iván','Masculino','1990-06-16','Directo'),
('70000015','Navarro Reyes','Claudia Inés','Femenino','1995-11-11','Tercero'),
('70000016','Guzmán Ortiz','Andrés Felipe','Masculino','1994-02-08','Directo'),
('70000017','Cabrera Díaz','Valeria Isabel','Femenino','1998-08-27','Tercero'),
('70000018','Vásquez León','Ricardo José','Masculino','1986-03-13','Directo'),
('70000019','Espinoza Gil','Gabriela Sol','Femenino','1997-12-20','Directo'),
('70000020','Campos Vera','Eduardo Martín','Masculino','1992-07-04','Tercero'),
('70000021','Chávez Ríos','Natalia Belén','Femenino','1996-01-18','Directo'),
('70000022','Reyes Molina','Alonso David','Masculino','1989-09-23','Tercero'),
('70000023','Ortega Ponce','Milagros Abril','Femenino','1993-06-29','Directo'),
('70000024','Delgado Ruiz','Sebastián Raúl','Masculino','1991-04-07','Directo'),
('70000025','Cárdenas Soto','Andrea Nicole','Femenino','1999-10-15','Tercero'),
('70000026','Peña Vargas','Héctor Manuel','Masculino','1988-05-26','Directo'),
('70000027','Acosta Flores','Camila Luz','Femenino','1995-03-09','Tercero'),
('70000028','Mora Castillo','Diego Armando','Masculino','1990-12-14','Directo'),
('70000029','Fuentes Rivas','Elena Marisol','Femenino','1997-08-02','Directo'),
('70000030','Luna Herrera','Marco Antonio','Masculino','1992-11-19','Tercero');

INSERT INTO procesos (nombre,objetivo,periodo,fecha_eleccion,hora_inicio,hora_fin)
SELECT 'Elección Comité de Seguridad','Elegir representantes del Comité de Seguridad y Salud en el Trabajo.','2027-I','2026-12-10','08:00:00','17:00:00'
WHERE NOT EXISTS (SELECT 1 FROM procesos WHERE nombre='Elección Comité de Seguridad');
INSERT INTO procesos (nombre,objetivo,periodo,fecha_eleccion,hora_inicio,hora_fin)
SELECT 'Elección Comité de Bienestar','Elegir representantes del Comité de Bienestar Laboral.','2027-I','2026-12-11','08:00:00','17:00:00'
WHERE NOT EXISTS (SELECT 1 FROM procesos WHERE nombre='Elección Comité de Bienestar');
INSERT INTO procesos (nombre,objetivo,periodo,fecha_eleccion,hora_inicio,hora_fin)
SELECT 'Elección Comité de Productividad','Elegir representantes del Comité de Productividad.','2027-I','2026-12-12','08:00:00','17:00:00'
WHERE NOT EXISTS (SELECT 1 FROM procesos WHERE nombre='Elección Comité de Productividad');

INSERT INTO candidatos (proceso_id,nombre_equipo,slogan)
SELECT p.id,x.equipo,x.slogan FROM (
 SELECT 'Elección Comité de Seguridad' proceso,'Equipo Innovación' equipo,'Juntos construimos seguridad' slogan UNION ALL
 SELECT 'Elección Comité de Seguridad','Equipo Prevención','La seguridad es primero' UNION ALL
 SELECT 'Elección Comité de Seguridad','Equipo Protección','Trabajamos seguros, crecemos juntos' UNION ALL
 SELECT 'Elección Comité de Bienestar','Equipo Bienestar','Unidos por nuestro bienestar' UNION ALL
 SELECT 'Elección Comité de Bienestar','Equipo Integración','Una empresa, una familia' UNION ALL
 SELECT 'Elección Comité de Bienestar','Equipo Solidaridad','Tu bienestar es nuestra prioridad' UNION ALL
 SELECT 'Elección Comité de Productividad','Equipo Productividad','Más eficiencia, mejores resultados' UNION ALL
 SELECT 'Elección Comité de Productividad','Equipo Desarrollo','Crecer es avanzar juntos' UNION ALL
 SELECT 'Elección Comité de Productividad','Equipo Futuro','Innovación para un mejor futuro'
) x JOIN procesos p ON p.nombre=x.proceso
WHERE NOT EXISTS (SELECT 1 FROM candidatos c WHERE c.proceso_id=p.id AND c.nombre_equipo=x.equipo);

INSERT INTO propuestas (candidato_id,descripcion)
SELECT c.id,x.descripcion FROM (
 SELECT 'Equipo Innovación' equipo,'Capacitar al personal en seguridad laboral' descripcion UNION ALL
 SELECT 'Equipo Innovación','Mejorar los equipos de protección' UNION ALL
 SELECT 'Equipo Innovación','Realizar inspecciones preventivas' UNION ALL
 SELECT 'Equipo Prevención','Implementar simulacros de emergencia' UNION ALL
 SELECT 'Equipo Prevención','Identificar zonas de riesgo' UNION ALL
 SELECT 'Equipo Prevención','Crear campañas de prevención' UNION ALL
 SELECT 'Equipo Protección','Entregar equipos de protección adecuados' UNION ALL
 SELECT 'Equipo Protección','Mejorar la señalización' UNION ALL
 SELECT 'Equipo Protección','Promover hábitos seguros' UNION ALL
 SELECT 'Equipo Bienestar','Organizar actividades recreativas' UNION ALL
 SELECT 'Equipo Bienestar','Promover campañas de salud' UNION ALL
 SELECT 'Equipo Bienestar','Mejorar los espacios de descanso' UNION ALL
 SELECT 'Equipo Integración','Realizar actividades de integración' UNION ALL
 SELECT 'Equipo Integración','Promover el trabajo en equipo' UNION ALL
 SELECT 'Equipo Integración','Organizar eventos institucionales' UNION ALL
 SELECT 'Equipo Solidaridad','Crear programas de apoyo' UNION ALL
 SELECT 'Equipo Solidaridad','Promover campañas solidarias' UNION ALL
 SELECT 'Equipo Solidaridad','Implementar actividades sociales' UNION ALL
 SELECT 'Equipo Productividad','Optimizar los procesos laborales' UNION ALL
 SELECT 'Equipo Productividad','Capacitar a los trabajadores' UNION ALL
 SELECT 'Equipo Productividad','Mejorar la organización del trabajo' UNION ALL
 SELECT 'Equipo Desarrollo','Implementar capacitaciones' UNION ALL
 SELECT 'Equipo Desarrollo','Promover nuevas habilidades' UNION ALL
 SELECT 'Equipo Desarrollo','Fomentar el crecimiento profesional' UNION ALL
 SELECT 'Equipo Futuro','Incorporar nuevas tecnologías' UNION ALL
 SELECT 'Equipo Futuro','Impulsar proyectos innovadores' UNION ALL
 SELECT 'Equipo Futuro','Mejorar la comunicación interna'
) x JOIN candidatos c ON c.nombre_equipo=x.equipo
WHERE NOT EXISTS (SELECT 1 FROM propuestas pr WHERE pr.candidato_id=c.id AND pr.descripcion=x.descripcion);

SELECT 'Base de datos GRUPOJAVAL preparada' AS mensaje;
