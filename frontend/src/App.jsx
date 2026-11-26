import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api/siswa';

function App() {
  const [siswaList, setSiswaList] = useState([]);
  const [formData, setFormData] = useState({
    kode_siswa: '',
    nama_siswa: '',
    alamat_siswa: '',
    tgl_siswa: '',
    jurusan_siswa: ''
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  // READ: Ambil semua data siswa
  const fetchSiswa = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_URL);
      setSiswaList(response.data);
    } catch (error) {
      console.error('Gagal mengambil data siswa:', error);
      alert('Gagal mengambil data dari server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSiswa();
  }, []);

  // Handle perubahan input form
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'kode_siswa') {
      // Hanya izinkan angka 0-9 dan maksimal 8 digit
      const onlyNumbers = value.replace(/[^0-9]/g, '').slice(0, 8);
      setFormData({
        ...formData,
        kode_siswa: onlyNumbers
      });
      return;
    }

    setFormData({
      ...formData,
      [name]: value
    });
  };

  // CREATE & UPDATE: Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`${API_URL}/${editId}`, formData);
        alert('Data siswa berhasil diperbarui!');
      } else {
        await axios.post(API_URL, formData);
        alert('Data siswa berhasil ditambahkan!');
      }
      resetForm();
      fetchSiswa();
    } catch (error) {
      console.error('Gagal menyimpan data:', error);
      alert(error.response?.data?.message || 'Terjadi kesalahan saat menyimpan data');
    }
  };

  // Isi form saat tombol Edit diklik
  const handleEdit = (siswa) => {
    setEditId(siswa.id);
    // Format tanggal YYYY-MM-DD agar terbaca input type="date"
    const formattedDate = siswa.tgl_siswa ? siswa.tgl_siswa.split('T')[0] : '';
    setFormData({
      kode_siswa: siswa.kode_siswa,
      nama_siswa: siswa.nama_siswa,
      alamat_siswa: siswa.alamat_siswa,
      tgl_siswa: formattedDate,
      jurusan_siswa: siswa.jurusan_siswa
    });
  };

  // DELETE: Hapus data siswa
  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus data siswa ini?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      alert('Data siswa berhasil dihapus!');
      fetchSiswa();
    } catch (error) {
      console.error('Gagal menghapus data:', error);
      alert('Gagal menghapus data siswa');
    }
  };

  const resetForm = () => {
    setEditId(null);
    setFormData({
      kode_siswa: '',
      nama_siswa: '',
      alamat_siswa: '',
      tgl_siswa: '',
      jurusan_siswa: ''
    });
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4 text-center">Data Siswa</h2>

      {/* Form Input / Edit */}
      <div className="card mb-4 shadow-sm">
        <div className="card-header bg-success bg-gradient text-white">
          {editId ? 'Edit Data Siswa' : 'Tambah Data Siswa'}
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Kode Siswa (Maks. 7 Digit Angka)</label>
                <input
                  type="text"
                  name="kode_siswa"
                  className="form-control"
                  value={formData.kode_siswa}
                  onChange={handleChange}
                  maxLength={7}
                  pattern="[0-9]{1,7}"
                  title="Kode siswa harus berupa angka maksimal 7 digit"
                  placeholder="Contoh: 12345678"
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Nama Siswa</label>
                <input
                  type="text"
                  name="nama_siswa"
                  className="form-control"
                  value={formData.nama_siswa}
                  onChange={handleChange}
                  placeholder="Masukkan nama siswa"
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Tanggal Lahir / Daftar</label>
                <input
                  type="date"
                  name="tgl_siswa"
                  className="form-control"
                  value={formData.tgl_siswa}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Jurusan Siswa</label>
                <input
                  type="text"
                  name="jurusan_siswa"
                  className="form-control"
                  value={formData.jurusan_siswa}
                  onChange={handleChange}
                  placeholder="Contoh: Rekayasa Perangkat Lunak"
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Alamat Siswa</label>
                <input
                  type="text"
                  name="alamat_siswa"
                  className="form-control"
                  value={formData.alamat_siswa}
                  onChange={handleChange}
                  placeholder="Masukkan alamat lengkap"
                  required
                />
              </div>
            </div>

            <div className="mt-3 d-flex gap-2">
              <button type="submit" className="btn btn-success">
                {editId ? 'Update Data' : 'Simpan Data'}
              </button>
              {editId && (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Tabel Data Siswa */}
      <div className="card shadow-sm">
        <div className="card-header bg-dark text-white">Daftar Data Siswa</div>
        <div className="card-body table-responsive">
          {loading ? (
            <p className="text-center my-3">Memuat data...</p>
          ) : (
            <table className="table table-bordered table-striped table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>No</th>
                  <th>Kode Siswa</th>
                  <th>Nama Siswa</th>
                  <th>Alamat Siswa</th>
                  <th>Tgl Siswa</th>
                  <th>Jurusan Siswa</th>
                  <th className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {siswaList.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center">Belum ada data siswa</td>
                  </tr>
                ) : (
                  siswaList.map((siswa, index) => (
                    <tr key={siswa.id}>
                      <td>{index + 1}</td>
                      <td>{siswa.kode_siswa}</td>
                      <td>{siswa.nama_siswa}</td>
                      <td>{siswa.alamat_siswa}</td>
                      <td>{siswa.tgl_siswa ? siswa.tgl_siswa.split('T')[0] : '-'}</td>
                      <td>{siswa.jurusan_siswa}</td>
                      <td className="text-center">
                        <button
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => handleEdit(siswa)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(siswa.id)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;