const express = require('express');
const multer = require('multer');
const cors = require('cors');

const db = require('./db');
const s3 = require('./s3');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const port = process.env.PORT || 3000;

function renderHomePage() {
	return `<!doctype html>
<html lang="id">
<head>
	<meta charset="UTF-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<meta name="theme-color" content="#233256" />
	<title>CleanCity | Jadwal Pengangkutan Sampah</title>
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
	<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
	<style>
		:root {
			--bg: #07111f;
			--bg-soft: rgba(15, 23, 42, 0.8);
			--panel: rgba(9, 16, 30, 0.76);
			--panel-strong: rgba(15, 23, 42, 0.94);
			--line: rgba(148, 163, 184, 0.18);
			--text: #e2e8f0;
			--muted: #94a3b8;
			--brand: #22c55e;
			--brand-2: #14b8a6;
			--accent: #f59e0b;
			--danger: #ef4444;
			--shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
		}

		* {
			box-sizing: border-box;
		}

		body {
			margin: 0;
			font-family: 'Manrope', sans-serif;
			background:
				radial-gradient(circle at top left, rgba(34, 197, 94, 0.18), transparent 24%),
				radial-gradient(circle at top right, rgba(20, 184, 166, 0.16), transparent 22%),
				linear-gradient(135deg, #030712 0%, #0b1220 45%, #07111f 100%);
			color: var(--text);
			min-height: 100vh;
		}

		body::before {
			content: '';
			position: fixed;
			inset: 0;
			pointer-events: none;
			background-image: linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
			background-size: 48px 48px;
			mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 92%);
		}

		.container {
			position: relative;
			width: min(1180px, calc(100% - 32px));
			margin: 0 auto;
			padding: 28px 0 48px;
		}

		.hero {
			display: grid;
			grid-template-columns: 1.15fr 0.85fr;
			gap: 24px;
			align-items: stretch;
			margin-top: 8px;
		}

		.badge {
			display: inline-flex;
			align-items: center;
			gap: 10px;
			padding: 10px 14px;
			border: 1px solid var(--line);
			border-radius: 999px;
			background: rgba(255, 255, 255, 0.04);
			backdrop-filter: blur(16px);
			color: var(--muted);
			font-size: 14px;
			font-weight: 700;
		}

		.badge-dot {
			width: 10px;
			height: 10px;
			border-radius: 50%;
			background: linear-gradient(135deg, var(--brand), var(--brand-2));
			box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.14);
		}

		h1 {
			margin: 18px 0 12px;
			font-size: clamp(2.5rem, 6vw, 5.5rem);
			line-height: 0.96;
			letter-spacing: -0.06em;
			max-width: 11ch;
		}

		.hero-copy {
			max-width: 62ch;
			color: #cbd5e1;
			font-size: 16px;
			line-height: 1.7;
		}

		.hero-actions {
			display: flex;
			flex-wrap: wrap;
			gap: 12px;
			margin-top: 24px;
		}

		.button {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			gap: 10px;
			padding: 14px 18px;
			border-radius: 14px;
			border: 1px solid transparent;
			font-weight: 800;
			font-size: 14px;
			text-decoration: none;
			cursor: pointer;
			transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
		}

		.button:hover {
			transform: translateY(-1px);
		}

		.button.primary {
			background: linear-gradient(135deg, var(--brand), var(--brand-2));
			color: #04110a;
			box-shadow: 0 20px 40px rgba(20, 184, 166, 0.24);
		}

		.button.secondary {
			background: rgba(255, 255, 255, 0.03);
			border-color: var(--line);
			color: var(--text);
		}

		.stats-grid {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 16px;
		}

		.stat-card,
		.panel {
			background: var(--panel);
			border: 1px solid var(--line);
			border-radius: 22px;
			backdrop-filter: blur(18px);
			box-shadow: var(--shadow);
		}

		.stat-card {
			padding: 18px;
			position: relative;
			overflow: hidden;
			min-height: 150px;
		}

		.stat-card::after {
			content: '';
			position: absolute;
			right: -24px;
			top: -24px;
			width: 96px;
			height: 96px;
			border-radius: 50%;
			background: radial-gradient(circle, rgba(34, 197, 94, 0.32), transparent 68%);
		}

		.stat-label {
			color: var(--muted);
			font-size: 13px;
			font-weight: 700;
			text-transform: uppercase;
			letter-spacing: 0.12em;
		}

		.stat-value {
			margin-top: 12px;
			font-size: clamp(2rem, 4vw, 3rem);
			font-weight: 800;
			letter-spacing: -0.05em;
		}

		.stat-note {
			margin-top: 10px;
			color: var(--muted);
			font-size: 14px;
			line-height: 1.6;
		}

		.section {
			margin-top: 24px;
			display: grid;
			grid-template-columns: 1fr 1.1fr;
			gap: 24px;
		}

		.panel {
			padding: 22px;
		}

		.panel h2 {
			margin: 0 0 8px;
			font-size: 22px;
			letter-spacing: -0.03em;
		}

		.panel p.subtitle {
			margin: 0 0 18px;
			color: var(--muted);
			line-height: 1.6;
		}

		.form-grid {
			display: grid;
			gap: 12px;
		}

		.input,
		textarea,
		select {
			width: 100%;
			border: 1px solid var(--line);
			background: rgba(2, 6, 23, 0.6);
			color: var(--text);
			border-radius: 14px;
			padding: 14px 15px;
			font: inherit;
			outline: none;
			transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
		}

		.input:focus,
		textarea:focus,
		select:focus {
			border-color: rgba(34, 197, 94, 0.6);
			box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.12);
		}

		textarea {
			min-height: 110px;
			resize: vertical;
		}

		.inline-grid {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 12px;
		}

		.toolbar {
			display: flex;
			gap: 12px;
			flex-wrap: wrap;
			margin: 18px 0 14px;
		}

		.helper {
			color: var(--muted);
			font-size: 13px;
		}

		.table-wrap {
			overflow: auto;
			border-radius: 18px;
			border: 1px solid var(--line);
		}

		table {
			width: 100%;
			border-collapse: collapse;
			min-width: 640px;
			background: rgba(2, 6, 23, 0.42);
		}

		th, td {
			padding: 14px 16px;
			text-align: left;
			border-bottom: 1px solid rgba(148, 163, 184, 0.12);
		}

		th {
			font-size: 12px;
			text-transform: uppercase;
			letter-spacing: 0.12em;
			color: var(--muted);
			background: rgba(255, 255, 255, 0.02);
		}

		tr:hover td {
			background: rgba(255, 255, 255, 0.02);
		}

		.kpi-list {
			display: grid;
			gap: 10px;
			margin-top: 10px;
		}

		.kpi-item {
			display: flex;
			justify-content: space-between;
			gap: 16px;
			padding: 12px 14px;
			border-radius: 14px;
			background: rgba(255, 255, 255, 0.03);
			border: 1px solid rgba(148, 163, 184, 0.12);
		}

		.tag {
			display: inline-flex;
			align-items: center;
			padding: 6px 10px;
			border-radius: 999px;
			font-size: 12px;
			font-weight: 800;
			letter-spacing: 0.04em;
			text-transform: uppercase;
		}

		.tag.green { background: rgba(34, 197, 94, 0.16); color: #86efac; }
		.tag.amber { background: rgba(245, 158, 11, 0.16); color: #fcd34d; }
		.tag.cyan { background: rgba(20, 184, 166, 0.16); color: #5eead4; }

		.notice {
			margin-top: 14px;
			padding: 12px 14px;
			border-radius: 14px;
			border: 1px solid rgba(148, 163, 184, 0.18);
			color: var(--muted);
			background: rgba(255, 255, 255, 0.03);
		}

		.footer {
			margin-top: 24px;
			padding: 16px 4px 0;
			color: var(--muted);
			font-size: 13px;
		}

		.fade-in {
			animation: fadeIn 0.7s ease both;
		}

		@keyframes fadeIn {
			from {
				opacity: 0;
				transform: translateY(10px);
			}
			to {
				opacity: 1;
				transform: translateY(0);
			}
		}

		@media (max-width: 960px) {
			.hero,
			.section {
				grid-template-columns: 1fr;
			}
		}

		@media (max-width: 640px) {
			.container {
				width: min(100% - 20px, 1180px);
				padding-top: 16px;
			}

			h1 {
				max-width: none;
			}

			.stats-grid,
			.inline-grid {
				grid-template-columns: 1fr;
			}

			.panel,
			.stat-card {
				border-radius: 18px;
			}
		}
	</style>
</head>
<body>
	<main class="container">
		<section class="hero fade-in">
			<div>
				<div class="badge"><span class="badge-dot"></span> CleanCity Dashboard</div>
				<h1>Jadwal pengangkutan sampah yang rapi, cepat, dan mudah dipantau.</h1>
				<p class="hero-copy">
					Aplikasi ini membantu masyarakat dan admin pemerintah mengelola jadwal pengangkutan sampah, memfilter data per wilayah, melihat ringkasan operasional, dan mengunggah bukti laporan ke S3.
				</p>
				<div class="hero-actions">
					<a class="button primary" href="#jadwal-form">Tambah Jadwal</a>
					<a class="button secondary" href="#upload-section">Upload Bukti</a>
				</div>
			</div>
			<div class="stats-grid">
				<div class="stat-card">
					<div class="stat-label">Status Sistem</div>
					<div class="stat-value">Aktif</div>
					<div class="stat-note">Backend Express terhubung dengan API CRUD, upload file, dan endpoint ringkasan data.</div>
				</div>
				<div class="stat-card">
					<div class="stat-label">Kanal Data</div>
					<div class="stat-value">RDS + S3</div>
					<div class="stat-note">Data jadwal disimpan di MySQL RDS, file laporan disimpan di Amazon S3.</div>
				</div>
			</div>
		</section>

		<section class="section fade-in">
			<div class="panel" id="jadwal-form">
				<h2>Buat Jadwal Baru</h2>
				<p class="subtitle">Isi data jadwal pengangkutan sampah. Form ini langsung mengirim data ke database RDS.</p>
				<form id="createForm" class="form-grid">
					<div class="inline-grid">
						<input class="input" name="wilayah" placeholder="Wilayah, contoh: Sukarami" required />
						<input class="input" type="date" name="tanggal" required />
					</div>
					<div class="inline-grid">
						<input class="input" type="time" name="jam" required />
						<select class="input" name="prioritas">
							<option value="normal">Prioritas Normal</option>
							<option value="tinggi">Prioritas Tinggi</option>
							<option value="khusus">Prioritas Khusus</option>
						</select>
					</div>
					<textarea name="keterangan" placeholder="Keterangan tambahan, misalnya rute, catatan armada, atau titik kumpul."></textarea>
					<button class="button primary" type="submit">Simpan Jadwal</button>
					<div class="notice" id="createMessage">Siap menyimpan data ke server.</div>
				</form>
			</div>

			<div class="panel">
				<h2>Kelola Data</h2>
				<p class="subtitle">Cari jadwal berdasarkan wilayah atau tanggal, lalu lihat ringkasan dan daftar terbaru.</p>
				<div class="toolbar">
					<input class="input" id="filterWilayah" placeholder="Filter wilayah" />
					<input class="input" id="filterTanggal" type="date" />
					<button class="button secondary" id="refreshBtn" type="button">Muat Ulang</button>
				</div>
				<div class="table-wrap">
					<table>
						<thead>
							<tr>
								<th>Wilayah</th>
								<th>Tanggal</th>
								<th>Jam</th>
								<th>Keterangan</th>
							</tr>
						</thead>
						<tbody id="jadwalTable">
							<tr><td colspan="4">Memuat data...</td></tr>
						</tbody>
					</table>
				</div>
				<div class="notice" id="tableMessage">Gunakan filter untuk melihat jadwal tertentu.</div>
			</div>
		</section>

		<section class="section fade-in">
			<div class="panel">
				<h2>Ringkasan Operasional</h2>
				<p class="subtitle">Satu layar untuk melihat beban jadwal dan distribusi wilayah.</p>
				<div class="kpi-list" id="summaryList">
					<div class="kpi-item"><span>Total jadwal</span><strong>Memuat...</strong></div>
				</div>
			</div>

			<div class="panel" id="upload-section">
				<h2>Upload Bukti Laporan</h2>
				<p class="subtitle">Upload foto laporan atau dokumen ke S3, lalu dapatkan link akses file.</p>
				<form id="uploadForm" class="form-grid">
					<input class="input" type="file" name="file" accept="image/*,.pdf,.doc,.docx" required />
					<button class="button primary" type="submit">Upload ke S3</button>
					<div class="notice" id="uploadMessage">File yang diunggah akan dibuatkan signed URL selama 1 jam.</div>
				</form>
				<div class="notice" id="fileLinkBox" style="display:none;"></div>
			</div>
		</section>

		<div class="footer">CleanCity dibuat untuk kebutuhan masyarakat dan admin pemerintah. Data jadwal tersimpan di RDS, file laporan di S3, dan aplikasi siap dijalankan di EC2 lewat Docker + GitHub Actions.</div>
	</main>

	<script>
		const jadwalTable = document.getElementById('jadwalTable');
		const summaryList = document.getElementById('summaryList');
		const createForm = document.getElementById('createForm');
		const uploadForm = document.getElementById('uploadForm');
		const createMessage = document.getElementById('createMessage');
		const uploadMessage = document.getElementById('uploadMessage');
		const tableMessage = document.getElementById('tableMessage');
		const fileLinkBox = document.getElementById('fileLinkBox');
		const filterWilayah = document.getElementById('filterWilayah');
		const filterTanggal = document.getElementById('filterTanggal');
		const refreshBtn = document.getElementById('refreshBtn');

		function escapeHtml(value) {
			return String(value ?? '')
				.replaceAll('&', '&amp;')
				.replaceAll('<', '&lt;')
				.replaceAll('>', '&gt;')
				.replaceAll('"', '&quot;')
				.replaceAll("'", '&#39;');
		}

		async function loadSummary() {
			try {
				const response = await fetch('/jadwal/ringkasan');
				const data = await response.json();
				const byWilayah = Array.isArray(data.byWilayah) ? data.byWilayah : [];

				const tags = ['green', 'cyan', 'amber'];
				let summaryMarkup = '<div class="kpi-item"><span>Total jadwal</span><strong>' + escapeHtml(data.totalJadwal ?? 0) + '</strong></div>';

				byWilayah.slice(0, 5).forEach((item, index) => {
					summaryMarkup += '<div class="kpi-item"><span><span class="tag ' + tags[index % tags.length] + '">' + escapeHtml(item.wilayah) + '</span></span><strong>' + escapeHtml(item.total) + '</strong></div>';
				});

				summaryList.innerHTML = summaryMarkup;
			} catch (error) {
				summaryList.innerHTML = '<div class="kpi-item"><span>Ringkasan gagal dimuat</span><strong>' + escapeHtml(error.message) + '</strong></div>';
			}
		}

		async function loadSchedules() {
			const params = new URLSearchParams();
			if (filterWilayah.value.trim()) params.set('wilayah', filterWilayah.value.trim());
			if (filterTanggal.value) params.set('tanggal', filterTanggal.value);

			tableMessage.textContent = 'Memuat jadwal terbaru...';

			try {
				const response = await fetch('/jadwal' + (params.toString() ? '?' + params.toString() : ''));
				const data = await response.json();
				const rows = Array.isArray(data) ? data : [];

				if (!rows.length) {
					jadwalTable.innerHTML = '<tr><td colspan="4">Belum ada data jadwal untuk filter ini.</td></tr>';
					tableMessage.textContent = 'Tidak ada data yang cocok.';
					return;
				}

				jadwalTable.innerHTML = rows.map((item) => {
					return '<tr>' +
						'<td>' + escapeHtml(item.wilayah) + '</td>' +
						'<td>' + escapeHtml(item.tanggal) + '</td>' +
						'<td>' + escapeHtml(item.jam) + '</td>' +
						'<td>' + escapeHtml(item.keterangan || '-') + '</td>' +
					'</tr>';
				}).join('');
				tableMessage.textContent = rows.length + ' jadwal ditampilkan.';
			} catch (error) {
				jadwalTable.innerHTML = '<tr><td colspan="4">Gagal memuat data: ' + escapeHtml(error.message) + '</td></tr>';
				tableMessage.textContent = 'Pastikan backend dan database aktif.';
			}
		}

		createForm.addEventListener('submit', async (event) => {
			event.preventDefault();
			const formData = new FormData(createForm);
			const payload = {
				wilayah: formData.get('wilayah'),
				tanggal: formData.get('tanggal'),
				jam: formData.get('jam'),
				keterangan: formData.get('keterangan')
			};

			createMessage.textContent = 'Menyimpan data...';

			try {
				const response = await fetch('/jadwal', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(payload)
				});

				const result = await response.json();
				if (!response.ok) throw new Error(result.error || 'Gagal menyimpan jadwal');

				createMessage.textContent = 'Jadwal berhasil ditambahkan.';
				createForm.reset();
				await loadSummary();
				await loadSchedules();
			} catch (error) {
				createMessage.textContent = error.message;
			}
		});

		uploadForm.addEventListener('submit', async (event) => {
			event.preventDefault();
			const formData = new FormData(uploadForm);
			uploadMessage.textContent = 'Mengunggah file ke S3...';
			fileLinkBox.style.display = 'none';

			try {
				const response = await fetch('/upload', {
					method: 'POST',
					body: formData
				});

				const result = await response.json();
				if (!response.ok) throw new Error(result.error || 'Gagal upload file');

				uploadMessage.textContent = 'Upload berhasil. File siap diakses.';
				fileLinkBox.style.display = 'block';
				fileLinkBox.innerHTML = 'Nama file: <strong>' + escapeHtml(result.Key || result.key || 'file') + '</strong><br><a class="button secondary" style="margin-top:10px;" href="' + escapeHtml(result.accessUrl) + '" target="_blank" rel="noreferrer">Buka file</a>';
				uploadForm.reset();
			} catch (error) {
				uploadMessage.textContent = error.message;
			}
		});

		refreshBtn.addEventListener('click', async () => {
			await loadSchedules();
			await loadSummary();
		});

		filterWilayah.addEventListener('input', () => {
			window.clearTimeout(window.__cleanCityFilterTimer);
			window.__cleanCityFilterTimer = window.setTimeout(loadSchedules, 250);
		});

		filterTanggal.addEventListener('change', loadSchedules);

		loadSummary();
		loadSchedules();
	</script>
</body>
</html>`;
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
	res.type('html').send(renderHomePage());
});

app.get('/health', (req, res) => {
	res.json({ status: 'ok', service: 'clean-city' });
});

app.post('/jadwal', (req, res) => {
	const { wilayah, tanggal, jam, keterangan } = req.body;

	if (!wilayah || !tanggal || !jam) {
		return res.status(400).json({ error: 'wilayah, tanggal, and jam are required' });
	}

	db.query(
		'INSERT INTO jadwal_sampah (wilayah, tanggal, jam, keterangan) VALUES (?, ?, ?, ?)',
		[wilayah, tanggal, jam, keterangan],
		(err, result) => {
			if (err) {
				return res.status(500).json({ error: err.message });
			}

			res.status(201).json({
				message: 'Jadwal berhasil ditambahkan',
				id: result.insertId
			});
		}
	);
});

app.get('/jadwal', (req, res) => {
	const { wilayah, tanggal } = req.query;
	const conditions = [];
	const values = [];

	if (wilayah) {
		conditions.push('wilayah = ?');
		values.push(wilayah);
	}

	if (tanggal) {
		conditions.push('tanggal = ?');
		values.push(tanggal);
	}

	const whereClause = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';

	db.query(`SELECT * FROM jadwal_sampah${whereClause} ORDER BY tanggal ASC, jam ASC`, values, (err, result) => {
		if (err) {
			return res.status(500).json({ error: err.message });
		}

		res.json(result);
	});
});

app.get('/jadwal/ringkasan', (req, res) => {
	db.query('SELECT COUNT(*) AS totalJadwal FROM jadwal_sampah', (err, totalResult) => {
		if (err) {
			return res.status(500).json({ error: err.message });
		}

		db.query(
			'SELECT wilayah, COUNT(*) AS total FROM jadwal_sampah GROUP BY wilayah ORDER BY total DESC',
			(ringkasanErr, wilayahResult) => {
				if (ringkasanErr) {
					return res.status(500).json({ error: ringkasanErr.message });
				}

				res.json({
					totalJadwal: totalResult[0].totalJadwal,
					byWilayah: wilayahResult
				});
			}
		);
	});
});

app.put('/jadwal/:id', (req, res) => {
	const { wilayah, tanggal, jam, keterangan } = req.body;

	db.query(
		'UPDATE jadwal_sampah SET wilayah = ?, tanggal = ?, jam = ?, keterangan = ? WHERE id = ?',
		[wilayah, tanggal, jam, keterangan, req.params.id],
		(err, result) => {
			if (err) {
				return res.status(500).json({ error: err.message });
			}

			res.json({
				message: 'Updated',
				affectedRows: result.affectedRows
			});
		}
	);
});

app.delete('/jadwal/:id', (req, res) => {
	db.query('DELETE FROM jadwal_sampah WHERE id = ?', [req.params.id], (err, result) => {
		if (err) {
			return res.status(500).json({ error: err.message });
		}

		res.json({
			message: 'Deleted',
			affectedRows: result.affectedRows
		});
	});
});

app.post('/upload', upload.single('file'), async (req, res) => {
	if (!req.file) {
		return res.status(400).json({ error: 'File is required' });
	}

	try {
		const bucket = process.env.AWS_S3_BUCKET;

		const params = {
			Bucket: bucket,
			Key: req.file.originalname,
			Body: req.file.buffer,
			ContentType: req.file.mimetype
		};

		const data = await s3.upload(params).promise();
		const accessUrl = await s3.getSignedUrlPromise('getObject', {
			Bucket: bucket,
			Key: req.file.originalname,
			Expires: 3600
		});

		res.json({
			...data,
			accessUrl
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

app.get('/files/:key/url', async (req, res) => {
	try {
		const bucket = process.env.AWS_S3_BUCKET;
		const accessUrl = await s3.getSignedUrlPromise('getObject', {
			Bucket: bucket,
			Key: req.params.key,
			Expires: 3600
		});

		res.json({ accessUrl });
	} catch (error) {
		res.status(500).json({ error: error.message });
	}

});

app.use((req, res) => {
	res.status(404).json({ error: 'Route not found' });
});

app.listen(port, () => {
	console.log(`Server running on port ${port}`);
});

module.exports = app;
