const express = require('express');
const router = express.Router();

const db = require('../config/database');

router.post('/', (req, res) => {
    const { nama, nim } = req.body;

    const sql = 'INSERT INTO mahasiswa (nama, nim) VALUES (?, ?)';

    db.query(sql, [nama, nim], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        res.status(201).json({
            message: 'Mahasiswa berhasil ditambahkan',
            id: result.insertId
        });
    });
});


router.get('/', (req, res) => {
    const sql = 'SELECT * FROM mahasiswa';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        res.json(results);
    });
});


router.put('/:id', (req, res) => {
    const { nama, nim } = req.body;
    const { id } = req.params;

    const sql = `
        UPDATE mahasiswa
        SET nama = ?, nim = ?
        WHERE id = ?
    `;

    db.query(sql, [nama, nim, id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Mahasiswa tidak ditemukan'
            });
        }

        res.json({
            message: 'Mahasiswa berhasil diupdate'
        });
    });
});


router.delete('/:id', (req, res) => {
    const { id } = req.params;

    const sql = 'DELETE FROM mahasiswa WHERE id = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Mahasiswa tidak ditemukan'
            });
        }

        res.json({
            message: 'Mahasiswa berhasil dihapus'
        });
    });
});


module.exports = router;
