-- =============================================
-- SCRIPT DE CREACIÓN DE BASE DE DATOS
-- Ejecuta este script en pgAdmin o psql
-- =============================================

-- PASO 1: Crear la base de datos (ejecutar solo una vez)
CREATE DATABASE biblioteca;

-- PASO 2: Conectarse a la base de datos biblioteca
-- \c biblioteca // a través de consola

-- PASO 3: Crear las tablas

-- Tabla de autores
CREATE TABLE autores (
    id SERIAL PRIMARY KEY,                                   -- Auto-incrementable
    nombre VARCHAR(100) NOT NULL,                            -- Obligatorio / no puede estar vacio
    fecha_nacimiento DATE,                                   -- Puede ser nulo
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP        -- Se auto-asigna
);

-- Tabla de libros (depende de autores)
CREATE TABLE libros (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    anio_publicacion INTEGER CHECK (anio_publicacion > 1400), -- Validación básica
    id_autor INTEGER REFERENCES autores(id) ON DELETE CASCADE, -- Clave foránea
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- DATOS DE EJEMPLO
-- =============================================

-- Insertar autores
INSERT INTO autores (nombre, fecha_nacimiento) VALUES
('Gabriel García Márquez', '1927-03-06'),
('Jane Austen', '1775-12-16'),
('George Orwell', '1903-06-25'),
('Isabel Allende', '1942-08-02'),
('Miguel de Cervantes', '1547-09-29');

-- Insertar libros
INSERT INTO libros (titulo, anio_publicacion, id_autor) VALUES
('Cien años de soledad', 1967, 1),
('El amor en los tiempos del cólera', 1985, 1),
('Orgullo y prejuicio', 1813, 2),
('Sentido y sensibilidad', 1811, 2),
('1984', 1949, 3),
('Rebelión en la granja', 1945, 3),
('La casa de los espíritus', 1982, 4),
('Eva Luna', 1987, 4),
('Don Quijote de la Mancha', 1605, 5);

-- Verificar que los datos se insertaron correctamente
SELECT COUNT(*) as total_autores FROM autores;
SELECT COUNT(*) as total_libros FROM libros;