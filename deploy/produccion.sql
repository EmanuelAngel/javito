-- Javito: estructura de producción, sin cuentas ni datos de prueba.
-- Se ejecuta una sola vez sobre un servidor sin la base `javito`; si ya existe, falla sin tocarla.
-- La estructura es copia de database.sql (lo verifica ScriptDeProduccionTests).

SET NAMES utf8mb4;

CREATE DATABASE javito CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

USE javito;


CREATE TABLE usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rol ENUM('Administrador', 'Usuario') NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    -- La intercalación es insensible a mayúsculas: UNIQUE ya rechaza "Ana@x" si existe "ana@x".
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(255) NULL,
    activo BOOLEAN NOT NULL
);


CREATE TABLE categoria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL UNIQUE,
    descripcion VARCHAR(255) NULL,
    activo BOOLEAN NOT NULL
);


CREATE TABLE habito (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    -- Un hábito puede quedar sin categoría (HU-HAB-05).
    categoria_id INT NULL,
    titulo VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255) NULL,
    tipo_habito ENUM('si_no', 'contador', 'abstinencia') NOT NULL,
    meta_valor DECIMAL(8, 2) NULL,
    unidad_medida VARCHAR(30) NULL,
    frecuencia_tipo ENUM('diaria', 'semanal') NOT NULL,
    frecuencia_veces TINYINT NULL,
    activo BOOLEAN NOT NULL,
    CONSTRAINT fk_habito_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT fk_habito_categoria FOREIGN KEY (categoria_id) REFERENCES categoria (id),
    INDEX ix_habito_usuario_activo (usuario_id, activo)
);


CREATE TABLE registro_habito (
    id INT AUTO_INCREMENT PRIMARY KEY,
    habito_id INT NOT NULL,
    fecha DATE NOT NULL,
    valor_alcanzado DECIMAL(8, 2) NOT NULL,
    -- La meta con la que se cerró el día: si el hábito cambia de meta, el historial no se reescribe.
    -- En sí/no y abstinencia vale 1.
    meta_objetivo DECIMAL(8, 2) NOT NULL,
    completado BOOLEAN NOT NULL,
    notas VARCHAR(500) NULL,
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_registro_habito FOREIGN KEY (habito_id) REFERENCES habito (id),
    -- Un registro por hábito por día: los toques del mismo día acumulan, no se duplican.
    CONSTRAINT uq_registro_habito_fecha UNIQUE (habito_id, fecha),
    -- Completado no se elige: se deriva del valor y la meta del día.
    CONSTRAINT ck_registro_completado CHECK (completado = (valor_alcanzado >= meta_objetivo)),
    INDEX ix_registro_fecha (fecha)
);


CREATE TABLE rutina (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nombre VARCHAR(60) NOT NULL,
    descripcion VARCHAR(255) NULL,
    activo BOOLEAN NOT NULL,
    CONSTRAINT fk_rutina_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    INDEX ix_rutina_usuario_activo (usuario_id, activo)
);


CREATE TABLE rutina_habito (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rutina_id INT NOT NULL,
    habito_id INT NOT NULL,
    orden INT NOT NULL,
    CONSTRAINT fk_rutina_habito_rutina FOREIGN KEY (rutina_id) REFERENCES rutina (id),
    CONSTRAINT fk_rutina_habito_habito FOREIGN KEY (habito_id) REFERENCES habito (id),
    -- El mismo hábito no entra dos veces en la misma rutina (HU-RUT-02).
    CONSTRAINT uq_rutina_habito UNIQUE (rutina_id, habito_id),
    CONSTRAINT ck_rutina_habito_orden CHECK (orden >= 1)
);


CREATE TABLE articulo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    categoria_id INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    resumen VARCHAR(300) NOT NULL,
    contenido_markdown MEDIUMTEXT NOT NULL,
    -- Un artículo sin portada se publica igual (HU-ART-01).
    imagen_portada_url VARCHAR(255) NULL,
    fecha_publicacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN NOT NULL,
    CONSTRAINT fk_articulo_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT fk_articulo_categoria FOREIGN KEY (categoria_id) REFERENCES categoria (id),
    INDEX ix_articulo_catalogo (activo, fecha_publicacion)
);


INSERT INTO categoria (nombre, descripcion, activo) VALUES
    ('Cuerpo', 'Movilidad, postura y actividad física', TRUE),
    ('Mente', 'Atención, calma y reflexión', TRUE),
    ('Alimentación', 'Lo que como y lo que tomo', TRUE),
    ('Creatividad', 'Práctica de oficios y aficiones', TRUE);
