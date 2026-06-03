import express from "express";
import { body, validationResult } from "express-validator"
import mysql from "mysql2/promise"

//uso de express
const app = express(); 
app.use(express.json());

//conexion a sql

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'callejas799',
    database: 'practica'
})

//resolucion del problema 1

app.post('/categorias',[
        body('nombre').trim()
        .notEmpty().withMessage('El nombre es obligatorio')
        .isLength({min : 3}).withMessage('El nombre tiene que ser mas largo'),
        body('descripcion').trim()
        .notEmpty().withMessage('La descripcion es obligatoria')
        .isLength({min : 10}).withMessage('Debe tener mas de 10 caracteres')
    ],
    async (req,res) => {
        const resError = validationResult(req)
        if (!resError.isEmpty()) {
            return res.send({mensaje : resError.mapped()})
        }
        const {nombre,descripcion} = req.body;
        const [resultado] = await pool.query('INSERT INTO categorias(nombre,descripcion) values(?,?)',[nombre,descripcion]);
        res.send(resultado);
    }
)
//resolucion del problema 2

app.get('/categorias', async (req, res) => {
    const [resultado] = await pool.query('SELECT * FROM categorias');
    res.send(resultado);
});

//resolucion del problema 3

app.get('/categorias/:id', async(req,res) => {
    const id = req.params.id;
    const [resultado] = await pool.query('SELECT DISTINCT xc.id,xc.nombre,xc.descripcion, xp.id AS idProducto,xp.nombre AS nombreProducto,xp.precio,xp.idcategoria FROM categorias xc JOIN productos xp ON xp.idcategoria = xc.id WHERE xc.id = ? ', [id])
    res.send(resultado)
})

//resolucin del problema 4

app.patch('/categorias/:id', async(req,res) => {
    const id = req.params.id;
    const {nombre,descripcion} = req.body;
    const [resultado] = await pool.query('UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?', [nombre,descripcion,id])
    res.send(resultado)
})

//resolucion del problema 5

app.delete('/categorias/:id', async(req,res) => {
    const id = req.params.id;
    await pool.query('DELETE FROM productos WHERE idcategoria = ? ',[id])
    await pool.query('DELETE FROM categorias WHERE id = ?',[id])
    res.send({mensaje:"Categoria y Productos eliminados exitosamente"})
})

const puerto = 3001;
app.listen(puerto,
() => { console.log(`Servidor en http://localhost:${puerto}`);
});