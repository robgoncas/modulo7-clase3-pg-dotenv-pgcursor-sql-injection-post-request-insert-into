// =============================================
// API BIBLIOTECA - APRENDIENDO CONSULTAS A BD
// =============================================
// Este archivo contiene TODOS los conceptos de la clase:
// - Pool vs Client
// - Queries con texto plano y parametrizado
// - Async/Await y Callbacks then() catch()
// - SQL Injection y cómo evitarlo
// - Manejo de errores
// - Cursores para grandes volúmenes de datos
// =============================================

// =============================================
// 1. IMPORTACIONES Y CONFIGURACIÓN INICIAL
// =============================================

// Express: Framework web para crear la API
const express = require('express');

// Pool de conexiones de PostgreSQL (node-postgres)
const { Pool } = require('pg');

// Para usar cursores (procesamiento por lotes)
const Cursor = require('pg-cursor');

// Para cargar variables de entorno desde .env
require('dotenv').config();

// Inicializamos Express
const app = express();

// Middleware para parsear JSON en las peticiones
// Esto convierte el body de las peticiones a objeto JavaScript
app.use(express.json());

// =============================================
// 2. CONFIGURACIÓN DEL POOL DE CONEXIONES
// =============================================
// ¿Qué es un Pool?
// Es un conjunto de conexiones a la BD que se mantienen abiertas
// y se reutilizan. Es MÁS EFICIENTE que abrir/cerrar conexiones.
//
// ¿Diferencia con Client?
// - Client: Una sola conexión, la abres y cierras tú.
// - Pool: Múltiples conexiones gestionadas automáticamente.

const pool = new Pool({
    // Datos de conexión (vienen del archivo .env)
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    
    // Configuración avanzada del pool
    max: 20,                    // Máximo de conexiones en el pool
    idleTimeoutMillis: 30000,   // Tiempo máximo de inactividad
    connectionTimeoutMillis: 2000, // Timeout de conexión
});

// Evento para detectar errores en el pool
pool.on('error', (err, client) => {
    console.error('Error inesperado en el pool:', err);
    process.exit(1); // Terminamos el proceso si el pool falla -1 mismo que 1
});

/*
process.exit(): Cierra el programa con éxito (código 0).
process.exit(0): Cierra el programa sin errores.
process.exit(1): Cierra el programa indicando un error o fallo técnico.
process.exit(2): A menudo se utiliza para mal uso de comandos (argumentos incorrectos)
*/

// =============================================
// 3. FUNCIÓN PARA PROBAR LA CONEXIÓN
// =============================================
async function testConnection() {
    try {
        const client = await pool.connect();
        console.log('✅ Conexión a PostgreSQL exitosa');
        client.release(); // IMPORTANTE: Devolver el cliente al pool
    } catch (err) {
        console.error('❌ Error conectando a PostgreSQL:', err.message);
        console.log('💡 Verifica que PostgreSQL esté corriendo y los datos en .env sean correctos');
        process.exit(1); // Se terminno el proceso con error para evitar que la API corra sin conexión a la BD
    }
}

// Ejecutamos la prueba de conexión
testConnection();

// =============================================
// 4. ENDPOINT PRINCIPAL - DOCUMENTACIÓN COMPLETA
// =============================================
/**
 * ENDPOINT: GET /
 * DESCRIPCIÓN: Muestra todos los endpoints disponibles con ejemplos
 * Este es el endpoint de documentación de la API
 */
app.get('/', (req, res) => {
    // Construimos la URL base para los ejemplos
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    res.json({
        nombre: "📚 API Biblioteca - Aprendiendo Consultas a BD",
        version: "1.0.0",
        descripcion: "API educativa que demuestra todos los conceptos de consultas a bases de datos con Node.js y PostgreSQL",
        autor: "Tu Nombre",
        fecha: new Date().toISOString().split('T')[0],
        
        conceptos_cubiertos: [
            "✅ Pool de conexiones vs Client - Gestión eficiente de conexiones",
            "✅ Consultas con texto plano - Ejemplos básicos",
            "✅ Consultas parametrizadas - Prevención de SQL Injection",
            "✅ SQL Injection - Demostración del peligro (NO USAR EN PRODUCCIÓN)",
            "✅ Async/Await y Callbacks - Programación asíncrona",
            "✅ Prepared Statements - Consultas preparadas para rendimiento",
            "✅ Row Mode - Objetos vs Arrays en resultados",
            "✅ Manejo de errores - Códigos y tipos de error",
            "✅ Cursores - Procesamiento por lotes de grandes volúmenes",
            "✅ Tipos de datos - Mapeo PostgreSQL a JavaScript"
        ],
        
        instrucciones_rapidas: [
            "1️⃣ Configura PostgreSQL y crea la BD usando database.sql",
            "2️⃣ Ejecuta 'npm install' para instalar dependencias",
            "3️⃣ Ejecuta 'npm run dev' para iniciar el servidor",
            "4️⃣ Prueba los endpoints con Postman o tu navegador"
        ],
        
        // =============================================
        // SECCIÓN DE ENDPOINTS - DOCUMENTACIÓN COMPLETA
        // =============================================
        endpoints: {
            "🏠 RAÍZ": {
                "GET /": {
                    descripcion: "Muestra esta documentación",
                    ejemplo: `${baseUrl}/`
                }
            },
            
            "📖 AUTORES": {
                "GET /autores": {
                    descripcion: "Obtiene todos los autores (texto plano - básico)",
                    ejemplo: `${baseUrl}/autores`,
                    conceptos: ["Texto plano", "rows", "rowCount", "fields"]
                },
                
                "GET /autores/:id": {
                    descripcion: "Obtiene un autor por ID (async/await)",
                    ejemplo: `${baseUrl}/autores/1`,
                    conceptos: ["Async/Await", "Parámetros en URL"]
                },
                
                "GET /autores-callback/:id": {
                    descripcion: "Obtiene un autor usando callback (estilo antiguo)",
                    ejemplo: `${baseUrl}/autores-callback/1`,
                    conceptos: ["Callbacks", "Estilo tradicional"]
                },
                
                "POST /autores": {
                    descripcion: "Crea un nuevo autor (JSON en body)",
                    ejemplo: `${baseUrl}/autores`,
                    body_ejemplo: {
                        nombre: "Mario Vargas Llosa",
                        fecha_nacimiento: "1936-03-28"
                    },
                    conceptos: ["JSON como argumento", "RETURNING", "Validación"]
                }
            },
            
            "📚 LIBROS": {
                "GET /libros": {
                    descripcion: "Obtiene todos los libros con JOIN a autores",
                    ejemplo: `${baseUrl}/libros`,
                    conceptos: ["JOIN", "Relaciones", "Tipos de datos"]
                },
                
                "GET /libros/buscar?titulo=...": {
                    descripcion: "Busca libros por título (SEGURO - parametrizado)",
                    ejemplo: `${baseUrl}/libros/buscar?titulo=cien`,
                    conceptos: ["Consultas parametrizadas", "Prevención SQL Injection"]
                },
                
                "GET /libros/buscar-inseguro?titulo=...": {
                    descripcion: "⚠️ DEMOSTRACIÓN SQL INJECTION - NO USAR",
                    ejemplo: `${baseUrl}/libros/buscar-inseguro?titulo='; DELETE FROM libros; --`,
                    advertencia: "SOLO PARA APRENDIZAJE - Vulnerable a ataques",
                    conceptos: ["SQL Injection", "Vulnerabilidades"]
                },
                
                "GET /libros/array-mode": {
                    descripcion: "Obtiene libros con rowMode = 'array'",
                    ejemplo: `${baseUrl}/libros/array-mode`,
                    conceptos: ["Row Mode", "Arrays vs Objetos"]
                },
                
                "POST /libros": {
                    descripcion: "Crea un nuevo libro (prepared statement)",
                    ejemplo: `${baseUrl}/libros`,
                    body_ejemplo: {
                        titulo: "La ciudad y los perros",
                        anio_publicacion: 1963,
                        id_autor: 5
                    },
                    conceptos: ["Prepared Statements", "Validación de llave foránea"]
                }
            },
            
            "🔄 PROCESAMIENTO AVANZADO": {
                "GET /procesar-libros-cursor": {
                    descripcion: "Procesa libros con cursor (por lotes)",
                    ejemplo: `${baseUrl}/procesar-libros-cursor`,
                    conceptos: ["Cursores", "Batch processing", "pg-cursor"]
                },
                
                "GET /procesar-libros-cursor-stream": {
                    descripcion: "Versión streaming con Server-Sent Events",
                    ejemplo: `${baseUrl}/procesar-libros-cursor-stream`,
                    conceptos: ["Streaming", "Eventos en tiempo real"]
                }
            },
            
            "⚠️ PRUEBAS DE ERRORES": {
                "GET /error-demo/consulta-mal": {
                    descripcion: "Error: tabla no existe",
                    ejemplo: `${baseUrl}/error-demo/consulta-mal`,
                    conceptos: ["Manejo de errores", "Códigos PostgreSQL"]
                },
                
                "GET /error-demo/violacion-llave": {
                    descripcion: "Error: llave foránea inválida",
                    ejemplo: `${baseUrl}/error-demo/violacion-llave`,
                    conceptos: ["Errores de integridad", "Foreign key"]
                },
                
                "GET /error-demo/division-cero": {
                    descripcion: "Error: división por cero",
                    ejemplo: `${baseUrl}/error-demo/division-cero`,
                    conceptos: ["Errores matemáticos", "Excepciones SQL"]
                }
            }
        },
        
        // =============================================
        // EJEMPLOS PRÁCTICOS PARA PROBAR
        // =============================================
        ejemplos_para_probar: [
            {
                metodo: "GET",
                url: `${baseUrl}/autores`,
                descripcion: "Ver todos los autores"
            },
            {
                metodo: "GET",
                url: `${baseUrl}/libros/buscar?titulo=amor`,
                descripcion: "Buscar libros que contengan 'amor'"
            },
            {
                metodo: "POST",
                url: `${baseUrl}/autores`,
                headers: { "Content-Type": "application/json" },
                body: {
                    nombre: "Julio Cortázar",
                    fecha_nacimiento: "1914-08-26"
                },
                descripcion: "Crear un nuevo autor"
            },
            {
                metodo: "GET",
                url: `${baseUrl}/procesar-libros-cursor`,
                descripcion: "Ver procesamiento por lotes en acción"
            }
        ],
        
        // =============================================
        // EXPLICACIÓN DE CONCEPTOS CLAVE
        // =============================================
        conceptos_detallados: {
            pool_vs_client: {
                titulo: "Pool vs Client",
                explicacion: "El Pool mantiene múltiples conexiones reutilizables, más eficiente para APIs. Client es una conexión única, útil para transacciones largas."
            },
            sql_injection: {
                titulo: "SQL Injection",
                explicacion: "NUNCA concatenes strings en consultas SQL. Siempre usa consultas parametrizadas con placeholders ($1, $2, etc.)"
            },
            cursor: {
                titulo: "Cursores",
                explicacion: "Procesan datos en lotes para no saturar la memoria. Ideales para millones de registros."
            },
            tipos_datos: {
                titulo: "Tipos de Datos",
                explicacion: "PostgreSQL INTEGER → JavaScript number, DATE → Date object, JSONB → object/array"
            }
        },
        
        // =============================================
        // NOTAS IMPORTANTES
        // =============================================
        notas: [
            "📌 Asegúrate de crear la base de datos primero (ejecuta database.sql)",
            "📌 Configura tu contraseña en el archivo .env",
            "📌 Usa Postman o Thunder Client para probar los POST",
            "📌 Los endpoints con cursor muestran el progreso en la consola",
            "📌 No uses el endpoint inseguro en producción"
        ],
        
        mensaje: "🎉 API lista para aprender! Revisa la consola para ver los logs detallados de cada operación."
    });
});

// =============================================
// 5. ENDPOINTS BÁSICOS - QUERIES CON TEXTO PLANO
// =============================================
/**
 * ENDPOINT: GET /autores
 * DESCRIPCIÓN: Obtiene todos los autores usando texto plano
 */
app.get('/autores', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM autores ORDER BY id');
        
        console.log('📦 Autores encontrados:', result.rowCount);
        
        res.json({
            success: true,
            count: result.rowCount,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error en GET /autores:', error.message);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

/**
 * ENDPOINT: GET /libros
 * DESCRIPCIÓN: Obtiene todos los libros con JOIN a autores
 */
app.get('/libros', async (req, res) => {
    try {
        const query = `
            SELECT 
                libros.*,
                autores.nombre as autor_nombre
            FROM libros
            JOIN autores ON libros.id_autor = autores.id
            ORDER BY libros.id
        `;
        
        const result = await pool.query(query);
        
        res.json({
            success: true,
            count: result.rowCount,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error en GET /libros:', error.message);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor'
        });
    }
});

/**
 * ENDPOINT PELIGROSO: GET /libros/buscar-inseguro?titulo=...
 * DEMUESTRA: SQL Injection - SOLO PARA APRENDIZAJE
 */
app.get('/libros/buscar-inseguro', async (req, res) => {
    const { titulo } = req.query;
    /*
    '; DELETE FROM libros;--
    */
    
    try {
        // ⚠️ FORMA INCORRECTA - VULNERABLE A SQL INJECTION
        const queryText = `SELECT * FROM libros WHERE titulo ILIKE '%${titulo}%'`;
        
        console.log('⚠️ CONSULTA PELIGROSA:', queryText);
        
        const result = await pool.query(queryText);
        
        res.json({
            success: true,
            warning: '⚠️ Esta consulta es vulnerable a SQL Injection - NO USAR EN PRODUCCIÓN',
            data: result.rows
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * ENDPOINT SEGURO: GET /libros/buscar?titulo=...
 * DEMUESTRA: Consultas parametrizadas
 */
app.get('/libros/buscar', async (req, res) => {
    const { titulo } = req.query;
    
    try {
        // ✅ FORMA CORRECTA - CONSULTA PARAMETRIZADA
        const queryText = 'SELECT * FROM libros WHERE titulo ILIKE $1';
        const values = [`%${titulo}%`];

        const result = await pool.query(queryText, values);
        
        res.json({
            success: true,
            count: result.rowCount,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error en búsqueda:', error.message);
        res.status(500).json({
            success: false,
            error: 'Error en la búsqueda'
        });
    }
});

/**
 * ENDPOINT: POST /autores
 * DESCRIPCIÓN: Crea un nuevo autor
 */
app.post('/autores', async (req, res) => {
    const { nombre, fecha_nacimiento } = req.body;

    console.log(req.body);

    
    if (!nombre) {
        return res.status(400).json({
            success: false,
            error: 'El nombre del autor es obligatorio'
        });
    }
    
    try {
        const queryText = `
            INSERT INTO autores (nombre, fecha_nacimiento) 
            VALUES ($1, $2) 
            RETURNING *
        `;
        const values = [nombre, fecha_nacimiento || null];
        
        const result = await pool.query(queryText, values);
        
        res.status(201).json({
            success: true,
            message: 'Autor creado exitosamente:',
            autor: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al crear autor:', error.message);
        res.status(500).json({
            success: false,
            error: 'Error al crear el autor'
        });
    }
});

/**
 * ENDPOINT: GET /autores/:id
 * DESCRIPCIÓN: Obtiene un autor por ID
 */
app.get('/autores/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        const queryText = 'SELECT * FROM autores WHERE id = $1';
        const result = await pool.query(queryText, [id]);
        
        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                error: 'Autor no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        res.status(500).json({ success: false, error: 'Error interno' });
    }
});

/**
 * ENDPOINT: GET /autores-callback/:id
 * DESCRIPCIÓN: Mismo que el anterior pero con callback
 */
app.get('/autores-callback/:id', (req, res) => {
    const { id } = req.params;
    
    pool.query('SELECT * FROM autores WHERE id = $1', [id], (err, result) => {
        if (err) {
            console.error('❌ Error en callback:', err.message);
            return res.status(500).json({
                success: false,
                error: 'Error en la consulta'
            });
        }
        
        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                error: 'Autor no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: result.rows[0],
            note: 'Consulta realizada con callback (estilo antiguo)'
        });
    });
});

/**
 * ENDPOINT: POST /libros
 * DESCRIPCIÓN: Crea un nuevo libro (prepared statement)
 */
app.post('/libros', async (req, res) => {
    const { titulo, anio_publicacion, id_autor } = req.body;
    
    if (!titulo || !id_autor) {
        return res.status(400).json({
            success: false,
            error: 'Título e ID de autor son obligatorios'
        });
    }
    
    try {
        const prepareQuery = {
            name: 'insertar-libro',
            text: 'INSERT INTO libros(titulo, anio_publicacion, id_autor) VALUES($1, $2, $3) RETURNING *',
            values: [titulo, anio_publicacion || null, id_autor]
        };
        
        const result = await pool.query(prepareQuery);
        
        res.status(201).json({
            success: true,
            message: 'Libro creado exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al crear libro:', error.message);
        res.status(500).json({
            success: false,
            error: 'Error al crear el libro'
        });
    }
});

/**
 * ENDPOINT: GET /libros/array-mode
 * DESCRIPCIÓN: Obtiene libros con rowMode = 'array'
 */
app.get('/libros/array-mode', async (req, res) => {
    try {
        const queryConfig = {
            text: 'SELECT id, titulo, anio_publicacion FROM libros LIMIT 5',
            rowMode: 'array'
        };
        
        const result = await pool.query(queryConfig);

        console.log('📦 Resultados en modo array:', result.rows);
        console.table(result.rows);

        
        const formattedRows = result.rows.map(row => ({
            id: row[0],
            titulo: row[1],
            anio_publicacion: row[2]
        }));
        
        res.json({
            success: true,
            note: 'Las filas se obtuvieron como arrays y se transformaron',
            rawData: result.rows,
            formattedData: formattedRows
        });
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * ENDPOINT: GET /error-demo/:tipo
 * DESCRIPCIÓN: Demuestra diferentes tipos de errores
 */
app.get('/error-demo/:tipo', async (req, res) => {
    const { tipo } = req.params;
    
    try {
        let result;
        
        switch (tipo) {
            case 'consulta-mal':
                result = await pool.query('SELECT * FROM tabla_no_existe');
                break;
            case 'violacion-llave':
                result = await pool.query(
                    'INSERT INTO libros (titulo, id_autor) VALUES ($1, $2)',
                    ['Libro sin autor', 9999]
                );
                break;
            case 'division-cero':
                result = await pool.query('SELECT 1/0');
                break;
            default:
                result = await pool.query('SELECT * FROM autores');
        }
        
        res.json({ success: true, data: result.rows });
        
    } catch (error) {
        let statusCode = 500;
        let errorMessage = 'Error interno del servidor';
        
        switch (error.code) {
            case '42P01': // undefined_table
                statusCode = 404;
                errorMessage = 'La tabla no existe';
                break;
            case '23503': // foreign_key_violation
                statusCode = 400;
                errorMessage = 'El autor especificado no existe';
                break;
            case '22012': // division_by_zero
                statusCode = 400;
                errorMessage = 'Operación matemática inválida';
                break;
            default:
                errorMessage = error.message;
        }
        
        res.status(statusCode).json({
            success: false,
            error: errorMessage,
            code: error.code,
            tipo_error: tipo
        });
    }
});

/**
 * ENDPOINT: GET /procesar-libros-cursor
 * DESCRIPCIÓN: Procesa libros usando cursor (por lotes)
 */
app.get('/procesar-libros-cursor', async (req, res) => {
    const BATCH_SIZE = 3;
    const client = await pool.connect();
    
    try {
        console.log('🔄 Iniciando procesamiento con cursor...');
        
        const cursor = client.query(new Cursor('SELECT id, titulo, anio_publicacion FROM libros ORDER BY id'));
        
        let totalProcesados = 0;
        let lotesProcesados = 0;
        const resultados = [];
        
        const readBatch = () => {
            return new Promise((resolve, reject) => {
                cursor.read(BATCH_SIZE, (err, rows) => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    
                    if (rows.length === 0) {
                        cursor.close((closeErr) => {
                            if (closeErr) {
                                console.error('Error cerrando cursor:', closeErr);
                            }
                            resolve(null);
                        });
                        return;
                    }
                    
                    lotesProcesados++;
                    totalProcesados += rows.length;
                    
                    console.log(`\n📦 Lote ${lotesProcesados} (${rows.length} libros):`);
                    
                    rows.forEach((row, index) => {
                        console.log(`   ${index + 1}. ${row.titulo} (${row.anio_publicacion || 'Año desconocido'})`);
                        
                        const epoca = row.anio_publicacion < 1900 ? 'Clásico' : 'Moderno';
                        resultados.push({
                            id: row.id,
                            titulo: row.titulo,
                            epoca: epoca
                        });
                    });
                    
                    resolve(rows);
                });
            });
        };
        
        let continuar = true;
        while (continuar) {
            const batch = await readBatch();
            if (batch === null) {
                continuar = false;
            }
        }
        
        const clasicos = resultados.filter(r => r.epoca === 'Clásico').length;
        const modernos = resultados.filter(r => r.epoca === 'Moderno').length;
        
        console.log('\n📊 RESUMEN:');
        console.log(`   Total: ${totalProcesados} libros`);
        console.log(`   Clásicos: ${clasicos}`);
        console.log(`   Modernos: ${modernos}`);
        
        res.json({
            success: true,
            message: 'Procesamiento con cursor completado',
            estadisticas: {
                totalProcesados,
                lotesProcesados,
                tamañoLote: BATCH_SIZE,
                clasicos,
                modernos
            },
            resultados: resultados.slice(0, 10)
        });
        
    } catch (error) {
        console.error('❌ Error en procesamiento con cursor:', error);
        res.status(500).json({
            success: false,
            error: 'Error durante el procesamiento',
            details: error.message
        });
    } finally {
        client.release();
        console.log('🔄 Cliente liberado al pool');
    }
});

/**
 * ENDPOINT: GET /procesar-libros-cursor-stream
 * DESCRIPCIÓN: Versión con streaming para respuestas en tiempo real
 */
app.get('/procesar-libros-cursor-stream', async (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
    });
    
    const BATCH_SIZE = 2;
    const client = await pool.connect();
    
    try {
        const cursor = client.query(new Cursor('SELECT id, titulo FROM libros ORDER BY id'));
        
        const sendProgress = (data) => {
            res.write(`data: ${JSON.stringify(data)}\n\n`);
        };
        
        sendProgress({ type: 'start', message: 'Iniciando procesamiento...' });
        
        let batchNumber = 0;
        
        const processBatch = () => {
            cursor.read(BATCH_SIZE, (err, rows) => {
                if (err) {
                    sendProgress({ type: 'error', message: err.message });
                    res.end();
                    return;
                }
                
                if (rows.length === 0) {
                    sendProgress({ type: 'end', message: 'Procesamiento completado' });
                    cursor.close();
                    client.release();
                    res.end();
                    return;
                }
                
                batchNumber++;
                
                rows.forEach(row => {
                    console.log(`Procesando: ${row.titulo}`);
                });
                
                sendProgress({
                    type: 'batch',
                    batchNumber,
                    count: rows.length,
                    data: rows
                });
                
                processBatch();
            });
        };
        
        processBatch();
        
    } catch (error) {
        console.error('Error:', error);
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
        res.end();
        client.release();
    }
});

// =============================================
// 6. INICIAR EL SERVIDOR
// =============================================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 SERVIDOR INICIADO CORRECTAMENTE');
    console.log('='.repeat(60));
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`📚 API Biblioteca funcionando`);
    console.log('='.repeat(60));
    console.log('\n📋 ENDPOINTS DISPONIBLES:');
    console.log('   GET  /                            - Documentación');
    console.log('   GET  /autores                     - Todos los autores');
    console.log('   GET  /libros                       - Todos los libros');
    console.log('   GET  /libros/buscar?titulo=...     - Buscar libros');
    console.log('   POST /autores                      - Crear autor');
    console.log('   POST /libros                       - Crear libro');
    console.log('   GET  /procesar-libros-cursor       - Procesar con cursor');
    console.log('   GET  /procesar-libros-cursor-stream - Procesar con streaming');
    console.log('='.repeat(60) + '\n');
});
