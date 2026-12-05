const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.post('/', (req, res) => {
    const { nama, kode, namaDosen, imageUrl } = req.body;

    const sql = `
        INSERT INTO matakuliah (nama, kode, namaDosen, imageUrl)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [nama, kode, namaDosen, imageUrl], (err, result) => {
        if (err) return res.status(500).json({ message: err.message });

        res.status(201).json({
            message: 'MataKuliah berhasil ditambahkan',
            id: result.insertId
        });
    });
});


router.get('/', (req, res) => {
    const sql = `
        SELECT
            m.id,
            m.nama,
            m.kode,
            m.namaDosen,
            m.imageUrl,
            s.id AS mahasiswa_id,
            s.nama AS mahasiswa_nama,
            s.nim
        FROM matakuliah m
        LEFT JOIN (
            SELECT DISTINCT matakuliah_id, mahasiswa_id
            FROM kelas
        ) k ON m.id = k.matakuliah_id
        LEFT JOIN mahasiswa s ON k.mahasiswa_id = s.id
        ORDER BY m.id
    `;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ message: err.message });

        const matakuliah = {};

        results.forEach((row) => {
            if (!matakuliah[row.id]) {
                matakuliah[row.id] = {
                    id: row.id,
                    nama: row.nama,
                    kode: row.kode,
                    namaDosen: row.namaDosen,
                    imageUrl: row.imageUrl,
                    mahasiswa: []
                };
            }

            if (row.mahasiswa_id !== null) {
                matakuliah[row.id].mahasiswa.push({
                    id: row.mahasiswa_id,
                    nama: row.mahasiswa_nama,
                    nim: row.nim
                });
            }
        });

        res.json(Object.values(matakuliah));
    });
});


router.get('/:id/jadwal', (req, res) => {
    const { id } = req.params;

    const sql = `
        SELECT
            kelas.id,
            matakuliah_id,
            mahasiswa_id,
            mahasiswa.nama AS namaMahasiswa,
            tanggalKelas,
            jamKelas
        FROM kelas
        JOIN mahasiswa ON kelas.mahasiswa_id = mahasiswa.id
        WHERE matakuliah_id = ?
    `;

    db.query(sql, [id], (err, results) => {
        if (err) return res.status(500).json({ message: err.message });

        res.json(results);
    });
});


router.put('/:id', (req, res) => {
    const { nama, kode, namaDosen, imageUrl } = req.body;
    const { id } = req.params;

    const sql = `
        UPDATE matakuliah
        SET nama = ?, kode = ?, namaDosen = ?, imageUrl = ?
        WHERE id = ?
    `;

    db.query(sql, [nama, kode, namaDosen, imageUrl, id], (err, result) => {
        if (err) return res.status(500).json({ message: err.message });

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'MataKuliah tidak ditemukan' });
        }

        res.json({ message: 'MataKuliah berhasil diupdate' });
    });
});


router.delete('/:id', (req, res) => {
    const { id } = req.params;

    const sql = 'DELETE FROM matakuliah WHERE id = ?';

    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json({ message: err.message });

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'MataKuliah tidak ditemukan' });
        }

        res.json({ message: 'MataKuliah berhasil dihapus' });
    });
});


router.post('/:id/mahasiswa', (req, res) => {
    const { id } = req.params;
    const { mahasiswa_id, tanggalKelas, jamKelas } = req.body;

    const sql = `
        INSERT INTO kelas (matakuliah_id, mahasiswa_id, tanggalKelas, jamKelas)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [id, mahasiswa_id, tanggalKelas, jamKelas], (err, result) => {
        if (err) return res.status(500).json({ message: err.message });

        res.status(201).json({
            message: 'Mahasiswa berhasil ditambahkan ke MataKuliah',
            id: result.insertId
        });
    });
});


module.exports = router;
